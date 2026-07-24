import { logAudit } from "../utils/audit.js";
import { notify } from "../utils/notify.js";

const safeModel = async (name) => { try { const m = await import(`../models/${name}.js`); return m.default; } catch { return null; } };

/** مراقب سجل الضمان — كل الأموال المحجوزة عبر المنصة */
export const getEscrowMonitor = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 15 } = req.query;
    const Order = await safeModel("Order");
    const ServiceBooking = await safeModel("ServiceBooking");
    let rows = [];
    if (Order) {
      const q = status ? { paymentStatus: status } : { paymentStatus: { $in: ["escrow_held", "released", "refunded"] } };
      const orders = await Order.find(q).sort({ createdAt: -1 }).limit(200);
      rows.push(...orders.map((o) => ({ _id: o._id, ref: o.orderNumber, type: "منتج", party: o.buyerName || o.user, amount: o.total, status: o.paymentStatus, createdAt: o.createdAt })));
    }
    if (ServiceBooking) {
      const q = status ? { escrowStatus: status === "escrow_held" ? "locked" : status } : { escrowStatus: { $in: ["locked", "released", "refunded"] } };
      const bookings = await ServiceBooking.find(q).sort({ createdAt: -1 }).limit(200);
      rows.push(...bookings.map((b) => ({ _id: b._id, ref: b.bookingNumber, type: "خدمة", party: b.buyerName, amount: b.quoteAmount, status: b.escrowStatus === "locked" ? "escrow_held" : b.escrowStatus, createdAt: b.createdAt })));
    }
    rows.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const totalLocked = rows.filter((r) => ["escrow_held", "locked"].includes(r.status)).reduce((s, r) => s + (r.amount || 0), 0);
    const totalReleased = rows.filter((r) => r.status === "released").reduce((s, r) => s + (r.amount || 0), 0);
    const totalRefunded = rows.filter((r) => r.status === "refunded").reduce((s, r) => s + (r.amount || 0), 0);
    const p = Math.max(1, Number(page)); const l = Math.min(100, Number(limit));
    res.json({ summary: { totalLocked, totalReleased, totalRefunded, count: rows.length }, items: rows.slice((p - 1) * l, p * l), pagination: { page: p, limit: l, total: rows.length, totalPages: Math.ceil(rows.length / l) || 1, hasNext: p * l < rows.length, hasPrev: p > 1 } });
  } catch (err) { next(err); }
};

/**
 * النقطة 7: التقارير المالية مع فلترة زمنية (range = 6m | quarter | year | month)
 * النقطة 3: دفعات الصرف الحقيقية من محافظ المزودين
 */
export const getFinancialReports = async (req, res, next) => {
  try {
    const { range = "6m" } = req.query;
    const Order = await safeModel("Order");
    const PlatformSettings = await safeModel("PlatformSettings");
    const Wallet = await safeModel("Wallet");
    let settings = PlatformSettings ? await PlatformSettings.findOne({ key: "global" }) : null;
    if (PlatformSettings && !settings) settings = await PlatformSettings.create({ key: "global" });
    const rate = settings?.commissionRate ?? 10;

    // تحديد عدد الفترات وحجمها حسب النطاق
    const cfg = { month: { count: 4, unit: "week" }, quarter: { count: 3, unit: "month" }, "6m": { count: 6, unit: "month" }, year: { count: 12, unit: "month" } }[range] || { count: 6, unit: "month" };
    const orders = Order ? await Order.find() : [];
    const labels = [], gmvData = [], commissionData = [];

    for (let i = cfg.count - 1; i >= 0; i--) {
      let start, end, label;
      if (cfg.unit === "week") {
        end = new Date(); end.setDate(end.getDate() - i * 7); end.setHours(23, 59, 59, 999);
        start = new Date(end); start.setDate(start.getDate() - 6); start.setHours(0, 0, 0, 0);
        label = `أسبوع ${cfg.count - i}`;
      } else {
        start = new Date(); start.setMonth(start.getMonth() - i, 1); start.setHours(0, 0, 0, 0);
        end = new Date(start); end.setMonth(end.getMonth() + 1);
        label = start.toLocaleDateString("ar-EG", { month: "short", year: cfg.count > 6 ? "2-digit" : undefined });
      }
      const monthOrders = orders.filter((o) => new Date(o.createdAt) >= start && new Date(o.createdAt) < end);
      const gmv = monthOrders.reduce((s, o) => s + (o.total || 0), 0);
      labels.push(label); gmvData.push(Math.round(gmv)); commissionData.push(Math.round(gmv * (rate / 100)));
    }
    const totalGMV = gmvData.reduce((a, b) => a + b, 0);
    const totalCommission = commissionData.reduce((a, b) => a + b, 0);

    // النقطة 3: دفعات صرف حقيقية مجمّعة من محافظ المزودين حسب وسيلة التحصيل
    let pendingPayouts = [];
    if (Wallet) {
      const wallets = await Wallet.find({ available: { $gt: 0 } });
      const byMethod = {};
      const labelMap = { vodafone: "فودافون كاش", fawry: "فوري", instapay: "إنستاباي", bank: "تحويل بنكي", "": "غير محدّد" };
      for (const w of wallets) {
        const m = w.payout?.method || "";
        if (!byMethod[m]) byMethod[m] = { gateway: labelMap[m] || m, amount: 0, count: 0 };
        byMethod[m].amount += Math.round(w.available); byMethod[m].count += 1;
      }
      pendingPayouts = Object.values(byMethod).filter((x) => x.amount > 0);
    }

    res.json({ range, chart: { months: labels, gmv: gmvData, commission: commissionData }, summary: { totalGMV, totalCommission, netToProviders: totalGMV - totalCommission, commissionRate: rate }, pendingPayouts });
  } catch (err) { next(err); }
};

/** النقطة 3: تنفيذ دفعة صرف مجمّعة لوسيلة معينة (Payout Batch) */
export const executePayoutBatch = async (req, res, next) => {
  try {
    const { method } = req.body;
    const Wallet = await safeModel("Wallet");
    if (!Wallet) { res.status(400); throw new Error("نظام المحافظ غير متاح"); }
    const wallets = await Wallet.find({ available: { $gt: 0 }, ...(method ? { "payout.method": method } : {}) });
    let totalPaid = 0, count = 0;
    for (const w of wallets) {
      const amt = w.available;
      if (amt <= 0) continue;
      w.addTransaction ? w.addTransaction({ type: "withdrawal", amount: amt, description: "دفعة صرف مجمّعة من الإدارة", status: "completed" })
        : (w.transactions?.unshift({ type: "withdrawal", amount: amt, description: "دفعة صرف مجمّعة", status: "completed", createdAt: new Date() }));
      w.available = 0; w.totalWithdrawn = (w.totalWithdrawn || 0) + amt;
      await w.save(); totalPaid += amt; count++;
    }
    await logAudit(req, { action: "payout_batch", target: method || "كل الوسائل", details: `صرف ${totalPaid} ج.م لـ ${count} مزود`, severity: "critical" });
    res.json({ message: `تم تنفيذ دفعة صرف بقيمة ${totalPaid} ج.م لـ ${count} مزود`, totalPaid, count });
  } catch (err) { next(err); }
};

/** النقطة 2: تسوية نزاع/استرداد — تنفيذ مالي فعلي + تحديث الطلب/الحجز + المحفظة */
export const settleDispute = async (req, res, next) => {
  try {
    const { ref, decision, buyerRefund, providerPayout, note } = req.body;
    const Order = await safeModel("Order");
    const ServiceBooking = await safeModel("ServiceBooking");
    const ServiceDispute = await safeModel("ServiceDispute");
    const Wallet = await safeModel("Wallet");

    let target = null, targetType = "", providerUserId = null, amount = 0;

    // ابحث في الحجوزات ثم الطلبات
    if (ServiceBooking) {
      const b = await ServiceBooking.findOne({ bookingNumber: ref });
      if (b) { target = b; targetType = "booking"; providerUserId = b.providerUser; amount = b.quoteAmount; }
    }
    if (!target && Order) {
      const o = await Order.findOne({ orderNumber: ref });
      if (o) { target = o; targetType = "order"; amount = o.total; }
    }
    if (!target) { res.status(404); throw new Error("لم يُعثر على الطلب/الحجز بهذا المرجع"); }

    const refund = Number(buyerRefund ?? (decision === "refund" ? amount : 0));
    const payout = Number(providerPayout ?? (decision === "release" ? amount : 0));

    // تحديث حالة الضمان في الطلب/الحجز
    if (targetType === "booking") {
      target.escrowStatus = decision === "release" ? "released" : "refunded";
      target.status = "completed";
    } else {
      target.paymentStatus = decision === "release" ? "released" : "refunded";
    }
    await target.save();

    // تنفيذ مالي فعلي على محفظة المزود
    if (Wallet && providerUserId) {
      let w = await Wallet.findOne({ owner: providerUserId });
      if (!w) w = await Wallet.create({ owner: providerUserId });
      // فكّ الحجز
      w.locked = Math.max(0, (w.locked || 0) - amount);
      if (payout > 0) {
        const commission = Math.round(payout * 0.1);
        if (w.addTransaction) { w.addTransaction({ type: "escrow_release", amount: payout - commission, description: `تسوية نزاع (صرف) — ${ref}` }); w.addTransaction({ type: "commission", amount: commission, description: "عمولة المنصة", bookingNumber: ref }); }
      }
      if (refund > 0 && w.addTransaction) w.addTransaction({ type: "refund", amount: refund, description: `تسوية نزاع (استرداد) — ${ref}`, bookingNumber: ref });
      await w.save();
    }

    // تحديث حالة النزاع إن وُجد
    if (ServiceDispute) {
      const d = await ServiceDispute.findOne({ bookingNumber: ref });
      if (d) {
        d.status = decision === "refund" ? "resolved_buyer" : decision === "release" ? "resolved_provider" : "resolved_split";
        d.resolution = { decidedBy: req.user._id, buyerRefund: refund, providerPayout: payout, note, decidedAt: new Date(), auto: false };
        await d.save();
        if (d.buyer) await notify(req, d.buyer, { type: "dispute", title: "صدر قرار تسوية نزاعك", body: note || decision, link: `/services/dispute/${d._id}` });
        if (d.providerUser) await notify(req, d.providerUser, { type: "dispute", title: "صدر قرار تسوية النزاع", body: note || decision });
      }
    }

    await logAudit(req, { action: decision === "refund" ? "escrow_refund" : "escrow_release", target: ref, details: `تسوية فعلية: ${note || decision} | للمشتري ${refund} | للمزود ${payout}`, severity: "critical" });
    res.json({ message: "تم تنفيذ التسوية المالية فعليًا وتحديث الحالة", ref, decision, buyerRefund: refund, providerPayout: payout });
  } catch (err) { next(err); }
};

/** النقطة 6: تصدير التقارير كـ CSV (مالية / ضمان / تدقيق) */
export const exportReport = async (req, res, next) => {
  try {
    const { type = "escrow" } = req.query;
    const rowsToCsv = (headers, rows) => {
      const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      return "\uFEFF" + [headers.join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
    };
    let csv = "", filename = "report.csv";

    if (type === "escrow") {
      const Order = await safeModel("Order"); const ServiceBooking = await safeModel("ServiceBooking");
      const rows = [];
      if (Order) (await Order.find({ paymentStatus: { $in: ["escrow_held", "released", "refunded"] } })).forEach((o) => rows.push([o.orderNumber, "منتج", o.total, o.paymentStatus, new Date(o.createdAt).toLocaleDateString("ar-EG")]));
      if (ServiceBooking) (await ServiceBooking.find({ escrowStatus: { $in: ["locked", "released", "refunded"] } })).forEach((b) => rows.push([b.bookingNumber, "خدمة", b.quoteAmount, b.escrowStatus, new Date(b.createdAt).toLocaleDateString("ar-EG")]));
      csv = rowsToCsv(["المرجع", "النوع", "المبلغ", "الحالة", "التاريخ"], rows); filename = "escrow-report.csv";
    } else if (type === "audit") {
      const AuditLog = await safeModel("AuditLog");
      const logs = AuditLog ? await AuditLog.find().sort({ createdAt: -1 }).limit(1000) : [];
      csv = rowsToCsv(["الإجراء", "الهدف", "المسؤول", "الخطورة", "التفاصيل", "التاريخ"], logs.map((a) => [a.action, a.target, a.actorName, a.severity, a.details, new Date(a.createdAt).toLocaleString("ar-EG")])); filename = "audit-report.csv";
    } else if (type === "financial") {
      const Order = await safeModel("Order");
      const orders = Order ? await Order.find().sort({ createdAt: -1 }) : [];
      csv = rowsToCsv(["رقم الطلب", "الإجمالي", "حالة الدفع", "التاريخ"], orders.map((o) => [o.orderNumber, o.total, o.paymentStatus, new Date(o.createdAt).toLocaleDateString("ar-EG")])); filename = "financial-report.csv";
    }

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename=${filename}`);
    res.send(csv);
  } catch (err) { next(err); }
};
