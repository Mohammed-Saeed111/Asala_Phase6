import mongoose from "mongoose";

/**
 * AuditLog — سجل تدقيق زمني لكل إجراء حسّاس في بوابة الحوكمة (Phase 6)
 */
export const AUDIT_ACTIONS = [
  "verify_approve", "verify_reject", "user_suspend", "user_activate", "role_change",
  "escrow_release", "escrow_refund", "settings_update", "category_change", "zone_change", "payout_batch",
];

const auditLogSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    actorName: String,
    action: { type: String, required: true },
    target: String,          // وصف الهدف (اسم مستخدم/رقم طلب...)
    targetId: String,
    details: String,
    severity: { type: String, enum: ["info", "warning", "critical"], default: "info" },
    ip: String,
  },
  { timestamps: true }
);

const AuditLog = mongoose.model("AuditLog", auditLogSchema);
export default AuditLog;
