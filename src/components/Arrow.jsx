import { useSettings } from "../settings/context";

// سهم بيتقلب حسب اللغة (عربي ← / إنجليزي →)
export default function Arrow({ back = false, className = "arrow" }) {
  const { lang } = useSettings();
  const forward = lang === "ar" ? "←" : "→";
  const backward = lang === "ar" ? "→" : "←";
  return <span className={className}>{back ? backward : forward}</span>;
}
