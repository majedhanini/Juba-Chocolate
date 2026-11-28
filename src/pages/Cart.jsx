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
        <h2>Your cart is empty</h2>
        <p>Let's create something sweet for someone special.</p>
        <button onClick={() => navigate("/occasion")}>Start Your Box →</button>
      </section>
    );
  }

  return (
    <section className="cart">
      <header className="cart-head">
        <span className="cart-step">Step 05</span>
        <h1>
          Your <em>Cart</em>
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
              <div className="ci-box">
                <span>{item.size}</span>pcs
              </div>
              <div className="ci-info">
                <h3>{item.label} Box</h3>
                <p>
                  {item.occasion || "Gift"} · {item.ribbon} ribbon
                </p>
                {item.to && <p className="ci-to">To: {item.to}</p>}
                {item.message && <p className="ci-msg">"{item.message}"</p>}
              </div>
              <div className="ci-side">
                <strong>${item.total.toFixed(2)}</strong>
                <button onClick={() => removeItem(item.id)}>Remove</button>
              </div>
            </div>
          ))}
          <button className="add-more" onClick={() => navigate("/occasion")}>
            + Add another box
          </button>
        </div>

        <aside className="checkout">
          <h3>Delivery Details</h3>
          <Field
            id="c-name"
            label="Full Name"
            autoComplete="name"
            placeholder="Your name"
            value={info.name}
            onChange={set("name")}
          />
          <Field
            id="c-phone"
            label="Phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="059 000 0000"
            value={info.phone}
            onChange={set("phone")}
          />
          <Field
            id="c-address"
            label="Address"
            autoComplete="street-address"
            placeholder="City, street"
            value={info.address}
            onChange={set("address")}
          />

          <div className="co-row">
            <span>Subtotal</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
          <div className="co-row">
            <span>Delivery</span>
            <span>${delivery.toFixed(2)}</span>
          </div>
          <div className="co-total">
            <span>Total</span>
            <strong>${total.toFixed(2)}</strong>
          </div>

          {info.phone.trim() && !phoneOk && (
            <p className="co-error">Please enter a valid phone number.</p>
          )}

          <button className="order-btn" disabled={!ready} onClick={placeOrder}>
            Place Order <span>→</span>
          </button>
          <p className="co-note">Cash on delivery</p>
        </aside>
      </div>
    </section>
  );
}
