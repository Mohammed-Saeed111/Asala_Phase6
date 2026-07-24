import mongoose from "mongoose";

/**
 * ShippingZone — حوكمة مناطق الشحن والرسوم — Phase 6
 */
const shippingZoneSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },       // اسم المنطقة (الدلتا، الصعيد...)
    governorates: [String],                        // المحافظات ضمن المنطقة
    baseFee: { type: Number, default: 30 },        // رسم أساسي
    perKgFee: { type: Number, default: 10 },       // رسم لكل كيلو
    travelSurcharge: { type: Number, default: 0 }, // رسم انتقال للصنايعية
    estimatedDays: { type: String, default: "2-4" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const ShippingZone = mongoose.model("ShippingZone", shippingZoneSchema);
export default ShippingZone;
