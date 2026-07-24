import { useState } from "react";
import { FaLock, FaCircleCheck, FaRotateLeft, FaFileExport } from "react-icons/fa6";
import GovLayout from "../../components/GovLayout.jsx";
import DataTable from "../../components/DataTable.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import Pagination from "../../components/Pagination.jsx";
import { usePaged } from "../../hooks/usePaged.js";
import { governanceService } from "../../services/api.js";

/**
 * الشاشة 3 — Escrow Log Monitor
 */
export default function EscrowMonitor() {
  const [status, setStatus] = useState("");
  const [summary, setSummary] = useState({ totalLocked: 0, totalReleased: 0, totalRefunded: 0 });
  const exportCsv = async () => { const res = await governanceService.exportReport("escrow"); const url = URL.createObjectURL(res.data); const a = document.createElement("a"); a.href = url; a.download = "escrow-report.csv"; a.click(); URL.revokeObjectURL(url); };
  const { items, pagination, loading, goToPage } = usePaged(async (page) => { const { data } = await governanceService.escrow({ status, page }); setSummary(data.summary); return data; }, [status]);

  const cols = [
    { key: "ref", label: "المرجع", render: (r) => <span className="font-mono font-bold">{r.ref}</span> },
    { key: "type", label: "النوع" },
    { key: "amount", label: "المبلغ", render: (r) => <span className="font-bold text-[#2a4d69]">{r.amount} ج.م</span> },
    { key: "status", label: "الحالة", render: (r) => <StatusBadge status={r.status} /> },
    { key: "createdAt", label: "التاريخ", render: (r) => new Date(r.createdAt).toLocaleDateString("ar-EG", { day:"numeric", month:"short" }) },
  ];

  return (
    <GovLayout title="مراقب الضمان" actions={<button onClick={exportCsv} className="btn-ghost border border-sand-dark !py-2 text-sm"><FaFileExport /> تصدير</button>}>
      <div className="grid sm:grid-cols-3 gap-4 mb-5">
        <div className="card flex items-center gap-3"><span className="w-11 h-11 rounded-xl bg-[#2a4d69] text-white flex items-center justify-center"><FaLock /></span><div><p className="text-xl font-extrabold text-charcoal">{summary.totalLocked.toLocaleString("ar-EG")} ج.م</p><p className="text-xs text-charcoal-light">محجوز حاليًا</p></div></div>
        <div className="card flex items-center gap-3"><span className="w-11 h-11 rounded-xl bg-[#2e7d32] text-white flex items-center justify-center"><FaCircleCheck /></span><div><p className="text-xl font-extrabold text-charcoal">{summary.totalReleased.toLocaleString("ar-EG")} ج.م</p><p className="text-xs text-charcoal-light">تم تحريره</p></div></div>
        <div className="card flex items-center gap-3"><span className="w-11 h-11 rounded-xl bg-[#b3261e] text-white flex items-center justify-center"><FaRotateLeft /></span><div><p className="text-xl font-extrabold text-charcoal">{summary.totalRefunded.toLocaleString("ar-EG")} ج.م</p><p className="text-xs text-charcoal-light">تم استرداده</p></div></div>
      </div>
      <div className="flex gap-2 mb-4">
        {[["","الكل"],["escrow_held","محجوز"],["released","مُحرَّر"],["refunded","مسترد"]].map(([k,l]) => <button key={k} onClick={() => setStatus(k)} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${status === k ? "bg-[#2a4d69] text-white" : "bg-white border border-sand-dark"}`}>{l}</button>)}
      </div>
      <DataTable columns={cols} rows={items} loading={loading} empty="لا توجد سجلات ضمان" />
      <Pagination pagination={pagination} onChange={goToPage} />
    </GovLayout>
  );
}
