import { useNavigate } from "react-router-dom";
import { useSettings } from "../settings/context";
import Arrow from "../components/Arrow";
import GiftBox3D from "../components/GiftBox3D";
import "./Home.css";

export default function Home() {
  const navigate = useNavigate();
  const { t } = useSettings();

  return (
    <section className="hero">
      <div className="hero-bg"></div>
      <div className="hero-frame"></div>

      <div className="sparkles">
        {Array.from({ length: 12 }).map((_, i) => (
          <span key={i} style={{ "--i": i }}></span>
        ))}
      </div>

      <div className="hero-content">
        <span className="hero-tag">{t("home.tag")}</span>
        <h1>
          {t("home.title1")}
          <em>{t("home.title2")}</em>
        </h1>
        <span className="hero-divider"></span>
        <p>{t("home.text")}</p>
        <button className="hero-btn" onClick={() => navigate("/occasion")}>
          <span>{t("home.cta")}</span>
          <Arrow />
        </button>
      </div>

      {/* علبة جوبا بألوان الشعار بدل الصورة */}
      <div className="hero-visual" aria-hidden="true">
        <span className="hero-ring"></span>
        <GiftBox3D hero hint="" />
        <span className="hero-plinth"></span>
      </div>
    </section>
  );
}
