import { useState } from "react";
import { FaBan, FaCircleCheck, FaUserGear } from "react-icons/fa6";
import GovLayout from "../../components/GovLayout.jsx";
import DataTable from "../../components/DataTable.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import Pagination from "../../components/Pagination.jsx";
import { usePaged } from "../../hooks/usePaged.js";
import { governanceService } from "../../services/api.js";

/**
 * الشاشة 2 — User Management
 */
const ROLE = { buyer: "مشتري", seller: "بائع", provider: "صنايعي", admin: "مسؤول" };

export default function UserManagement() {
  const [q, setQ] = useState(""); const [role, setRole] = useState("");
  const { items, pagination, loading, goToPage, setItems } = usePaged((page) => governanceService.users({ q, role, page }).then((r) => r.data), [q, role]);

  const toggle = async (id) => { const { data } = await governanceService.toggleUser(id); setItems((p) => p.map((u) => u._id === id ? { ...u, isActive: data.isActive } : u)); };

  const cols = [
    { key: "fullName", label: "الاسم", render: (u) => <div><p className="font-semibold text-charcoal">{u.fullName}</p><p className="text-xs text-charcoal-light">{u.email}</p></div> },
    { key: "role", label: "الدور", render: (u) => <span>{ROLE[u.role] || u.role}{u.adminRole ? ` (${u.adminRole})` : ""}</span> },
    { key: "verificationStatus", label: "التوثيق", render: (u) => u.verificationStatus && u.verificationStatus !== "none" ? <StatusBadge status={u.verificationStatus} /> : <span className="text-charcoal-light">—</span> },
    { key: "isActive", label: "الحالة", render: (u) => <StatusBadge status={u.isActive ? "active" : "suspended"} /> },
    { key: "actions", label: "إجراء", render: (u) => <button onClick={() => toggle(u._id)} className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${u.isActive ? "bg-[#b3261e]/10 text-[#b3261e]" : "bg-[#2e7d32]/10 text-[#2e7d32]"}`}>{u.isActive ? <><FaBan /> إيقاف</> : <><FaCircleCheck /> تفعيل</>}</button> },
  ];

  return (
    <GovLayout title="إدارة المستخدمين" onSearch={setQ} actions={<FaUserGear className="text-[#2a4d69] text-xl" />}>
      <div className="flex gap-2 mb-4 flex-wrap">
        {[["","الكل"],["buyer","المشترون"],["seller","البائعون"],["provider","الصنايعية"],["admin","المسؤولون"]].map(([k,l]) => <button key={k} onClick={() => setRole(k)} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${role === k ? "bg-[#2a4d69] text-white" : "bg-white border border-sand-dark"}`}>{l}</button>)}
      </div>
      <DataTable columns={cols} rows={items} loading={loading} empty="لا يوجد مستخدمون" />
      <Pagination pagination={pagination} onChange={goToPage} />
    </GovLayout>
  );
}
