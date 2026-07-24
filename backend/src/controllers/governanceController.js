import User from "../models/User.js";
import AuditLog from "../models/AuditLog.js";
import { logAudit } from "../utils/audit.js";
import { notify } from "../utils/notify.js";

// paginate helper محلي
const paginate = async (Model, filter, { page = 1, limit = 15, sort = { createdAt: -1 }, select = "" } = {}) => {
  page = Math.max(1, Number(page)); limit = Math.min(100, Number(limit));
  const [items, total] = await Promise.all([Model.find(filter).sort(sort).skip((page - 1) * limit).limit(limit).select(select), Model.countDocuments(filter)]);
  const totalPages = Math.ceil(total / limit) || 1;
  return { items, pagination: { page, limit, total, totalPages, hasNext: page < totalPages, hasPrev: page > 1 } };
};

/** لوحة الحوكمة — مؤشرات KPI + آخر التدقيقات */
export const getDashboard = async (req, res, next) => {
  try {
    const [users, buyers, artisans, admins, pendingVerif] = await Promise.all([
      User.countDocuments(), User.countDocuments({ role: "buyer" }),
      User.countDocuments({ role: { $in: ["seller", "provider"] } }), User.countDocuments({ role: "admin" }),
      User.countDocuments({ role: { $in: ["seller", "provider"] }, verificationStatus: "pending" }),
    ]);
    // النقطة 1: حساب حجم الضمان الحقيقي من الطلبات والحجوزات المحجوزة
    let escrowVolume = 0, activeDisputes = 0;
    try {
      const Order = (await import("../models/Order.js")).default;
      const heldOrders = await Order.find({ paymentStatus: "escrow_held" });
      escrowVolume += heldOrders.reduce((sm, o) => sm + (o.total || 0), 0);
    } catch (_) {}
    try {
      const ServiceBooking = (await import("../models/ServiceBooking.js")).default;
      const lockedBookings = await ServiceBooking.find({ escrowStatus: "locked" });
      escrowVolume += lockedBookings.reduce((sm, b) => sm + (b.quoteAmount || 0), 0);
    } catch (_) {}
    try {
      const ServiceDispute = (await import("../models/ServiceDispute.js")).default;
      activeDisputes = await ServiceDispute.countDocuments({ status: { $in: ["open", "provider_responded", "under_mediation"] } });
    } catch (_) {}
    const recentAudit = await AuditLog.find().sort({ createdAt: -1 }).limit(6);
    // اتجاه تسجيلات آخر 7 أيام (sparkline)
    const trend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i); d.setHours(0,0,0,0);
      const next = new Date(d); next.setDate(next.getDate() + 1);
      trend.push(await User.countDocuments({ createdAt: { $gte: d, $lt: next } }));
    }
    res.json({
      kpis: { users, buyers, artisans, admins, pendingVerif, escrowVolume: Math.round(escrowVolume), activeDisputes },
      signupsTrend: trend,
      recentAudit,
    });
  } catch (err) { next(err); }
};

/** إدارة المستخدمين — بحث + ترقيم */
export const getUsers = async (req, res, next) => {
  try {
    const { q, role, page, limit } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (q) filter.$or = [{ fullName: { $regex: q, $options: "i" } }, { email: { $regex: q, $options: "i" } }, { phone: { $regex: q, $options: "i" } }];
    const result = await paginate(User, filter, { page, limit, select: "fullName email phone role adminRole verificationStatus isActive createdAt" });
    res.json(result);
  } catch (err) { next(err); }
};

/** إيقاف/تفعيل مستخدم */
export const toggleUserActive = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) { res.status(404); throw new Error("المستخدم غير موجود"); }
    user.isActive = !user.isActive;
    await user.save();
    await logAudit(req, { action: user.isActive ? "user_activate" : "user_suspend", target: user.fullName, targetId: user._id.toString(), details: user.isActive ? "تفعيل الحساب" : "إيقاف الحساب", severity: user.isActive ? "info" : "warning" });
    await notify(req, user._id, { type: "general", title: user.isActive ? "تم تفعيل حسابك ✅" : "تم إيقاف حسابك ⛔", body: user.isActive ? "يمكنك استخدام المنصة الآن." : "تواصل مع الدعم لمزيد من التفاصيل." });
    res.json({ message: user.isActive ? "تم التفعيل" : "تم الإيقاف", isActive: user.isActive });
  } catch (err) { next(err); }
};

/** ترقية/تغيير رتبة الأدمن (Role Management) */
export const changeRole = async (req, res, next) => {
  try {
    const { role, adminRole } = req.body;
    const user = await User.findById(req.params.userId);
    if (!user) { res.status(404); throw new Error("المستخدم غير موجود"); }
    const before = `${user.role}/${user.adminRole || "-"}`;
    if (role) user.role = role;
    if (adminRole !== undefined) user.adminRole = adminRole;
    await user.save();
    await logAudit(req, { action: "role_change", target: user.fullName, targetId: user._id.toString(), details: `تغيير الرتبة من ${before} إلى ${user.role}/${user.adminRole || "-"}`, severity: "critical" });
    res.json({ message: "تم تحديث الرتبة", role: user.role, adminRole: user.adminRole });
  } catch (err) { next(err); }
};

/** طابور طلبات التوثيق */
export const getVerificationQueue = async (req, res, next) => {
  try {
    const { status = "pending", page, limit } = req.query;
    const result = await paginate(User, { role: { $in: ["seller", "provider"] }, verificationStatus: status }, { page, limit, select: "fullName email phone role verificationStatus verificationLevel verificationDocs shopName serviceType createdAt" });
    res.json(result);
  } catch (err) { next(err); }
};

/** اعتماد/رفض التوثيق */
export const decideVerification = async (req, res, next) => {
  try {
    const { decision, reason } = req.body; // approve | reject
    const user = await User.findById(req.params.userId);
    if (!user) { res.status(404); throw new Error("المستخدم غير موجود"); }
    user.verificationStatus = decision === "approve" ? "verified" : "rejected";
    user.rejectionReason = decision === "reject" ? (reason || "لم تُستوفَ المتطلبات") : "";
    await user.save();
    await logAudit(req, { action: decision === "approve" ? "verify_approve" : "verify_reject", target: user.fullName, targetId: user._id.toString(), details: decision === "approve" ? "اعتماد التوثيق" : `رفض: ${reason || ""}`, severity: "info" });
    await notify(req, user._id, { type: "verification", title: decision === "approve" ? "تم توثيق حسابك ✅" : "تعذّر توثيق حسابك", body: decision === "approve" ? "أصبحت موثقًا الآن." : user.rejectionReason });
    res.json({ message: "تم تحديث حالة التوثيق", verificationStatus: user.verificationStatus });
  } catch (err) { next(err); }
};

/** سجل التدقيق — بحث + ترقيم */
export const getAuditLogs = async (req, res, next) => {
  try {
    const { action, severity, page, limit } = req.query;
    const filter = {};
    if (action) filter.action = action;
    if (severity) filter.severity = severity;
    const result = await paginate(AuditLog, filter, { page, limit });
    res.json(result);
  } catch (err) { next(err); }
};
