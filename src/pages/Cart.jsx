import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  KEYS,
  getStep,
  setStep,
  removeStep,
  getOrders,
  saveOrders,
} from "../utils/storage";
import { useSettings } from "../settings/context";
import Arrow from "../components/Arrow";
import "./Cart.css";

const delivery = 3;

const Field = ({ label, id, ...props }) => (
  <div className="c-field">
    <label htmlFor={id}>{label}</label>
    <input id={id} className="c-input" {...props} />
  </div>
);

export default function Cart() {
  const navigate = useNavigate();
  const { t, tv } = useSettings();
  const [cart, setCart] = useState(() => getStep(KEYS.cart, []));
  const [info, setInfo] = useState({ name: "", phone: "", address: "" });

  const save = (c) => {
    setCart(c);
    setStep(KEYS.cart, c);
  };
  const removeItem = (id) => save(cart.filter((x) => x.id !== id));
  const set = (k) => (e) => setInfo({ ...info, [k]: e.target.value });

  const subtotal = cart.reduce((s, x) => s + x.total, 0);
  const total = subtotal + delivery;
  // رقم التلفون لازم يكون أرقام (مع + أو مسافات) و 9 أرقام عالأقل
  const phoneOk = /^\+?[\d\s-]{9,}$/.test(info.phone.trim());
  const ready = info.name.trim() && phoneOk && info.address.trim();

  const placeOrder = () => {
    const now = Date.now();
    const order = {
      id: "JC" + Date.now().toString().slice(-6),
      date: new Date().toLocaleDateString("en-GB"),
      items: cart,
      customer: {
        name: info.name.trim(),
        phone: info.phone.trim(),
        address: info.address.trim(),
      },
      total,
      status: "Preparing",
      createdAt: now, // لتتبع مراحل الطلب
    };
    // الطلب المكتمل بس بينحفظ للأبد
    saveOrders([order, ...getOrders()]);

    // نمسح كل شي مؤقت، ونخلي الطلب الأخير لصفحة التأكيد بس
    removeStep(KEYS.occasion, KEYS.preferences, KEYS.box, KEYS.cart);
    setStep(KEYS.lastOrder, order);
    navigate("/confirmation");
  };

  if (!cart.length) {
    return (
      <section className="cart-empty">
        <span className="empty-icon">🎁</span>
        <h2>{t("cart.emptyTitle")}</h2>
        <p>{t("cart.emptyText")}</p>
        <button onClick={() => navigate("/occasion")}>
          {t("cart.emptyBtn")} <Arrow />
        </button>
      </section>
    );
  }

  return (
    <section className="cart">
      <header className="cart-head">
        <span className="cart-step">{t("cart.step")}</span>
        <h1>
          {t("cart.title1")}
          <em>{t("cart.title2")}</em>
        </h1>
      </header>

      <div className="cart-layout">
        <div className="cart-items">
          {cart.map((item, i) => (
            <div
              key={item.id}
              className="cart-item"
              style={{ "--delay": `${i * 0.1}s` }}
            >
              {item.kind === "package" ? (
                <div
                  className="ci-box ci-photo"
                  style={{ backgroundImage: `url(${item.image})` }}
                  aria-hidden="true"
                ></div>
              ) : (
                <div className="ci-box">
                  <span>{item.size}</span>
                  {t("cart.pcs")}
                </div>
              )}
              <div className="ci-info">
                <h3>
                  {item.kind === "package"
                    ? tv(item.label)
                    : t("cart.box", { x: tv(item.label) })}
                </h3>
                <p>
                  {item.kind === "package"
                    ? `${t("cart.package")} · ${t("recs.grams", { n: item.weight })}`
                    : `${item.occasion ? tv(item.occasion) : t("cart.gift")} · ${t(
                        "cart.ribbon",
                        { x: tv(item.ribbon) },
                      )}`}
                </p>
                {Object.values(item.prints || {}).length > 0 && (
                  <p className="ci-to">
                    {t("cart.printed", {
                      x: Object.values(item.prints).join(" · "),
                    })}
                  </p>
                )}
                {item.to && (
                  <p className="ci-to">{t("cart.to", { x: item.to })}</p>
                )}
                {item.message && (
                  <p className="ci-msg">
                    "<bdi>{item.message}</bdi>"
                  </p>
                )}
              </div>
              <div className="ci-side">
                <strong>${item.total.toFixed(2)}</strong>
                <button onClick={() => removeItem(item.id)}>
                  {t("cart.remove")}
                </button>
              </div>
            </div>
          ))}
          <button className="add-more" onClick={() => navigate("/occasion")}>
            {t("cart.addAnother")}
          </button>
        </div>

        <aside className="checkout">
          <h3>{t("cart.details")}</h3>
          <Field
            id="c-name"
            label={t("cart.name")}
            autoComplete="name"
            placeholder={t("cart.namePh")}
            value={info.name}
            onChange={set("name")}
          />
          <Field
            id="c-phone"
            label={t("cart.phone")}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="059 000 0000"
            dir="ltr"
            value={info.phone}
            onChange={set("phone")}
          />
          <Field
            id="c-address"
            label={t("cart.address")}
            autoComplete="street-address"
            placeholder={t("cart.addressPh")}
            value={info.address}
            onChange={set("address")}
          />

          <div className="co-row">
            <span>{t("cart.subtotal")}</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="co-row">
            <span>{t("cart.delivery")}</span>
            <span>${delivery.toFixed(2)}</span>
          </div>
          <div className="co-total">
            <span>{t("cart.total")}</span>
            <strong>${total.toFixed(2)}</strong>
          </div>

          {info.phone.trim() && !phoneOk && (
            <p className="co-error">{t("cart.badPhone")}</p>
          )}

          <button className="order-btn" disabled={!ready} onClick={placeOrder}>
            {t("cart.place")} <Arrow />
          </button>
          <p className="co-note">{t("cart.cod")}</p>
        </aside>
      </div>
    </section>
  );
}
