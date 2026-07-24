import { useState } from "react";
import GovLayout from "../../components/GovLayout.jsx";
import DataTable from "../../components/DataTable.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import Pagination from "../../components/Pagination.jsx";
import { usePaged } from "../../hooks/usePaged.js";
import { FaFileExport } from "react-icons/fa6";
import { governanceService } from "../../services/api.js";

/**
 * سجل التدقيق — Audit Logs (Trust & Verification)
 */
const ACTION_LABEL = { verify_approve: "اعتماد توثيق", verify_reject: "رفض توثيق", user_suspend: "إيقاف مستخدم", user_activate: "تفعيل مستخدم", role_change: "تغيير رتبة", escrow_release: "تحرير ضمان", escrow_refund: "استرداد", settings_update: "تحديث إعدادات", category_change: "تعديل تصنيف", zone_change: "تعديل منطقة", payout_batch: "دفعة صرف" };

export default function AuditLogPage() {
  const [severity, setSeverity] = useState("");
  const exportCsv = async () => { const res = await governanceService.exportReport("audit"); const url = URL.createObjectURL(res.data); const a = document.createElement("a"); a.href = url; a.download = "audit-report.csv"; a.click(); URL.revokeObjectURL(url); };
  const { items, pagination, loading, goToPage } = usePaged((page) => governanceService.auditLogs({ severity, page }).then((r) => r.data), [severity]);

  const cols = [
    { key: "severity", label: "الخطورة", render: (a) => <StatusBadge status={a.severity} /> },
    { key: "action", label: "الإجراء", render: (a) => <span className="font-semibold text-charcoal">{ACTION_LABEL[a.action] || a.action}</span> },
    { key: "target", label: "الهدف" },
    { key: "actorName", label: "المسؤول" },
    { key: "details", label: "تفاصيل", className: "text-charcoal-light" },
    { key: "createdAt", label: "التاريخ", render: (a) => new Date(a.createdAt).toLocaleString("ar-EG", { day:"numeric", month:"short", hour:"2-digit", minute:"2-digit" }) },
  ];

  return (
    <GovLayout title="سجل التدقيق" actions={<button onClick={exportCsv} className="btn-ghost border border-sand-dark !py-2 text-sm"><FaFileExport /> تصدير</button>}>
      <div className="flex gap-2 mb-4">
        {[["","الكل"],["info","معلومة"],["warning","تنبيه"],["critical","حرج"]].map(([k,l]) => <button key={k} onClick={() => setSeverity(k)} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${severity === k ? "bg-[#2a4d69] text-white" : "bg-white border border-sand-dark"}`}>{l}</button>)}
      </div>
      <DataTable columns={cols} rows={items} loading={loading} empty="لا توجد سجلات تدقيق" minWidth={820} />
      <Pagination pagination={pagination} onChange={goToPage} />
    </GovLayout>
  );
}
