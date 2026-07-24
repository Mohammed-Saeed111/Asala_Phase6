import { NavLink, useNavigate } from "react-router-dom";
import { FaGaugeHigh, FaUsers, FaLock, FaUserCheck, FaChartPie, FaScaleBalanced, FaUserShield, FaPercent, FaSitemap, FaTruck, FaClockRotateLeft, FaRightFromBracket, FaMagnifyingGlass } from "react-icons/fa6";
import { useAuth } from "../context/AuthContext.jsx";
import NotificationBell from "./NotificationBell.jsx";

/**
 * GovLayout — بوابة الحوكمة (Phase 6)
 * شريط جانبي كثيف + هيدر ببحث إداري + جرس. Governance Blue #2a4d69.
 * يخفي بنودًا حسب رتبة الأدمن (super_admin / financial_manager / auditor).
 */
const ALL_NAV = [
  { to: "/gov", icon: FaGaugeHigh, label: "لوحة الحوكمة", end: true, roles: ["super_admin","financial_manager","auditor"] },
  { to: "/gov/escrow", icon: FaLock, label: "مراقب الضمان", roles: ["super_admin","financial_manager","auditor"] },
  { to: "/gov/users", icon: FaUsers, label: "المستخدمون", roles: ["super_admin","financial_manager","auditor"] },
  { to: "/gov/verifications", icon: FaUserCheck, label: "طلبات التوثيق", roles: ["super_admin","financial_manager","auditor"] },
  { to: "/gov/reports", icon: FaChartPie, label: "التقارير المالية", roles: ["super_admin","financial_manager"] },
  { to: "/gov/settlements", icon: FaScaleBalanced, label: "تسوية النزاعات", roles: ["super_admin","financial_manager"] },
  { to: "/gov/roles", icon: FaUserShield, label: "الأدوار والصلاحيات", roles: ["super_admin"] },
  { to: "/gov/settings", icon: FaPercent, label: "الضرائب والعمولات", roles: ["super_admin","financial_manager"] },
  { to: "/gov/categories", icon: FaSitemap, label: "التصنيفات", roles: ["super_admin","financial_manager","auditor"] },
  { to: "/gov/zones", icon: FaTruck, label: "مناطق الشحن", roles: ["super_admin","financial_manager","auditor"] },
  { to: "/gov/audit", icon: FaClockRotateLeft, label: "سجل التدقيق", roles: ["super_admin","financial_manager","auditor"] },
];

export default function GovLayout({ title, children, actions, onSearch }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const adminRole = user?.adminRole || "super_admin";
  const NAV = ALL_NAV.filter((n) => n.roles.includes(adminRole));
  const doLogout = () => { logout(); navigate("/login"); };
  const ROLE_LABEL = { super_admin: "مدير عام", financial_manager: "مدير مالي", auditor: "مدقّق" };

  return (
    <div className="min-h-screen bg-[#fbf9f8] flex" dir="rtl">
      <aside className="hidden lg:flex flex-col w-64 bg-[#2a4d69] text-white shrink-0 sticky top-0 h-screen">
        <div className="p-5 border-b border-white/10"><span className="font-extrabold text-lg">أصالة هب</span><span className="block text-xs text-white/60">بوابة الحوكمة</span></div>
        <div className="px-4 py-3 flex items-center gap-3 border-b border-white/10">
          <div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center font-bold">{(user?.fullName || "؟")[0]}</div>
          <div className="min-w-0"><p className="font-bold text-sm truncate">{user?.fullName}</p><p className="text-xs text-white/60">{ROLE_LABEL[adminRole]}</p></div>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {NAV.map((n) => { const Icon = n.icon; return <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${isActive ? "bg-white text-[#2a4d69]" : "text-white/80 hover:bg-white/10"}`}><Icon className="text-base shrink-0" /> {n.label}</NavLink>; })}
        </nav>
        <div className="p-3 border-t border-white/10"><button onClick={doLogout} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-300 hover:bg-white/10 w-full"><FaRightFromBracket /> خروج</button></div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-sand-dark sticky top-0 z-20">
          <div className="px-4 lg:px-6 py-3 flex items-center justify-between gap-3">
            <h1 className="text-lg font-extrabold text-charcoal shrink-0">{title}</h1>
            {onSearch && (
              <div className="flex-1 max-w-md relative"><FaMagnifyingGlass className="absolute top-1/2 -translate-y-1/2 start-3 text-charcoal-light" /><input onChange={(e) => onSearch(e.target.value)} placeholder="بحث إداري..." className="w-full rounded-xl border border-sand-dark px-4 py-2 ps-9 text-sm outline-none focus:border-[#2a4d69]" /></div>
            )}
            <div className="flex items-center gap-2"><NotificationBell />{actions}</div>
          </div>
        </header>
        <main className="flex-1 px-4 lg:px-6 py-5">{children}</main>
      </div>
    </div>
  );
}
