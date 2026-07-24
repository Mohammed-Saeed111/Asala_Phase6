import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { adminOnly, notAuditor, requireAdminRole } from "../middlewares/adminMiddleware.js";
import { getDashboard, getUsers, toggleUserActive, changeRole, getVerificationQueue, decideVerification, getAuditLogs } from "../controllers/governanceController.js";
import { getEscrowMonitor, getFinancialReports, settleDispute, executePayoutBatch, exportReport } from "../controllers/financeController.js";
import { getSettings, updateSettings, getCategories, createCategory, updateCategory, deleteCategory, reorderCategories, getZones, upsertZone, deleteZone } from "../controllers/configController.js";

const router = express.Router();
router.use(protect, adminOnly);

// A) المراقبة
router.get("/dashboard", getDashboard);
router.get("/audit-logs", getAuditLogs);
router.get("/escrow", getEscrowMonitor);
router.get("/export", exportReport); // النقطة 6: تصدير التقارير

// B) المستخدمون والتوثيق
router.get("/users", getUsers);
router.put("/users/:userId/toggle", notAuditor, toggleUserActive);
router.put("/users/:userId/role", requireAdminRole("super_admin"), changeRole);
router.get("/verifications", getVerificationQueue);
router.put("/verifications/:userId", notAuditor, decideVerification);

// C) الماليات
router.get("/reports", requireAdminRole("financial_manager"), getFinancialReports);
router.post("/settle", requireAdminRole("financial_manager"), settleDispute);
router.post("/payout-batch", requireAdminRole("financial_manager"), executePayoutBatch); // النقطة 3

// D) الإعدادات والتصنيفات ومناطق الشحن
router.get("/settings", getSettings);
router.put("/settings", requireAdminRole("financial_manager"), updateSettings);
router.get("/categories", getCategories);
router.post("/categories", notAuditor, createCategory);
router.put("/categories/reorder", notAuditor, reorderCategories); // النقطة 4
router.put("/categories/:id", notAuditor, updateCategory);
router.delete("/categories/:id", notAuditor, deleteCategory);
router.get("/zones", getZones);
router.put("/zones/:id?", notAuditor, upsertZone);
router.delete("/zones/:id", notAuditor, deleteZone);

export default router;
