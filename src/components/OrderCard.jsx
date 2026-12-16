import { useState } from "react";
import { useSettings } from "../settings/context";
import { STAGES, getStage } from "../utils/tracking";
import { shareUrl } from "../utils/share";
import { ribbons } from "../data/ribbons";
import { findBox, boxWeight } from "../data/boxes";
import "./OrderCard.css";

export default function OrderCard({ order, index, onDelete, now }) {
  const { t, tv } = useSettings();
  const [open, setOpen] = useState(false);
  const [sure, setSure] = useState(false); // ضغطتين عشان ما ينحذف بالغلط
  const stage = getStage(order, now);
  const giftLink = (item) =>
    shareUrl("/gift", {
      to: item.to,
      message: item.message,
      occasion: item.occasion,
      from: order.customer.name.split(" ")[0],
      ribbon: ribbons.find((r) => r.name === item.ribbon)?.color,
    });

  return (
    <div
      className={`order-card ${open ? "open" : ""}`}
      style={{ "--delay": `${index * 0.1}s` }}
    >
      <button
        className="oc-head"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <div className="oc-id">
          <span className="oc-label">{t("orders.order")}</span>
          <strong>
            <bdi>#{order.id}</bdi>
          </strong>
        </div>
        <div className="oc-meta">
          <span>{order.date}</span>
          <span>
            {order.items.length}{" "}
            {order.items.length > 1 ? t("orders.boxes") : t("orders.box")}
          </span>
        </div>
        <span className={`oc-status s-${stage}`}>
          {t(`track.${STAGES[stage]}`)}
        </span>
        <strong className="oc-total">${order.total.toFixed(2)}</strong>
        <span className="oc-arrow">⌄</span>
      </button>

      {/* تتبع الطلب */}
      <div className="tracker" style={{ "--p": stage / (STAGES.length - 1) }}>
        <div className="tr-line">
          <span></span>
        </div>
        {STAGES.map((s, i) => (
          <div
            key={s}
            className={`tr-step ${i < stage ? "done" : ""} ${i === stage ? "now" : ""}`}
          >
            <span className="tr-dot"></span>
            <span className="tr-label">{t(`track.${s}`)}</span>
          </div>
        ))}
      </div>

      <div className="oc-body">
        <div className="oc-inner">
          {order.items.map((item) => (
            <div key={item.id} className="oc-item">
              {findBox(item.size) ? (
                <div className="oc-box oc-photo" style={{ backgroundImage: `url(${findBox(item.size).image})` }}>
                  <em>{boxWeight(item.size, t)}</em>
                </div>
              ) : (
                <div className="oc-box">{item.size}</div>
              )}
              <div className="oc-item-info">
                <h4>{t("orders.itemBox", { x: tv(item.label) })}</h4>
                <p>
                  {item.occasion ? tv(item.occasion) : t("cart.gift")} ·{" "}
                  {t("orders.ribbon", { x: tv(item.ribbon) })}
                  {item.to ? ` · ${t("orders.to", { x: item.to })}` : ""}
                </p>
                {item.message && (
                  <p className="oc-msg">
                    "<bdi>{item.message}</bdi>"
                  </p>
                )}
                {item.message && (
                  <a
                    className="oc-gift-link"
                    href={giftLink(item)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {t("gift.viewCard")} ↗
                  </a>
                )}
              </div>
              <span>${item.total.toFixed(2)}</span>
            </div>
          ))}

          <div className="oc-footer">
            <p>
              <span>{t("orders.deliverTo")}</span> {order.customer.name} ·{" "}
              <bdi>{order.customer.phone}</bdi> · {order.customer.address}
            </p>
            <button
              className={`oc-delete ${sure ? "sure" : ""}`}
              onClick={() => (sure ? onDelete(order.id) : setSure(true))}
              onBlur={() => setSure(false)}
            >
              {sure ? t("orders.sure") : t("orders.delete")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
