import { useEffect, useState } from "react";
import { FaTruck, FaPlus, FaPenToSquare, FaTrashCan, FaXmark } from "react-icons/fa6";
import GovLayout from "../../components/GovLayout.jsx";
import { governanceService } from "../../services/api.js";

/**
 * الشاشة 10 — Shipping Zone Governance
 */
const GOVS = ["القاهرة","الجيزة","الإسكندرية","القليوبية","المنوفية","الغربية","الدقهلية","الشرقية","البحيرة","أسيوط","سوهاج","قنا","الأقصر","أسوان"];

export default function ShippingZones() {
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: "", governorates: [], baseFee: 30, perKgFee: 10, travelSurcharge: 0, estimatedDays: "2-4" });

  const load = () => { setLoading(true); governanceService.zones().then((r) => setZones(r.data.zones)).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const openNew = () => { setForm({ name: "", governorates: [], baseFee: 30, perKgFee: 10, travelSurcharge: 0, estimatedDays: "2-4" }); setModal({ new: true }); };
  const openEdit = (z) => { setForm({ ...z }); setModal(z); };
  const toggleGov = (g) => setForm((f) => ({ ...f, governorates: f.governorates.includes(g) ? f.governorates.filter((x) => x !== g) : [...f.governorates, g] }));
  const save = async () => { await governanceService.upsertZone(modal._id, form); setModal(null); load(); };
  const del = async (id) => { if (confirm("حذف المنطقة؟")) { await governanceService.deleteZone(id); load(); } };

  return (
    <GovLayout title="حوكمة مناطق الشحن" actions={<button onClick={openNew} className="btn-primary !py-2"><FaPlus /> منطقة جديدة</button>}>
      {loading ? <div className="grid sm:grid-cols-2 gap-4">{Array.from({length:2}).map((_,i)=><div key={i} className="card h-40 animate-pulse bg-sand/50" />)}</div>
      : zones.length === 0 ? <div className="card text-center py-16"><FaTruck className="text-5xl text-charcoal-light mx-auto mb-3" /><p className="text-lg font-bold text-charcoal">لا توجد مناطق شحن</p><p className="text-charcoal-light mb-4">عرّف مناطق الشحن ورسومها.</p><button onClick={openNew} className="btn-primary"><FaPlus /> إضافة منطقة</button></div>
      : (
        <div className="grid sm:grid-cols-2 gap-4">{zones.map((z) => (
          <div key={z._id} className="card">
            <div className="flex items-center justify-between mb-2"><h3 className="font-bold text-charcoal flex items-center gap-2"><FaTruck className="text-[#2a4d69]" /> {z.name}</h3><div className="flex gap-1"><button onClick={() => openEdit(z)} className="w-8 h-8 rounded-lg bg-pending/10 text-pending flex items-center justify-center"><FaPenToSquare className="text-xs" /></button><button onClick={() => del(z._id)} className="w-8 h-8 rounded-lg bg-[#b3261e]/10 text-[#b3261e] flex items-center justify-center"><FaTrashCan className="text-xs" /></button></div></div>
            <div className="flex flex-wrap gap-1 mb-3">{z.governorates.map((g) => <span key={g} className="text-[11px] bg-sand rounded-full px-2 py-0.5 text-charcoal-light">{g}</span>)}</div>
            <div className="grid grid-cols-3 gap-2 text-center text-sm border-t border-sand pt-3">
              <div><p className="text-xs text-charcoal-light">أساسي</p><p className="font-bold text-charcoal">{z.baseFee} ج.م</p></div>
              <div><p className="text-xs text-charcoal-light">لكل كجم</p><p className="font-bold text-charcoal">{z.perKgFee} ج.م</p></div>
              <div><p className="text-xs text-charcoal-light">انتقال</p><p className="font-bold text-charcoal">{z.travelSurcharge} ج.م</p></div>
            </div>
            <p className="text-xs text-charcoal-light mt-2 text-center">مدة التوصيل: {z.estimatedDays} أيام</p>
          </div>
        ))}</div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"><div className="absolute inset-0 bg-black/40" onClick={() => setModal(null)} />
          <div className="relative card max-w-lg w-full max-h-[90vh] overflow-auto">
            <div className="flex items-center justify-between mb-4"><h3 className="font-extrabold text-charcoal">{modal._id ? "تعديل منطقة" : "منطقة شحن جديدة"}</h3><button onClick={() => setModal(null)} className="w-8 h-8 rounded-full bg-sand flex items-center justify-center"><FaXmark /></button></div>
            <div className="space-y-3">
              <div><label className="field-label">اسم المنطقة</label><input value={form.name} onChange={(e) => setForm({...form, name:e.target.value})} className="field-input" placeholder="الدلتا / الصعيد..." /></div>
              <div><label className="field-label">المحافظات</label><div className="flex flex-wrap gap-2 max-h-32 overflow-auto">{GOVS.map((g) => <button key={g} type="button" onClick={() => toggleGov(g)} className={`rounded-full px-3 py-1 text-xs font-semibold ${form.governorates.includes(g) ? "bg-[#2a4d69] text-white" : "bg-white border border-sand-dark"}`}>{g}</button>)}</div></div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="field-label">رسم أساسي</label><input type="number" value={form.baseFee} onChange={(e) => setForm({...form, baseFee:Number(e.target.value)})} className="field-input" /></div>
                <div><label className="field-label">لكل كجم</label><input type="number" value={form.perKgFee} onChange={(e) => setForm({...form, perKgFee:Number(e.target.value)})} className="field-input" /></div>
                <div><label className="field-label">رسم انتقال</label><input type="number" value={form.travelSurcharge} onChange={(e) => setForm({...form, travelSurcharge:Number(e.target.value)})} className="field-input" /></div>
              </div>
              <div><label className="field-label">مدة التوصيل (أيام)</label><input value={form.estimatedDays} onChange={(e) => setForm({...form, estimatedDays:e.target.value})} className="field-input" placeholder="2-4" /></div>
              <button onClick={save} disabled={!form.name} className="btn-primary w-full disabled:opacity-50">حفظ المنطقة</button>
            </div>
          </div>
        </div>
      )}
    </GovLayout>
  );
}
