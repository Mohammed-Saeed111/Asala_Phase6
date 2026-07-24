import { useEffect, useState } from "react";
import { FaSitemap, FaPlus, FaPenToSquare, FaTrashCan, FaXmark, FaFolderTree, FaGripVertical, FaFloppyDisk } from "react-icons/fa6";
import GovLayout from "../../components/GovLayout.jsx";
import { governanceService } from "../../services/api.js";

/**
 * الشاشة 9 — Category & Taxonomy Manager
 * النقطة 4: سحب وإفلات (drag-and-drop) لإعادة ترتيب التصنيفات داخل نفس المستوى.
 */
const EMOJIS = ["📦","🧶","🏺","🫖","🪔","🧀","🍯","🪡","🎨","🔧","⚡","🪚","❄️"];

export default function CategoryManager() {
  const [tree, setTree] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: "", nameEn: "", emoji: "📦", type: "product", parent: null });
  const [drag, setDrag] = useState(null); // { id, parentId }

  const load = () => { setLoading(true); governanceService.categories().then((r) => setTree(r.data.tree)).finally(() => { setLoading(false); setDirty(false); }); };
  useEffect(() => { load(); }, []);

  const openNew = (parent = null) => { setForm({ name: "", nameEn: "", emoji: "📦", type: "product", parent }); setModal({ new: true }); };
  const openEdit = (c) => { setForm({ name: c.name, nameEn: c.nameEn || "", emoji: c.emoji, type: c.type, parent: c.parent || null }); setModal(c); };
  const save = async () => { if (modal._id) await governanceService.updateCategory(modal._id, form); else await governanceService.createCategory(form); setModal(null); load(); };
  const del = async (id) => { if (confirm("حذف التصنيف وكل فروعه؟")) { await governanceService.deleteCategory(id); load(); } };

  // ===== السحب والإفلات (نفس المستوى فقط) =====
  const onDragStart = (node, parentId) => setDrag({ id: node._id, parentId });
  const onDrop = (targetNode, parentId, siblings) => {
    if (!drag || drag.parentId !== parentId || drag.id === targetNode._id) { setDrag(null); return; }
    // أعد ترتيب الأشقّاء: انقل العنصر المسحوب قبل الهدف
    const ids = siblings.map((s) => s._id);
    const from = ids.indexOf(drag.id); const to = ids.indexOf(targetNode._id);
    if (from < 0 || to < 0) { setDrag(null); return; }
    const reordered = [...siblings];
    const [moved] = reordered.splice(from, 1);
    reordered.splice(to, 0, moved);
    // حدّث الترتيب في الشجرة المحلية
    reordered.forEach((s, i) => { s.order = i; });
    setTree((prev) => replaceSiblings(prev, parentId, reordered));
    setDirty(true); setDrag(null);
  };

  // استبدال قائمة الأشقّاء في الشجرة حسب parentId (null = الجذور)
  const replaceSiblings = (nodes, parentId, reordered) => {
    if (parentId === null) return reordered;
    return nodes.map((n) => n._id === parentId ? { ...n, children: reordered } : { ...n, children: replaceSiblings(n.children || [], parentId, reordered) });
  };

  const saveOrder = async () => {
    setSaving(true);
    const updates = [];
    const collect = (siblings, parentId) => siblings.forEach((s, i) => { updates.push({ id: s._id, order: i, parent: parentId }); if (s.children?.length) collect(s.children, s._id); });
    collect(tree, null);
    try { await governanceService.reorderCategories(updates); setMsg("تم حفظ الترتيب الجديد ✅"); setDirty(false); setTimeout(() => setMsg(""), 3000); }
    finally { setSaving(false); }
  };

  const Node = ({ node, siblings, parentId, depth = 0 }) => (
    <div>
      <div
        draggable
        onDragStart={() => onDragStart(node, parentId)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={() => onDrop(node, parentId, siblings)}
        className={`flex items-center gap-2 py-2 border-b border-sand cursor-move transition ${drag?.id === node._id ? "opacity-40" : "hover:bg-sand/40"}`}
        style={{ paddingRight: depth * 24 }}
      >
        <FaGripVertical className="text-charcoal-light/50 shrink-0" />
        <span className="text-xl">{node.emoji}</span>
        <span className="font-semibold text-charcoal flex-1">{node.name} {node.nameEn && <span className="text-xs font-normal text-charcoal-light">({node.nameEn})</span>}</span>
        <span className="text-xs text-charcoal-light">{node.type === "service" ? "خدمة" : "منتج"}</span>
        <button onClick={() => openNew(node._id)} className="w-7 h-7 rounded-lg bg-[#2a4d69]/10 text-[#2a4d69] flex items-center justify-center" title="فرع"><FaPlus className="text-xs" /></button>
        <button onClick={() => openEdit(node)} className="w-7 h-7 rounded-lg bg-pending/10 text-pending flex items-center justify-center"><FaPenToSquare className="text-xs" /></button>
        <button onClick={() => del(node._id)} className="w-7 h-7 rounded-lg bg-[#b3261e]/10 text-[#b3261e] flex items-center justify-center"><FaTrashCan className="text-xs" /></button>
      </div>
      {node.children?.map((c) => <Node key={c._id} node={c} siblings={node.children} parentId={node._id} depth={depth + 1} />)}
    </div>
  );

  return (
    <GovLayout title="مدير التصنيفات" actions={
      <div className="flex items-center gap-2">
        {dirty && <button onClick={saveOrder} disabled={saving} className="btn-primary !py-2 text-sm"><FaFloppyDisk /> {saving ? "حفظ..." : "حفظ الترتيب"}</button>}
        <button onClick={() => openNew(null)} className="btn-ghost border border-sand-dark !py-2 text-sm"><FaPlus /> تصنيف رئيسي</button>
      </div>
    }>
      {msg && <div className="mb-4 rounded-xl bg-[#2e7d32]/10 border border-[#2e7d32]/30 text-[#2e7d32] text-sm px-4 py-3">{msg}</div>}
      <div className="rounded-xl bg-[#2a4d69]/5 border border-[#2a4d69]/20 p-3 mb-4 text-sm text-[#2a4d69] flex items-center gap-2"><FaGripVertical /> اسحب أي تصنيف من المقبض لإعادة ترتيبه داخل نفس المستوى، ثم اضغط "حفظ الترتيب".</div>
      <div className="card">
        <h2 className="font-extrabold text-charcoal mb-3 flex items-center gap-2"><FaFolderTree className="text-[#2a4d69]" /> شجرة التصنيفات التراثية</h2>
        {loading ? <div className="h-40 animate-pulse bg-sand/40 rounded-xl" />
        : tree.length === 0 ? <div className="text-center py-12"><FaSitemap className="text-5xl text-charcoal-light mx-auto mb-3" /><p className="text-charcoal-light">لا توجد تصنيفات — أضف أول تصنيف رئيسي.</p></div>
        : <div>{tree.map((n) => <Node key={n._id} node={n} siblings={tree} parentId={null} />)}</div>}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"><div className="absolute inset-0 bg-black/40" onClick={() => setModal(null)} />
          <div className="relative card max-w-md w-full">
            <div className="flex items-center justify-between mb-4"><h3 className="font-extrabold text-charcoal">{modal._id ? "تعديل تصنيف" : form.parent ? "تصنيف فرعي" : "تصنيف رئيسي"}</h3><button onClick={() => setModal(null)} className="w-8 h-8 rounded-full bg-sand flex items-center justify-center"><FaXmark /></button></div>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3"><div><label className="field-label">الاسم (عربي)</label><input value={form.name} onChange={(e) => setForm({...form, name:e.target.value})} className="field-input" /></div><div><label className="field-label">الاسم (إنجليزي)</label><input value={form.nameEn} onChange={(e) => setForm({...form, nameEn:e.target.value})} className="field-input" /></div></div>
              <div><label className="field-label">النوع</label><select value={form.type} onChange={(e) => setForm({...form, type:e.target.value})} className="field-input"><option value="product">منتج</option><option value="service">خدمة</option></select></div>
              <div><label className="field-label">الرمز</label><div className="flex flex-wrap gap-2">{EMOJIS.map((e) => <button key={e} type="button" onClick={() => setForm({...form, emoji:e})} className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center ${form.emoji===e ? "bg-terracotta-50 ring-2 ring-terracotta" : "bg-sand"}`}>{e}</button>)}</div></div>
              <button onClick={save} disabled={!form.name} className="btn-primary w-full disabled:opacity-50">حفظ التصنيف</button>
            </div>
          </div>
        </div>
      )}
    </GovLayout>
  );
}
