/**
 * DataTable — جدول عالي الكثافة (Governance) بترويسة زرقاء وRTL.
 * columns: [{ key, label, render?(row), className? }]
 */
export default function DataTable({ columns = [], rows = [], empty = "لا توجد بيانات", loading = false, minWidth = 720 }) {
  if (loading) return <div className="card !p-0 overflow-hidden"><div className="h-64 animate-pulse bg-sand/40" /></div>;
  return (
    <div className="card !p-0 overflow-x-auto">
      <table className="w-full text-sm text-right" style={{ minWidth }}>
        <thead>
          <tr className="bg-[#2a4d69] text-white">
            {columns.map((c) => <th key={c.key} className={`p-3 font-bold whitespace-nowrap ${c.className || ""}`}>{c.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={columns.length} className="p-10 text-center text-charcoal-light">{empty}</td></tr>
          ) : rows.map((row, i) => (
            <tr key={row._id || i} className="border-b border-sand last:border-0 hover:bg-sand/40 transition">
              {columns.map((c) => <td key={c.key} className={`p-3 ${c.className || ""}`}>{c.render ? c.render(row) : row[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
