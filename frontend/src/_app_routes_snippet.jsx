// ========================================================
// أضف في frontend/src/App.jsx
// ========================================================
// 1) الاستيرادات:
import RequireAdmin from "./components/RequireAdmin.jsx";
import GovDashboard from "./pages/admin/GovDashboard.jsx";
import EscrowMonitor from "./pages/admin/EscrowMonitor.jsx";
import UserManagement from "./pages/admin/UserManagement.jsx";
import VerificationQueue from "./pages/admin/VerificationQueue.jsx";
import FinancialReports from "./pages/admin/FinancialReports.jsx";
import Settlements from "./pages/admin/Settlements.jsx";
import RolesAudit from "./pages/admin/RolesAudit.jsx";
import TaxSettings from "./pages/admin/TaxSettings.jsx";
import CategoryManager from "./pages/admin/CategoryManager.jsx";
import ShippingZones from "./pages/admin/ShippingZones.jsx";
import AuditLogPage from "./pages/admin/AuditLogPage.jsx";

const G = (el) => <RequireAdmin>{el}</RequireAdmin>;

// 2) المسارات (داخل <Routes>):
<Route path="/gov" element={G(<GovDashboard />)} />
<Route path="/gov/escrow" element={G(<EscrowMonitor />)} />
<Route path="/gov/users" element={G(<UserManagement />)} />
<Route path="/gov/verifications" element={G(<VerificationQueue />)} />
<Route path="/gov/reports" element={G(<FinancialReports />)} />
<Route path="/gov/settlements" element={G(<Settlements />)} />
<Route path="/gov/roles" element={G(<RolesAudit />)} />
<Route path="/gov/settings" element={G(<TaxSettings />)} />
<Route path="/gov/categories" element={G(<CategoryManager />)} />
<Route path="/gov/zones" element={G(<ShippingZones />)} />
<Route path="/gov/audit" element={G(<AuditLogPage />)} />

// 3) توجيه الأدمن بعد الدخول (Login.jsx):
//    if (data.role === "admin") return navigate("/gov");
