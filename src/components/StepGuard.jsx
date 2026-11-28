import { Navigate } from "react-router-dom";

export default function StepGuard({ need, redirect, children }) {
  return localStorage.getItem(need) ? (
    children
  ) : (
    <Navigate to={redirect} replace />
  );
}
