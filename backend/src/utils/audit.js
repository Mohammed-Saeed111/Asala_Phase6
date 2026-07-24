import AuditLog from "../models/AuditLog.js";
/**
 * logAudit — يسجّل إجراءً حسّاسًا في سجل التدقيق
 */
export const logAudit = async (req, { action, target, targetId, details, severity = "info" }) => {
  try {
    await AuditLog.create({
      actor: req.user?._id, actorName: req.user?.fullName || "نظام",
      action, target, targetId, details, severity,
      ip: req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "",
    });
  } catch (_) {}
};
