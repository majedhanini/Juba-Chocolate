import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { chocolates } from "../data/chocolates";
import { ribbons } from "../data/ribbons";
import { themeFor } from "../data/wrapThemes";
import { KEYS, getStep, setStep, removeStep } from "../utils/storage";
import { useSettings } from "../settings/context";
import Arrow from "../components/Arrow";
import ShareBox from "../components/ShareBox";
import GiftWrap from "../components/GiftWrap";
import { boxWeight } from "../data/boxes";
import "./CustomizeBox.css";

const wrapFee = 1.5;
const newId = () => Date.now();

export default function CustomizeBox() {
  const navigate = useNavigate();
  const { t, tv } = useSettings();
  const box = getStep(KEYS.box);
  const occasion = getStep(KEYS.occasion, "");
  // التغليف بيتبع المناسبة: تخرج = تغليف تخرج، عيد ميلاد = عيد ميلاد...
  const theme = themeFor(occasion);
  const themeRibbons = theme.ribbons.map((n) =>
    ribbons.find((r) => r.name === n),
  );
  const [ribbon, setRibbon] = useState(themeRibbons[0]);
  const ideas = t(`wrap.${theme.id}.ideas`);
  const [to, setTo] = useState("");
  const [message, setMessage] = useState("");

  if (!box) {
    return (
      <section className="custom-empty">
        <h2>{t("custom.empty")}</h2>
        <button onClick={() => navigate("/occasion")}>
          {t("custom.start")} <Arrow />
        </button>
      </section>
    );
  }

  // نجمع القطع: { name, qty }
  const summary = Object.values(
    box.pieces.reduce((acc, id) => {
      const c = chocolates.find((x) => x.id === id);
      acc[id] = {
        name: c?.name || "Chocolate",
        print: box.prints?.[id],
        qty: (acc[id]?.qty || 0) + 1,
      };
      return acc;
    }, {}),
  );
  const total = box.total + wrapFee;

  const addToCart = () => {
    const cart = getStep(KEYS.cart, []);
    cart.push({
      ...box,
      id: newId(),
      occasion,
      ribbon: ribbon.name,
      wrap: theme.id,
      to: to.trim(),
      message: message.trim(),
      total,
    });
    setStep(KEYS.cart, cart);
    // البوكس صار بالسلة، فبنمسحه عشان ما ينضاف مرتين
    removeStep(KEYS.box);
    navigate("/cart");
  };

  return (
    <section className="custom">
      <header className="custom-head">
        <span className="custom-step">{t("custom.step")}</span>
        <h1>
          {t("custom.title1")}
          <em>{t("custom.title2")}</em>
          {t("custom.title3")}
        </h1>
        <p>{t("custom.text")}</p>
      </header>

      <div className="custom-layout">
        {/* الفورم */}
        <div className="custom-form">
          <div className="field">
            <span className="field-label">{t("custom.ribbon")}</span>
            <div className="ribbons">
              {themeRibbons.map((r) => (
                <button
                  key={r.name}
                  type="button"
                  aria-pressed={ribbon.name === r.name}
                  className={`ribbon-dot ${ribbon.name === r.name ? "on" : ""}`}
                  style={{ "--c": r.color }}
                  onClick={() => setRibbon(r)}
                >
                  <span></span>
                  {tv(r.name)}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label htmlFor="gift-to">{t("custom.to")}</label>
            <input
              id="gift-to"
              className="text-field"
              placeholder={t("custom.toPh")}
              value={to}
              maxLength={30}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="gift-msg">
              {t("custom.message")} <small>{message.length}/150</small>
            </label>
            <textarea
              id="gift-msg"
              className="text-field"
              rows={4}
              maxLength={150}
              placeholder={t("custom.messagePh")}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            {Array.isArray(ideas) && (
              <div className="msg-ideas">
                <span>{t("wrap.ideasLabel")}</span>
                {ideas.map((x) => (
                  <button
                    key={x}
                    type="button"
                    className={message === x ? "on" : ""}
                    onClick={() => setMessage(x)}
                  >
                    {x}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="summary">
            <h4>{t("custom.boxTitle", { x: tv(box.label), n: boxWeight(box.size, t) })}</h4>
            {summary.map((s, i) => (
              <div key={i} className="sum-row">
                <span>
                  {tv(s.name)}
                  {s.print && (
                    <small className="sum-print">
                      “<bdi>{s.print}</bdi>”
                    </small>
                  )}
                </span>
                <span>×{s.qty}</span>
              </div>
            ))}
            <div className="sum-row muted">
              <span>{t("custom.wrapping")}</span>
              <span>${wrapFee.toFixed(2)}</span>
            </div>
            <div className="sum-total">
              <span>{t("custom.total")}</span>
              <strong>${total.toFixed(2)}</strong>
            </div>
          </div>

          <button className="cart-btn" onClick={addToCart}>
            {t("custom.addToCart")} <Arrow />
          </button>

          <ShareBox
            box={{
              size: box.size,
              label: box.label,
              pieces: box.pieces,
              ribbon: ribbon.name,
              occasion,
            }}
          />
        </div>

        {/* المعاينة: تغليف وبطاقة بشكل المناسبة */}
        <div
          className="preview"
          style={{ "--glow": theme.glow, "--accent": theme.accent }}
        >
          <div className="wrap-stage">
            <GiftWrap theme={theme} ribbon={ribbon.color} />
            <span className="wrap-chip">
              {t("wrap.label", {
                x: occasion ? tv(occasion) : t("wrap.classic"),
              })}
            </span>
          </div>

          <div className="note-card" key={theme.id}>
            <span className="note-occ">
              {occasion ? tv(occasion) : t("custom.forYou")}
            </span>
            <h3 className="note-title">{t(`wrap.${theme.id}.title`)}</h3>
            <p className="note-to">{t("custom.dear", { x: to || "..." })}</p>
            <p className="note-msg">{message || t("custom.msgPreview")}</p>
            <p className="note-sign">{t("custom.sign")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
