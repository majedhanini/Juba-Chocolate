import { useState, createElement } from "react";
import { useNavigate } from "react-router-dom";
import { chocolates } from "../data/chocolates";
import "./CustomizeBox.css";

const ribbons = [
  { name: "Gold", color: "#c9a464" },
  { name: "Blush", color: "#d9a8a0" },
  { name: "Cocoa", color: "#5a3a30" },
  { name: "Pearl", color: "#f4ece0" },
];
const wrapFee = 1.5;

export default function CustomizeBox() {
  const navigate = useNavigate();
  const box = JSON.parse(localStorage.getItem("juba-box") || "null");
  const occasion = localStorage.getItem("juba-occasion") || "";
  const [ribbon, setRibbon] = useState(ribbons[0]);
  const [to, setTo] = useState("");
  const [message, setMessage] = useState("");

  if (!box) {
    return (
      <section className="custom-empty">
        <h2>Your box is empty</h2>
        <button onClick={() => navigate("/occasion")}>Start Building →</button>
      </section>
    );
  }

  // نجمع القطع: { name, qty }
  const summary = Object.values(
    box.pieces.reduce((acc, id) => {
      const c = chocolates.find((x) => x.id === id);
      acc[id] = { name: c.name, qty: (acc[id]?.qty || 0) + 1 };
      return acc;
    }, {}),
  );
  const total = box.total + wrapFee;

  const addToCart = () => {
    const cart = JSON.parse(localStorage.getItem("juba-cart") || "[]");
    cart.push({
      id: Date.now(),
      ...box,
      occasion,
      ribbon: ribbon.name,
      to,
      message,
      total,
    });
    localStorage.setItem("juba-cart", JSON.stringify(cart));
    navigate("/cart");
  };

  return (
    <section className="custom">
      <header className="custom-head">
        <span className="custom-step">Step 04</span>
        <h1>
          The <em>Finishing</em> Touch
        </h1>
        <p>Wrap it beautifully and add a few words from the heart.</p>
      </header>

      <div className="custom-layout">
        {/* الفورم */}
        <div className="custom-form">
          <div className="field">
            <label>Ribbon</label>
            <div className="ribbons">
              {ribbons.map((r) => (
                <button
                  key={r.name}
                  className={`ribbon-dot ${ribbon.name === r.name ? "on" : ""}`}
                  style={{ "--c": r.color }}
                  onClick={() => setRibbon(r)}
                >
                  <span></span>
                  {r.name}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label>To</label>
            {createElement("input", {
              className: "text-field",
              placeholder: "Their name",
              value: to,
              maxLength: 30,
              onChange: (e) => setTo(e.target.value),
            })}
          </div>

          <div className="field">
            <label>
              Message <small>{message.length}/150</small>
            </label>
            <textarea
              className="text-field"
              rows="4"
              maxLength="150"
              placeholder="Write something sweet..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <div className="summary">
            <h4>
              {box.label} Box · {box.size} pieces
            </h4>
            {summary.map((s) => (
              <div key={s.name} className="sum-row">
                <span>{s.name}</span>
                <span>×{s.qty}</span>
              </div>
            ))}
            <div className="sum-row muted">
              <span>Gift wrapping</span>
              <span>${wrapFee.toFixed(2)}</span>
            </div>
            <div className="sum-total">
              <span>Total</span>
              <strong>${total.toFixed(2)}</strong>
            </div>
          </div>

          <button className="cart-btn" onClick={addToCart}>
            Add to Cart <span>→</span>
          </button>
        </div>

        {/* المعاينة */}
        <div className="preview">
          <div className="gift" style={{ "--ribbon": ribbon.color }}>
            <div className="gift-lid"></div>
            <div className="gift-body"></div>
            <div className="bow">
              <span></span>
              <span></span>
            </div>
          </div>

          <div className="note-card">
            <span className="note-occ">{occasion || "For You"}</span>
            <p className="note-to">Dear {to || "..."},</p>
            <p className="note-msg">
              {message || "Your message will appear here."}
            </p>
            <p className="note-sign">With love, Juba Chocolate</p>
          </div>
        </div>
      </div>
    </section>
  );
}
