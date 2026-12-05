import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { decodeData } from "../utils/share";
import { useSettings } from "../settings/context";
import Arrow from "../components/Arrow";
import "./GiftMessage.css";

// الصفحة اللي بتفتح لما حدا يمسح QR بطاقة الهدية
export default function GiftMessage() {
  const navigate = useNavigate();
  const { t, tv } = useSettings();
  const [params] = useSearchParams();
  const gift = decodeData(params.get("d") || "");
  const [opened, setOpened] = useState(false);

  if (!gift) {
    return (
      <section className="gift-page">
        <p className="gm-invalid">{t("gift.invalid")}</p>
        <button className="gm-cta show" onClick={() => navigate("/")}>
          {t("gift.cta")} <Arrow />
        </button>
      </section>
    );
  }

  return (
    <section
      className="gift-page"
      style={{ "--ribbon": gift.ribbon || "#D9C3AA" }}
    >
      <span className="gm-tag">
        {gift.occasion ? tv(gift.occasion) : t("gift.forYou")}
      </span>

      <button
        className={`envelope ${opened ? "opened" : ""}`}
        onClick={() => setOpened(true)}
        aria-label={t("gift.tapOpen")}
      >
        <span className="env-back"></span>
        <span className="env-letter">
          {gift.to && (
            <span className="gm-to">{t("confirm.dear", { x: gift.to })}</span>
          )}
          <span className="gm-msg">
            {gift.message || t("confirm.defaultMsg")}
          </span>
          {gift.from && (
            <span className="gm-from">{t("gift.from", { x: gift.from })}</span>
          )}
        </span>
        <span className="env-front"></span>
        <span className="env-flap"></span>
        <span className="env-seal">J</span>
      </button>

      <p className={`gm-hint ${opened ? "hide" : ""}`}>{t("gift.tapOpen")}</p>

      <button
        className={`gm-cta ${opened ? "show" : ""}`}
        onClick={() => navigate("/")}
      >
        {t("gift.cta")} <Arrow />
      </button>
    </section>
  );
}
