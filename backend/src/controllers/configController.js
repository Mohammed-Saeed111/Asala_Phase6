import PlatformSettings from "../models/PlatformSettings.js";
import Category from "../models/Category.js";
import ShippingZone from "../models/ShippingZone.js";
import { logAudit } from "../utils/audit.js";

// ===== إعدادات الضرائب والعمولات =====
export const getSettings = async (req, res, next) => {
  try {
    let s = await PlatformSettings.findOne({ key: "global" });
    if (!s) s = await PlatformSettings.create({ key: "global" });
    res.json(s);
  } catch (err) { next(err); }
};
export const updateSettings = async (req, res, next) => {
  try {
    let s = await PlatformSettings.findOne({ key: "global" });
    if (!s) s = await PlatformSettings.create({ key: "global" });
    const fields = ["commissionRate", "vatRate", "serviceCommissionRate", "escrowHoldDays", "payoutSchedule", "payoutDay", "minWithdrawal", "supportEmail", "maintenanceMode"];
    fields.forEach((f) => { if (req.body[f] !== undefined) s[f] = req.body[f]; });
    await s.save();
    await logAudit(req, { action: "settings_update", target: "إعدادات المنصة", details: "تحديث العمولات/الضرائب", severity: "warning" });
    res.json({ message: "تم حفظ إعدادات المنصة", settings: s });
  } catch (err) { next(err); }
};

// ===== التصنيفات الهرمية =====
export const getCategories = async (req, res, next) => {
  try {
    const cats = await Category.find().sort({ order: 1, createdAt: 1 });
    // بناء شجرة
    const map = {}; const roots = [];
    cats.forEach((c) => { map[c._id] = { ...c.toObject(), children: [] }; });
    cats.forEach((c) => { if (c.parent && map[c.parent]) map[c.parent].children.push(map[c._id]); else roots.push(map[c._id]); });
    res.json({ tree: roots, flat: cats });
  } catch (err) { next(err); }
};
export const createCategory = async (req, res, next) => {
  try {
    const cat = await Category.create(req.body);
    await logAudit(req, { action: "category_change", target: cat.name, details: "إضافة تصنيف", severity: "info" });
    res.status(201).json(cat);
  } catch (err) { next(err); }
};
export const updateCategory = async (req, res, next) => {
  try {
    const cat = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!cat) { res.status(404); throw new Error("التصنيف غير موجود"); }
    await logAudit(req, { action: "category_change", target: cat.name, details: "تعديل تصنيف", severity: "info" });
    res.json(cat);
  } catch (err) { next(err); }
};
export const deleteCategory = async (req, res, next) => {
  try {
    await Category.deleteMany({ $or: [{ _id: req.params.id }, { parent: req.params.id }] });
    await logAudit(req, { action: "category_change", target: req.params.id, details: "حذف تصنيف وفروعه", severity: "warning" });
    res.json({ message: "تم حذف التصنيف وفروعه" });
  } catch (err) { next(err); }
};

// النقطة 4: إعادة ترتيب/نقل التصنيفات (drag-and-drop)
export const reorderCategories = async (req, res, next) => {
  try {
    const { updates } = req.body; // [{ id, order, parent }]
    for (const u of updates || []) {
      const patch = {};
      if (u.order !== undefined) patch.order = Number(u.order);
      if (u.parent !== undefined) patch.parent = u.parent || null;
      await Category.findByIdAndUpdate(u.id, patch);
    }
    await logAudit(req, { action: "category_change", target: "التصنيفات", details: `إعادة ترتيب ${(updates||[]).length} تصنيف`, severity: "info" });
    res.json({ message: "تم حفظ الترتيب الجديد" });
  } catch (err) { next(err); }
};

// ===== مناطق الشحن =====
export const getZones = async (req, res, next) => {
  try { const zones = await ShippingZone.find().sort({ createdAt: 1 }); res.json({ count: zones.length, zones }); }
  catch (err) { next(err); }
};
export const upsertZone = async (req, res, next) => {
  try {
    let zone;
    if (req.params.id) { zone = await ShippingZone.findByIdAndUpdate(req.params.id, req.body, { new: true }); }
    else { zone = await ShippingZone.create(req.body); }
    await logAudit(req, { action: "zone_change", target: zone.name, details: "تحديث منطقة شحن", severity: "info" });
    res.json({ message: "تم حفظ منطقة الشحن", zone });
  } catch (err) { next(err); }
};
export const deleteZone = async (req, res, next) => {
  try { await ShippingZone.findByIdAndDelete(req.params.id); await logAudit(req, { action: "zone_change", target: req.params.id, details: "حذف منطقة شحن", severity: "warning" }); res.json({ message: "تم حذف المنطقة" }); }
  catch (err) { next(err); }
};
