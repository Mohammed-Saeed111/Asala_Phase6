// ========================================================
// backend/src/models/User.js — أضف حقل رتبة الأدمن الدقيقة (Phase 6)
// ========================================================
// role enum: أضف "admin" إن لم يكن موجودًا
// adminRole: { type: String, enum: ["super_admin","financial_manager","auditor",""], default: "" },
//
// seed (اختياري): حسابات حوكمة
// await User.create({ fullName:"المدير العام", email:"super@asalahub.eg", phone:"01000000010", password:"123456", role:"admin", adminRole:"super_admin", verificationStatus:"verified" });
// await User.create({ fullName:"المدير المالي", email:"finance@asalahub.eg", phone:"01000000011", password:"123456", role:"admin", adminRole:"financial_manager", verificationStatus:"verified" });
// await User.create({ fullName:"المدقّق", email:"auditor@asalahub.eg", phone:"01000000012", password:"123456", role:"admin", adminRole:"auditor", verificationStatus:"verified" });
