import { useEffect, useState } from "react";
import { FaLock, FaUserClock, FaUsers, FaStore, FaChartLine, FaClockRotateLeft, FaScaleBalanced } from "react-icons/fa6";
import GovLayout from "../../components/GovLayout.jsx";
import Sparkline from "../../components/Sparkline.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import { governanceService } from "../../services/api.js";

/**
 * الشاشة 1 — Governance Dashboard (mission control)
 */
const ACTION_LABEL = { verify_approve: "اعتماد توثيق", verify_reject: "رفض توثيق", user_suspend: "إيقاف مستخدم", user_activate: "تفعيل مستخدم", role_change: "تغيير رتبة", escrow_release: "تحرير ضمان", escrow_refund: "استرداد", settings_update: "تحديث إعدادات", category_change: "تعديل تصنيف", zone_change: "تعديل منطقة" };

export default function GovDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { governanceService.dashboard().then((r) => setData(r.data)).finally(() => setLoading(false)); }, []);

  if (loading) return <GovLayout title="لوحة الحوكمة"><div className="grid sm:grid-cols-4 gap-4">{Array.from({length:4}).map((_,i)=><div key={i} className="card h-28 animate-pulse bg-sand/50" />)}</div></GovLayout>;
  const k = data.kpis;
  const cards = [
    { label: "حجم الضمان", value: `${(k.escrowVolume||0).toLocaleString("ar-EG")} ج.م`, icon: FaLock, color: "bg-[#2a4d69]" },
    { label: "توثيقات معلّقة", value: k.pendingVerif, icon: FaUserClock, color: "bg-pending" },
    { label: "إجمالي المستخدمين", value: k.users, icon: FaUsers, color: "bg-terracotta" },
    { label: "الحرفيون", value: k.artisans, icon: FaStore, color: "bg-[#2e7d32]" },
    { label: "نزاعات نشطة", value: k.activeDisputes || 0, icon: FaScaleBalanced, color: "bg-[#b3261e]" },
  ];
  return (
    <GovLayout title="لوحة الحوكمة">
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
        {cards.map((c) => { const Icon = c.icon; return <div key={c.label} className="card flex items-center gap-4"><span className={`w-12 h-12 rounded-xl ${c.color} text-white flex items-center justify-center text-xl shrink-0`}><Icon /></span><div><p className="text-2xl font-extrabold text-charcoal">{c.value}</p><p className="text-sm text-charcoal-light">{c.label}</p></div></div>; })}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-1">
          <h2 className="font-extrabold text-charcoal mb-2 flex items-center gap-2"><FaChartLine className="text-[#2a4d69]" /> تسجيلات آخر 7 أيام</h2>
          <div className="flex items-end justify-between mt-4"><Sparkline data={data.signupsTrend} width={200} height={50} /><span className="text-3xl font-extrabold text-[#2a4d69]">{data.signupsTrend.reduce((a,b)=>a+b,0)}</span></div>
          <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-sand text-center"><div><p className="text-xs text-charcoal-light">مشترون</p><p className="font-bold text-charcoal">{k.buyers}</p></div><div><p className="text-xs text-charcoal-light">مسؤولون</p><p className="font-bold text-charcoal">{k.admins}</p></div></div>
        </div>

        <div className="card lg:col-span-2">
          <h2 className="font-extrabold text-charcoal mb-3 flex items-center gap-2"><FaClockRotateLeft className="text-[#2a4d69]" /> آخر إجراءات التدقيق</h2>
          {data.recentAudit.length === 0 ? <p className="text-charcoal-light text-sm">لا توجد إجراءات بعد.</p> : (
            <div className="divide-y divide-sand">{data.recentAudit.map((a) => (
              <div key={a._id} className="flex items-center gap-3 py-2.5">
                <StatusBadge status={a.severity} />
                <div className="flex-1 min-w-0"><p className="text-sm font-semibold text-charcoal">{ACTION_LABEL[a.action] || a.action} · {a.target}</p><p className="text-xs text-charcoal-light">{a.actorName} — {new Date(a.createdAt).toLocaleString("ar-EG", { day:"numeric", month:"short", hour:"2-digit", minute:"2-digit" })}</p></div>
              </div>
            ))}</div>
          )}
        </div>
      </div>
    </GovLayout>
  );
}
