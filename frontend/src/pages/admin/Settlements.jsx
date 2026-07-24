import { useState } from "react";
import { FaScaleBalanced, FaGavel } from "react-icons/fa6";
import GovLayout from "../../components/GovLayout.jsx";
import { governanceService } from "../../services/api.js";

/**
 * الشاشة 6 — Refund & Dispute Settlement
 * أداة إنهاء النتيجة المالية للنزاعات المُحكَّمة.
 */
export default function Settlements() {
  const [form, setForm] = useState({ ref: "", decision: "refund", buyerRefund: "", providerPayout: "", note: "" });
  const [msg, setMsg] = useState(""); const [error, setError] = useState("");
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async () => {
    setError(""); setMsg(""); if (!form.ref) return setError("أدخل مرجع الطلب/الحجز");
    try { const { data } = await governanceService.settle(form); setMsg(data.message); setForm({ ref: "", decision: "refund", buyerRefund: "", providerPayout: "", note: "" }); }
    catch (err) { setError(err.response?.data?.message || "تعذّر تنفيذ التسوية"); }
  };

  return (
    <GovLayout title="تسوية النزاعات والاسترداد">
      <div className="max-w-2xl">
        <div className="rounded-xl bg-[#2a4d69]/5 border border-[#2a4d69]/20 p-4 mb-4 flex items-center gap-2 text-sm text-[#2a4d69]"><FaScaleBalanced /> أداة إنهاء النتيجة المالية للنزاعات المُحكَّمة — تُسجَّل كل تسوية في سجل التدقيق.</div>
        {msg && <div className="mb-4 rounded-xl bg-[#2e7d32]/10 border border-[#2e7d32]/30 text-[#2e7d32] text-sm px-4 py-3">{msg}</div>}
        {error && <div className="mb-4 rounded-xl bg-[#b3261e]/10 border border-[#b3261e]/30 text-[#b3261e] text-sm px-4 py-3">{error}</div>}
        <div className="card space-y-4">
          <div><label className="field-label">مرجع الطلب/الحجز</label><input name="ref" value={form.ref} onChange={change} className="field-input" placeholder="SRV-1234 أو AH-5678" /></div>
          <div><label className="field-label">القرار</label><div className="grid grid-cols-3 gap-2">
            {[["refund","استرداد للمشتري"],["release","صرف للمزود"],["split","تسوية جزئية"]].map(([k,l]) => <button key={k} type="button" onClick={() => setForm({...form, decision:k})} className={`rounded-xl border-2 p-3 text-sm font-semibold ${form.decision===k ? "border-[#2a4d69] bg-[#2a4d69]/5 text-[#2a4d69]" : "border-sand-dark"}`}>{l}</button>)}
          </div></div>
          <div className="grid grid-cols-2 gap-3"><div><label className="field-label">يُرد للمشتري (ج.م)</label><input type="number" name="buyerRefund" value={form.buyerRefund} onChange={change} className="field-input" /></div><div><label className="field-label">يُصرف للمزود (ج.م)</label><input type="number" name="providerPayout" value={form.providerPayout} onChange={change} className="field-input" /></div></div>
          <div><label className="field-label">حيثيات القرار</label><textarea name="note" value={form.note} onChange={change} rows={3} className="field-input" placeholder="سبب التسوية..." /></div>
          <button onClick={submit} className="btn-primary w-full"><FaGavel /> اعتماد التسوية المالية</button>
        </div>
      </div>
    </GovLayout>
  );
}
