import { useState } from "react";
import { FaUserShield, FaCrown, FaMoneyCheckDollar, FaMagnifyingGlassChart } from "react-icons/fa6";
import GovLayout from "../../components/GovLayout.jsx";
import DataTable from "../../components/DataTable.jsx";
import Pagination from "../../components/Pagination.jsx";
import { usePaged } from "../../hooks/usePaged.js";
import { governanceService } from "../../services/api.js";

/**
 * الشاشة 7 — Permission & Role Audit (Super Admin فقط)
 * تعريف مستويات الوصول: مدير عام / مدير مالي / مدقّق.
 */
const ADMIN_ROLES = [
  { key: "super_admin", label: "مدير عام", icon: FaCrown, desc: "كل الصلاحيات بلا استثناء", color: "text-terracotta" },
  { key: "financial_manager", label: "مدير مالي", icon: FaMoneyCheckDollar, desc: "الماليات والضمان والإعدادات", color: "text-[#2a4d69]" },
  { key: "auditor", label: "مدقّق", icon: FaMagnifyingGlassChart, desc: "قراءة فقط — بدون تعديل", color: "text-charcoal-light" },
];
const PERMS = [
  { label: "عرض اللوحات والتقارير", roles: ["super_admin","financial_manager","auditor"] },
  { label: "اعتماد/رفض التوثيق", roles: ["super_admin","financial_manager"] },
  { label: "إيقاف/تفعيل المستخدمين", roles: ["super_admin","financial_manager"] },
  { label: "تسوية النزاعات المالية", roles: ["super_admin","financial_manager"] },
  { label: "تعديل الضرائب والعمولات", roles: ["super_admin","financial_manager"] },
  { label: "تغيير رتب المسؤولين", roles: ["super_admin"] },
];

export default function RolesAudit() {
  const [q, setQ] = useState("");
  const { items, pagination, loading, goToPage, setItems } = usePaged((page) => governanceService.users({ q, role: "admin", page }).then((r) => r.data), [q]);

  const setRole = async (id, adminRole) => { await governanceService.changeRole(id, { adminRole }); setItems((p) => p.map((u) => u._id === id ? { ...u, adminRole } : u)); };

  const cols = [
    { key: "fullName", label: "المسؤول", render: (u) => <div><p className="font-semibold text-charcoal">{u.fullName}</p><p className="text-xs text-charcoal-light">{u.email}</p></div> },
    { key: "adminRole", label: "الرتبة", render: (u) => <select value={u.adminRole || "auditor"} onChange={(e) => setRole(u._id, e.target.value)} className="rounded-lg border border-sand-dark px-2 py-1 text-sm">{ADMIN_ROLES.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}</select> },
  ];

  return (
    <GovLayout title="الأدوار والصلاحيات" onSearch={setQ}>
      {/* بطاقات الأدوار */}
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        {ADMIN_ROLES.map((r) => { const Icon = r.icon; return <div key={r.key} className="card"><div className="flex items-center gap-2 mb-1"><Icon className={r.color} /><h3 className="font-bold text-charcoal">{r.label}</h3></div><p className="text-sm text-charcoal-light">{r.desc}</p></div>; })}
      </div>

      {/* مصفوفة الصلاحيات */}
      <div className="card mb-6">
        <h2 className="font-extrabold text-charcoal mb-3 flex items-center gap-2"><FaUserShield className="text-[#2a4d69]" /> مصفوفة الصلاحيات</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-right min-w-[520px]">
            <thead><tr className="bg-[#2a4d69] text-white"><th className="p-2.5 font-bold">الصلاحية</th>{ADMIN_ROLES.map((r) => <th key={r.key} className="p-2.5 font-bold text-center">{r.label}</th>)}</tr></thead>
            <tbody>{PERMS.map((perm, i) => (
              <tr key={i} className="border-b border-sand last:border-0"><td className="p-2.5 text-charcoal">{perm.label}</td>{ADMIN_ROLES.map((r) => <td key={r.key} className="p-2.5 text-center">{perm.roles.includes(r.key) ? <span className="text-[#2e7d32] font-bold">✓</span> : <span className="text-charcoal-light">—</span>}</td>)}</tr>
            ))}</tbody>
          </table>
        </div>
      </div>

      {/* قائمة المسؤولين */}
      <h2 className="font-extrabold text-charcoal mb-3">تعيين رتب المسؤولين</h2>
      <DataTable columns={cols} rows={items} loading={loading} empty="لا يوجد مسؤولون" minWidth={480} />
      <Pagination pagination={pagination} onChange={goToPage} />
    </GovLayout>
  );
}
