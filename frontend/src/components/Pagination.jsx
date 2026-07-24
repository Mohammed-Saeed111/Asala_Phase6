import { FaChevronRight, FaChevronLeft } from "react-icons/fa6";
export default function Pagination({ pagination, onChange }) {
  if (!pagination || pagination.totalPages <= 1) return null;
  const { page, totalPages, hasNext, hasPrev } = pagination;
  const pages = []; const start = Math.max(1, page - 2); const end = Math.min(totalPages, start + 4);
  for (let i = start; i <= end; i++) pages.push(i);
  return (
    <nav className="flex items-center justify-center gap-1.5 mt-5">
      <button onClick={() => hasPrev && onChange(page - 1)} disabled={!hasPrev} className="w-9 h-9 rounded-lg border border-sand-dark bg-white flex items-center justify-center disabled:opacity-40"><FaChevronRight /></button>
      {pages.map((p) => <button key={p} onClick={() => onChange(p)} className={`w-9 h-9 rounded-lg font-semibold text-sm ${p === page ? "bg-[#2a4d69] text-white" : "border border-sand-dark bg-white text-charcoal"}`}>{p}</button>)}
      <button onClick={() => hasNext && onChange(page + 1)} disabled={!hasNext} className="w-9 h-9 rounded-lg border border-sand-dark bg-white flex items-center justify-center disabled:opacity-40"><FaChevronLeft /></button>
    </nav>
  );
}
