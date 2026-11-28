import { useState } from "react";
import { useNavigate } from "react-router-dom";
import OrderCard from "../components/OrderCard";
import "./MyOrders.css";

export default function MyOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState(
    JSON.parse(localStorage.getItem("juba-orders") || "[]"),
  );

  const deleteOrder = (id) => {
    const next = orders.filter((o) => o.id !== id);
    setOrders(next);
    localStorage.setItem("juba-orders", JSON.stringify(next));
  };

  return (
    <section className="orders">
      <header className="orders-head">
        <span className="orders-tag">Your History</span>
        <h1>
          My <em>Orders</em>
        </h1>
        {orders.length > 0 && (
          <p>
            {orders.length} sweet {orders.length > 1 ? "gifts" : "gift"} so far
          </p>
        )}
      </header>

      {orders.length === 0 ? (
        <div className="orders-empty">
          <span>🍫</span>
          <h2>No orders yet</h2>
          <p>Your first sweet gift is just a few steps away.</p>
          <button onClick={() => navigate("/occasion")}>Create a Gift →</button>
        </div>
      ) : (
        orders.map((o, i) => (
          <OrderCard key={o.id} order={o} index={i} onDelete={deleteOrder} />
        ))
      )}
    </section>
  );
}
