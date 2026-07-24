import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FaBell, FaCheckDouble } from "react-icons/fa6";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";

const api = axios.create({ baseURL: "/api" });
api.interceptors.request.use((c) => { const t = localStorage.getItem("asala_token"); if (t) c.headers.Authorization = `Bearer ${t}`; return c; });
const ICONS = { booking: "🛠️", payment: "💰", review: "⭐", dispute: "⚖️", verification: "🛡️", general: "🔔" };

// اتصال Socket.io اختياري (يعمل لو موجود بالمشروع)
let socket = null;
const getSocket = () => { try { if (!socket && window.io) socket = window.io("/"); } catch (_) {} return socket; };

export default function NotificationBell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const load = () => api.get("/notifications").then((r) => { setItems(r.data.items || []); setUnread(r.data.unread || 0); }).catch(() => {});
  useEffect(() => { if (user) load(); }, [user]);

  // تحديث دوري خفيف (fallback إن لم يوجد socket)
  useEffect(() => {
    if (!user) return;
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, [user]);

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const openItem = async (n) => { if (!n.read) { await api.put(`/notifications/${n._id}/read`).catch(() => {}); setUnread((u) => Math.max(0, u - 1)); setItems((p) => p.map((x) => x._id === n._id ? { ...x, read: true } : x)); } if (n.link) navigate(n.link); setOpen(false); };
  const markAll = async () => { await api.put("/notifications/read-all").catch(() => {}); setUnread(0); setItems((p) => p.map((x) => ({ ...x, read: true }))); };

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="relative w-10 h-10 rounded-full bg-white border border-sand-dark flex items-center justify-center text-charcoal hover:bg-sand transition" aria-label="الإشعارات">
        <FaBell />
        {unread > 0 && <span className="absolute -top-1 -right-1 bg-[#b3261e] text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">{unread > 9 ? "9+" : unread}</span>}
      </button>
      {open && (
        <div className="absolute left-0 mt-2 w-80 max-w-[90vw] bg-white rounded-xl2 shadow-soft border border-sand-dark z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-sand"><h3 className="font-bold text-charcoal">الإشعارات</h3>{unread > 0 && <button onClick={markAll} className="text-xs text-[#2a4d69] font-semibold inline-flex items-center gap-1"><FaCheckDouble /> تعليم الكل كمقروء</button>}</div>
          <div className="max-h-96 overflow-y-auto">
            {items.length === 0 ? <div className="text-center py-10 text-charcoal-light"><div className="text-4xl mb-2">🔔</div><p className="text-sm">لا توجد إشعارات</p></div>
            : items.map((n) => (
              <button key={n._id} onClick={() => openItem(n)} className={`w-full text-right flex gap-3 px-4 py-3 border-b border-sand last:border-0 hover:bg-sand transition ${!n.read ? "bg-[#2a4d69]/5" : ""}`}>
                <span className="text-xl shrink-0">{ICONS[n.type] || "🔔"}</span>
                <div className="min-w-0 flex-1"><p className="font-semibold text-charcoal text-sm">{n.title}</p>{n.body && <p className="text-xs text-charcoal-light line-clamp-2">{n.body}</p>}<p className="text-[11px] text-charcoal-light mt-0.5">{new Date(n.createdAt).toLocaleString("ar-EG", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</p></div>
                {!n.read && <span className="w-2.5 h-2.5 rounded-full bg-[#2a4d69] shrink-0 mt-1.5" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
