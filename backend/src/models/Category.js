import mongoose from "mongoose";

/**
 * Category — تصنيف تراثي هرمي (Weaving → Kilim → Bedouin) — Phase 6
 */
const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    nameEn: { type: String, default: "" },
    emoji: { type: String, default: "📦" },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: "Category", default: null },
    order: { type: Number, default: 0 },
    type: { type: String, enum: ["product", "service"], default: "product" },
    isActive: { type: Boolean, default: true },
    productCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Category = mongoose.model("Category", categorySchema);
export default Category;
