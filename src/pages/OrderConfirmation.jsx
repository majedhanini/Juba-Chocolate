import { useNavigate } from "react-router-dom";
import { KEYS, getStep } from "../utils/storage";
import { ribbons } from "../data/ribbons";
import { themeFor } from "../data/wrapThemes";
import { useSettings } from "../settings/context";
import GiftBox3D from "../components/GiftBox3D";
import GiftQR from "../components/GiftQR";
import "./OrderConfirmation.css";

export default function OrderConfirmation() {
  const navigate = useNavigate();
  const { t } = useSettings();
  const order = getStep(KEYS.lastOrder);

  if (!order) {
    return (
      <section className="confirm">
        <h2>{t("confirm.none")}</h2>
        <button className="cf-btn" onClick={() => navigate("/")}>
          {t("confirm.home")}
        </button>
      </section>
    );
  }

  // أول علبة فيها رسالة هي اللي بتطلع من الهدية
  const gift = order.items.find((x) => x.message) || order.items[0] || {};
  const ribbon = ribbons.find((r) => r.name === gift.ribbon)?.color;
  // نفس تغليف المناسبة اللي اختاره (طلبات قديمة: من المناسبة)
  const theme = themeFor(gift.wrap || gift.occasion);

  return (
    <section
      className="confirm"
      style={{
        "--c1": theme.box[0],
        "--c2": ribbon || "#D9C3AA",
        "--c3": theme.accent,
      }}
    >
      <div className="confetti">
        {Array.from({ length: 14 }).map((_, i) => (
          <span key={i} style={{ "--i": i }}></span>
        ))}
      </div>

      <GiftBox3D
        ribbon={ribbon}
        theme={theme}
        to={gift.to ? t("confirm.dear", { x: gift.to }) : ""}
        message={gift.message || t("confirm.defaultMsg")}
        sign={t("custom.sign")}
        hint={t("confirm.tapBox")}
      />

      {theme.id !== "default" && (
        <span className="cf-occ">{t(`wrap.${theme.id}.title`)}</span>
      )}
      <span className="cf-tag">{t("confirm.tag")}</span>
      <h1>
        {t("confirm.thanks")}
        <em>{order.customer.name.split(" ")[0]}</em>
      </h1>
      <p className="cf-sub">{t("confirm.sub")}</p>

      <div className="cf-card">
        <div className="cf-row">
          <span>{t("confirm.number")}</span>
          <strong>
            <bdi>#{order.id}</bdi>
          </strong>
        </div>
        <div className="cf-row">
          <span>{t("confirm.date")}</span>
          <span>{order.date}</span>
        </div>
        <div className="cf-row">
          <span>{t("confirm.boxes")}</span>
          <span>{order.items.length}</span>
        </div>
        <div className="cf-row">
          <span>{t("confirm.deliverTo")}</span>
          <span>{order.customer.address}</span>
        </div>
        <div className="cf-row total">
          <span>{t("confirm.total")}</span>
          <strong>${order.total.toFixed(2)}</strong>
        </div>
      </div>

      <GiftQR
        gift={{
          to: gift.to,
          message: gift.message,
          occasion: gift.occasion,
          from: order.customer.name.split(" ")[0],
          ribbon,
        }}
      />

      <div className="cf-actions">
        <button className="cf-btn" onClick={() => navigate("/my-orders")}>
          {t("confirm.viewOrders")}
        </button>
        <button className="cf-btn ghost" onClick={() => navigate("/")}>
          {t("confirm.home")}
        </button>
      </div>
    </section>
  );
}
