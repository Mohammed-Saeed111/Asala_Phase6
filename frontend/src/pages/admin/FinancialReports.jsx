import { useEffect, useState } from "react";
import { FaMoneyBillTrendUp, FaPercent, FaSackDollar, FaMoneyBillTransfer, FaFileExport, FaSpinner } from "react-icons/fa6";
import GovLayout from "../../components/GovLayout.jsx";
import { governanceService } from "../../services/api.js";

/**
 * الشاشة 5 — Financial Reports & Payouts
 * النقطة 7: فلترة زمنية · النقطة 3: دفعات صرف حقيقية + زر تنفيذ · النقطة 6: تصدير
 */
function BarChart({ months = [], gmv = [], commission = [] }) {
  const max = Math.max(...gmv, 1);
  return (
    <div className="w-full">
      <div className="flex items-end justify-between gap-2 h-48">
        {months.map((m, i) => (
          <div key={i} className="flex-1 flex flex-col items-center justify-end gap-1 h-full">
            <div className="w-full flex items-end justify-center gap-1 h-full">
              <div className="w-1/2 rounded-t bg-[#2a4d69]" style={{ height: `${(gmv[i]/max)*100}%`, minHeight: gmv[i]>0?"4px":"0" }} title={`GMV: ${gmv[i]}`} />
              <div className="w-1/2 rounded-t bg-terracotta" style={{ height: `${(commission[i]/max)*100}%`, minHeight: commission[i]>0?"4px":"0" }} title={`عمولة: ${commission[i]}`} />
            </div>
            <span className="text-[11px] text-charcoal-light">{m}</span>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-4 justify-center mt-3 text-xs"><span className="inline-flex items-center gap-1"><span className="w-3 h-3 rounded bg-[#2a4d69]" /> إجمالي المبيعات</span><span className="inline-flex items-center gap-1"><span className="w-3 h-3 rounded bg-terracotta" /> عمولة المنصة</span></div>
    </div>
  );
}

const RANGES = [["month","شهر"],["quarter","ربع سنة"],["6m","6 أشهر"],["year","سنة"]];

export default function FinancialReports() {
  const [data, setData] = useState(null);
  const [range, setRange] = useState("6m");
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState("");
  const [exporting, setExporting] = useState(false);
  const [msg, setMsg] = useState("");

  const load = (rng) => { setLoading(true); governanceService.reports(rng).then((r) => setData(r.data)).finally(() => setLoading(false)); };
  useEffect(() => { load(range); }, [range]);

  const runPayout = async (method) => {
    setPaying(method); setMsg("");
    try { const { data: res } = await governanceService.payoutBatch(method); setMsg(res.message); load(range); }
    catch (err) { setMsg(err.response?.data?.message || "تعذّر تنفيذ الدفعة"); }
    finally { setPaying(""); setTimeout(() => setMsg(""), 4000); }
  };

  const exportCsv = async () => {
    setExporting(true);
    try { const res = await governanceService.exportReport("financial"); const url = URL.createObjectURL(res.data); const a = document.createElement("a"); a.href = url; a.download = "financial-report.csv"; a.click(); URL.revokeObjectURL(url); }
    finally { setExporting(false); }
  };

  if (loading) return <GovLayout title="التقارير المالية"><div className="card h-64 animate-pulse bg-sand/50" /></GovLayout>;
  const s = data.summary;
  const cards = [
    { label: "إجمالي المبيعات", value: `${s.totalGMV.toLocaleString("ar-EG")} ج.م`, icon: FaMoneyBillTrendUp, color: "bg-[#2a4d69]" },
    { label: `عمولة المنصة (${s.commissionRate}%)`, value: `${s.totalCommission.toLocaleString("ar-EG")} ج.م`, icon: FaPercent, color: "bg-terracotta" },
    { label: "صافي للمزودين", value: `${s.netToProviders.toLocaleString("ar-EG")} ج.م`, icon: FaSackDollar, color: "bg-[#2e7d32]" },
  ];

  return (
    <GovLayout title="التقارير المالية والمدفوعات" actions={
      <div className="flex items-center gap-2">
        <div className="flex gap-1 bg-sand rounded-xl p-1">{RANGES.map(([k,l]) => <button key={k} onClick={() => setRange(k)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${range===k ? "bg-white shadow-sm text-charcoal" : "text-charcoal-light"}`}>{l}</button>)}</div>
        <button onClick={exportCsv} disabled={exporting} className="btn-ghost border border-sand-dark !py-2 text-sm">{exporting ? <FaSpinner className="animate-spin" /> : <FaFileExport />} تصدير</button>
      </div>
    }>
      {msg && <div className="mb-4 rounded-xl bg-[#2e7d32]/10 border border-[#2e7d32]/30 text-[#2e7d32] text-sm px-4 py-3">{msg}</div>}
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        {cards.map((c) => { const Icon = c.icon; return <div key={c.label} className="card flex items-center gap-4"><span className={`w-12 h-12 rounded-xl ${c.color} text-white flex items-center justify-center text-xl shrink-0`}><Icon /></span><div><p className="text-xl font-extrabold text-charcoal">{c.value}</p><p className="text-xs text-charcoal-light">{c.label}</p></div></div>; })}
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card"><h2 className="font-extrabold text-charcoal mb-4">المبيعات والعمولات</h2><BarChart months={data.chart.months} gmv={data.chart.gmv} commission={data.chart.commission} /></div>
        <div className="card">
          <h2 className="font-extrabold text-charcoal mb-3 flex items-center gap-2"><FaMoneyBillTransfer className="text-[#2e7d32]" /> دفعات صرف مستحقة (من محافظ المزودين)</h2>
          {data.pendingPayouts.length === 0 ? <p className="text-charcoal-light text-sm">لا توجد أرصدة مستحقة للصرف حاليًا.</p> : (
            <div className="space-y-2">{data.pendingPayouts.map((p, i) => (
              <div key={i} className="flex items-center justify-between rounded-xl bg-sand p-3">
                <div><p className="font-semibold text-charcoal text-sm">{p.gateway}</p><p className="text-xs text-charcoal-light">{p.count} مزود</p></div>
                <div className="flex items-center gap-2"><span className="font-bold text-[#2a4d69]">{p.amount.toLocaleString("ar-EG")} ج.م</span><button onClick={() => runPayout(p.gateway === "فودافون كاش" ? "vodafone" : p.gateway === "فوري" ? "fawry" : p.gateway === "إنستاباي" ? "instapay" : p.gateway === "تحويل بنكي" ? "bank" : "")} disabled={paying} className="btn-primary !py-1.5 !px-3 text-xs">{paying ? "..." : "صرف"}</button></div>
              </div>
            ))}</div>
          )}
          {data.pendingPayouts.length > 0 && <button onClick={() => runPayout("")} disabled={paying} className="btn-primary w-full mt-4">{paying ? <><FaSpinner className="animate-spin" /> جارٍ التنفيذ...</> : "تنفيذ كل الدفعات المستحقة"}</button>}
        </div>
      </div>
    </GovLayout>
  );
}
