/**
 * أدوار بوابة الحوكمة الدقيقة (Phase 6)
 * super_admin: كل الصلاحيات · financial_manager: الماليات والضمان · auditor: قراءة فقط
 */
export const ADMIN_ROLES = ["super_admin", "financial_manager", "auditor"];

// السماح للأدمن (أي رتبة)
export const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") return res.status(403).json({ message: "مخصّص لفريق الحوكمة فقط" });
  next();
};

// السماح برتب محددة (req.user.adminRole)
export const requireAdminRole = (...roles) => (req, res, next) => {
  if (!req.user || req.user.role !== "admin") return res.status(403).json({ message: "مخصّص لفريق الحوكمة فقط" });
  const ar = req.user.adminRole || "auditor";
  if (ar === "super_admin") return next(); // super admin يتجاوز كل شيء
  if (!roles.includes(ar)) return res.status(403).json({ message: "صلاحياتك لا تسمح بهذا الإجراء" });
  next();
};

// منع المدقّق (auditor) من إجراءات الكتابة
export const notAuditor = (req, res, next) => {
  if (req.user?.adminRole === "auditor") return res.status(403).json({ message: "حساب المدقّق للقراءة فقط" });
  next();
};
