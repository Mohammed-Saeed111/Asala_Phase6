import { useEffect, useState } from "react";
import { FaPercent, FaFloppyDisk, FaShieldHalved } from "react-icons/fa6";
import GovLayout from "../../components/GovLayout.jsx";
import { governanceService } from "../../services/api.js";

/**
 * الشاشة 8 — Tax & Fee Configuration
 */
export default function TaxSettings() {
  const [s, setS] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  useEffect(() => { governanceService.settings().then((r) => setS(r.data)).finally(() => setLoading(false)); }, []);
  const change = (e) => { const { name, value, type, checked } = e.target; setS({ ...s, [name]: type === "checkbox" ? checked : (type === "number" ? Number(value) : value) }); };
  const save = async () => { await governanceService.updateSettings(s); setMsg("تم حفظ إعدادات المنصة ✅"); setTimeout(() => setMsg(""), 3000); };

  if (loading) return <GovLayout title="الضرائب والعمولات"><div className="card h-64 animate-pulse bg-sand/50" /></GovLayout>;

  return (
    <GovLayout title="الضرائب والعمولات">
      {msg && <div className="mb-4 rounded-xl bg-[#2e7d32]/10 border border-[#2e7d32]/30 text-[#2e7d32] text-sm px-4 py-3">{msg}</div>}
      <div className="max-w-2xl space-y-5">
        <div className="card">
          <h2 className="font-extrabold text-charcoal mb-4 flex items-center gap-2"><FaPercent className="text-terracotta" /> العمولات والضرائب</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            <div><label className="field-label">عمولة المنتجات (%)</label><input type="number" name="commissionRate" value={s.commissionRate} onChange={change} className="field-input" /></div>
            <div><label className="field-label">عمولة الخدمات (%)</label><input type="number" name="serviceCommissionRate" value={s.serviceCommissionRate} onChange={change} className="field-input" /></div>
            <div><label className="field-label">ضريبة القيمة المضافة (%)</label><input type="number" name="vatRate" value={s.vatRate} onChange={change} className="field-input" /></div>
          </div>
        </div>
        <div className="card">
          <h2 className="font-extrabold text-charcoal mb-4 flex items-center gap-2"><FaShieldHalved className="text-[#2a4d69]" /> الضمان والصرف</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div><label className="field-label">مدة حجز الضمان (أيام)</label><input type="number" name="escrowHoldDays" value={s.escrowHoldDays} onChange={change} className="field-input" /></div>
            <div><label className="field-label">الحد الأدنى للسحب (ج.م)</label><input type="number" name="minWithdrawal" value={s.minWithdrawal} onChange={change} className="field-input" /></div>
            <div><label className="field-label">جدول الصرف</label><select name="payoutSchedule" value={s.payoutSchedule} onChange={change} className="field-input"><option value="weekly">أسبوعي</option><option value="biweekly">كل أسبوعين</option><option value="monthly">شهري</option></select></div>
            <div><label className="field-label">يوم الصرف</label><input name="payoutDay" value={s.payoutDay} onChange={change} className="field-input" /></div>
          </div>
          <label className="flex items-center gap-2 mt-4 text-sm font-semibold text-charcoal"><input type="checkbox" name="maintenanceMode" checked={s.maintenanceMode} onChange={change} className="w-4 h-4" /> وضع الصيانة (إيقاف المنصة مؤقتًا)</label>
        </div>
        <button onClick={save} className="btn-primary"><FaFloppyDisk /> حفظ الإعدادات</button>
      </div>
    </GovLayout>
  );
}
