import { useState } from "react";
import "./OrderCard.css";

export default function OrderCard({ order, index, onDelete }) {
  const [open, setOpen] = useState(false);
  const [sure, setSure] = useState(false); // ضغطتين عشان ما ينحذف بالغلط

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
          <span className="oc-label">Order</span>
          <strong>#{order.id}</strong>
        </div>
        <div className="oc-meta">
          <span>{order.date}</span>
          <span>
            {order.items.length} {order.items.length > 1 ? "boxes" : "box"}
          </span>
        </div>
        <span className="oc-status">{order.status}</span>
        <strong className="oc-total">${order.total.toFixed(2)}</strong>
        <span className="oc-arrow">⌄</span>
      </button>

      <div className="oc-body">
        <div className="oc-inner">
          {order.items.map((item) => (
            <div key={item.id} className="oc-item">
              <div className="oc-box">{item.size}</div>
              <div className="oc-item-info">
                <h4>{item.label} Box</h4>
                <p>
                  {item.occasion || "Gift"} · {item.ribbon} ribbon
                  {item.to ? ` · To ${item.to}` : ""}
                </p>
                {item.message && <p className="oc-msg">"{item.message}"</p>}
              </div>
              <span>${item.total.toFixed(2)}</span>
            </div>
          ))}

          <div className="oc-footer">
            <p>
              <span>Deliver to:</span> {order.customer.name} ·{" "}
              {order.customer.phone} · {order.customer.address}
            </p>
            <button
              className={`oc-delete ${sure ? "sure" : ""}`}
              onClick={() => (sure ? onDelete(order.id) : setSure(true))}
              onBlur={() => setSure(false)}
            >
              {sure ? "Tap again to delete" : "Delete order"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
