import { Navigate } from "react-router-dom";
import useAuthStore from "../store/auth";

export default function ProtectedRoute({ allowedRoles, children }) {
  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);

  if (!token) return <Navigate to="/login" replace />;
  if (allowedRoles && (!user || !allowedRoles.includes(user.role))) return <Navigate to="/" replace />;

  return children;
}
