import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import OrderCard from "../components/OrderCard";
import { getOrders, saveOrders } from "../utils/storage";
import { useSettings } from "../settings/context";
import Arrow from "../components/Arrow";
import "./MyOrders.css";

export default function MyOrders() {
  const navigate = useNavigate();
  const { t } = useSettings();
  const [orders, setOrders] = useState(getOrders);
  // الوقت الحالي، بيتحدث كل 20 ثانية عشان التتبع يتقدم لحاله
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 20000);
    return () => clearInterval(timer);
  }, []);

  const deleteOrder = (id) => {
    const next = orders.filter((o) => o.id !== id);
    setOrders(next);
    saveOrders(next);
  };

  return (
    <section className="orders">
      <header className="orders-head">
        <span className="orders-tag">{t("orders.tag")}</span>
        <h1>
          {t("orders.title1")}
          <em>{t("orders.title2")}</em>
        </h1>
        {orders.length > 0 && (
          <p>
            {orders.length > 1
              ? t("orders.count", { n: orders.length })
              : t("orders.countOne")}
          </p>
        )}
      </header>

      {orders.length === 0 ? (
        <div className="orders-empty">
          <span>🍫</span>
          <h2>{t("orders.emptyTitle")}</h2>
          <p>{t("orders.emptyText")}</p>
          <button onClick={() => navigate("/occasion")}>
            {t("orders.emptyBtn")} <Arrow />
          </button>
        </div>
      ) : (
        orders.map((o, i) => (
          <OrderCard
            key={o.id}
            order={o}
            index={i}
            onDelete={deleteOrder}
            now={now}
          />
        ))
      )}
      {orders.length > 0 && <p className="track-note">{t("track.note")}</p>}
    </section>
  );
}
