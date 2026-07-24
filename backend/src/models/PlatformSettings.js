import mongoose from "mongoose";

/**
 * PlatformSettings — إعدادات المنصة العامة (وثيقة واحدة) — Phase 6
 */
const schema = new mongoose.Schema(
  {
    key: { type: String, default: "global", unique: true },
    commissionRate: { type: Number, default: 10 },   // عمولة المنصة %
    vatRate: { type: Number, default: 14 },           // ضريبة القيمة المضافة %
    serviceCommissionRate: { type: Number, default: 12 }, // عمولة الخدمات %
    escrowHoldDays: { type: Number, default: 3 },
    payoutSchedule: { type: String, enum: ["weekly", "biweekly", "monthly"], default: "weekly" },
    payoutDay: { type: String, default: "الأحد" },
    minWithdrawal: { type: Number, default: 100 },
    supportEmail: { type: String, default: "support@asalahub.eg" },
    maintenanceMode: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const PlatformSettings = mongoose.model("PlatformSettings", schema);
export default PlatformSettings;
