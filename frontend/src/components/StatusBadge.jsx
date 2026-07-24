const MAP = {
  escrow_held: { l: "محجوز بالضمان", cls: "bg-[#2a4d69]/10 text-[#2a4d69]" },
  locked: { l: "محجوز", cls: "bg-[#2a4d69]/10 text-[#2a4d69]" },
  released: { l: "مُحرَّر", cls: "bg-[#2e7d32]/10 text-[#2e7d32]" },
  refunded: { l: "مسترد", cls: "bg-[#b3261e]/10 text-[#b3261e]" },
  pending: { l: "قيد المراجعة", cls: "bg-pending/10 text-pending" },
  verified: { l: "موثّق", cls: "bg-[#2e7d32]/10 text-[#2e7d32]" },
  rejected: { l: "مرفوض", cls: "bg-[#b3261e]/10 text-[#b3261e]" },
  active: { l: "نشط", cls: "bg-[#2e7d32]/10 text-[#2e7d32]" },
  suspended: { l: "موقوف", cls: "bg-[#b3261e]/10 text-[#b3261e]" },
  info: { l: "معلومة", cls: "bg-[#2a4d69]/10 text-[#2a4d69]" },
  warning: { l: "تنبيه", cls: "bg-pending/10 text-pending" },
  critical: { l: "حرج", cls: "bg-[#b3261e]/10 text-[#b3261e]" },
};
export default function StatusBadge({ status, label }) {
  const s = MAP[status] || { l: label || status, cls: "bg-sand text-charcoal-light" };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${s.cls}`}>{label || s.l}</span>;
}
