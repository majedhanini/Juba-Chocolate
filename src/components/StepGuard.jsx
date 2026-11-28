import { Navigate } from "react-router-dom";
import { hasStep } from "../utils/storage";

// إذا المرحلة اللي قبل مش موجودة، بنرجّعه عليها (ما في تخطي مراحل)
export default function StepGuard({ need, redirect, children }) {
  return hasStep(need) ? children : <Navigate to={redirect} replace />;
}
