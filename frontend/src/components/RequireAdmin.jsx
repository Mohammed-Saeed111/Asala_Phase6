import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
/** RequireAdmin — بوابة الحوكمة (admin فقط) */
export default function RequireAdmin({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <Navigate to="/" replace />;
  return children;
}
