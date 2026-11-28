import { useNavigate } from "react-router-dom";
import { KEYS, getStep } from "../utils/storage";
import "./OrderConfirmation.css";

export default function OrderConfirmation() {
  const navigate = useNavigate();
  const order = getStep(KEYS.lastOrder);

  if (!order) {
    return (
      <section className="confirm">
        <h2>No recent order</h2>
        <button className="cf-btn" onClick={() => navigate("/")}>
          Back to Home
        </button>
      </section>
    );
  }

  return (
    <section className="confirm">
      <div className="confetti">
        {Array.from({ length: 14 }).map((_, i) => (
          <span key={i} style={{ "--i": i }}></span>
        ))}
      </div>

      <div className="check-circle">
        <span className="check-mark"></span>
      </div>

      <span className="cf-tag">Order Confirmed</span>
      <h1>
        Thank you, <em>{order.customer.name.split(" ")[0] || "you"}</em>
      </h1>
      <p className="cf-sub">Your sweet gift is being prepared with love.</p>

      <div className="cf-card">
        <div className="cf-row">
          <span>Order Number</span>
          <strong>#{order.id}</strong>
        </div>
        <div className="cf-row">
          <span>Date</span>
          <span>{order.date}</span>
        </div>
        <div className="cf-row">
          <span>Boxes</span>
          <span>{order.items.length}</span>
        </div>
        <div className="cf-row">
          <span>Deliver to</span>
          <span>{order.customer.address}</span>
        </div>
        <div className="cf-row total">
          <span>Total</span>
          <strong>${order.total.toFixed(2)}</strong>
        </div>
      </div>

      <div className="cf-actions">
        <button className="cf-btn" onClick={() => navigate("/my-orders")}>
          View My Orders
        </button>
        <button className="cf-btn ghost" onClick={() => navigate("/")}>
          Back to Home
        </button>
      </div>
    </section>
  );
}
