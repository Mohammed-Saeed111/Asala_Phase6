import { useState } from "react";
import { FaCheck, FaXmark, FaIdCard, FaFileContract } from "react-icons/fa6";
import GovLayout from "../../components/GovLayout.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import Pagination from "../../components/Pagination.jsx";
import { usePaged } from "../../hooks/usePaged.js";
import { governanceService, assetUrl } from "../../services/api.js";

/**
 * الشاشة 4 — Account Verification Queue (عارض مستندات جنبًا لجنب)
 */
export default function VerificationQueue() {
  const [status, setStatus] = useState("pending");
  const { items, pagination, loading, reload, goToPage } = usePaged((page) => governanceService.verifications({ status, page }).then((r) => r.data), [status]);
  const [reason, setReason] = useState({});
  const [active, setActive] = useState(null);

  const decide = async (id, decision) => { await governanceService.decideVerification(id, { decision, reason: reason[id] }); setActive(null); reload(); };

  return (
    <GovLayout title="طلبات التوثيق">
      <div className="flex gap-2 mb-4">
        {[["pending","قيد المراجعة"],["verified","موثّق"],["rejected","مرفوض"]].map(([k,l]) => <button key={k} onClick={() => setStatus(k)} className={`rounded-full px-4 py-1.5 text-sm font-semibold ${status === k ? "bg-[#2a4d69] text-white" : "bg-white border border-sand-dark"}`}>{l}</button>)}
      </div>

      {loading ? <div className="space-y-3">{Array.from({length:3}).map((_,i)=><div key={i} className="card h-24 animate-pulse bg-sand/50" />)}</div>
      : items.length === 0 ? <div className="card text-center py-16"><div className="text-6xl mb-3">🛡️</div><p className="text-lg font-bold text-charcoal">لا توجد طلبات في هذه الحالة</p></div>
      : (
        <div className="space-y-3">{items.map((u) => (
          <div key={u._id} className="card">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div><p className="font-bold text-charcoal">{u.fullName} <span className="text-xs font-normal text-charcoal-light">({u.role === "seller" ? "بائع" : "صنايعي"})</span></p><p className="text-xs text-charcoal-light">{u.email} · {u.phone}</p></div>
              <div className="flex items-center gap-2"><span className="text-xs font-semibold text-pending">مستوى {u.verificationLevel}</span><button onClick={() => setActive(active === u._id ? null : u._id)} className="btn-ghost border border-sand-dark !py-1.5 !px-3 text-sm">عرض المستندات</button></div>
            </div>

            {/* عارض المستندات جنبًا لجنب */}
            {active === u._id && (
              <div className="grid sm:grid-cols-2 gap-3 mt-4">
                <div className="rounded-xl border border-sand-dark overflow-hidden"><div className="bg-[#2a4d69] text-white text-xs font-bold px-3 py-2 flex items-center gap-1"><FaIdCard /> بطاقة الهوية</div><div className="aspect-video bg-sand flex items-center justify-center">{u.verificationDocs?.find(d=>d.type==="id") ? <img src={assetUrl(u.verificationDocs.find(d=>d.type==="id").url)} alt="" className="w-full h-full object-contain" /> : <span className="text-charcoal-light text-sm">لا توجد صورة</span>}</div></div>
                <div className="rounded-xl border border-sand-dark overflow-hidden"><div className="bg-[#2a4d69] text-white text-xs font-bold px-3 py-2 flex items-center gap-1"><FaFileContract /> رخصة المزاولة</div><div className="aspect-video bg-sand flex items-center justify-center">{u.verificationDocs?.find(d=>d.type==="license") ? <img src={assetUrl(u.verificationDocs.find(d=>d.type==="license").url)} alt="" className="w-full h-full object-contain" /> : <span className="text-charcoal-light text-sm">لا توجد صورة</span>}</div></div>
              </div>
            )}

            {status === "pending" && (
              <div className="mt-3 flex gap-2 flex-wrap items-center">
                <input value={reason[u._id] || ""} onChange={(e) => setReason({ ...reason, [u._id]: e.target.value })} placeholder="سبب الرفض (اختياري)" className="field-input !py-2 flex-1 min-w-[150px]" />
                <button onClick={() => decide(u._id, "approve")} className="btn-primary !py-2 !px-3 text-sm"><FaCheck /> اعتماد موثّق</button>
                <button onClick={() => decide(u._id, "reject")} className="btn-ghost border border-[#b3261e]/40 text-[#b3261e] !py-2 !px-3 text-sm"><FaXmark /> رفض</button>
              </div>
            )}
            {status !== "pending" && <div className="mt-2"><StatusBadge status={u.verificationStatus} /></div>}
          </div>
        ))}</div>
      )}
      <Pagination pagination={pagination} onChange={goToPage} />
    </GovLayout>
  );
}
