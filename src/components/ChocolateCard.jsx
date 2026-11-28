import { useSettings } from "../settings/context";
import "./ChocolateCard.css";

export default function ChocolateCard({
  item,
  match,
  qty,
  onAdd,
  onRemove,
  full,
  index = 0,
}) {
  const { t, tv } = useSettings();
  return (
    <div
      className={`choco-card ${qty ? "on" : ""}`}
      style={{ "--delay": `${index * 0.08}s` }}
    >
      <div
        className="choco-img"
        style={{
          backgroundImage: `url(${item.image}), var(--img-bg)`,
        }}
      >
        <span className="match">{t("recs.match", { n: match })}</span>
        {qty > 0 && <span className="qty-badge">×{qty}</span>}
      </div>

      <div className="choco-info">
        <span className="choco-type">
          {t("recs.chocolate", { x: tv(item.type) })}
        </span>
        <h3>{tv(item.name)}</h3>
        <div className="tags">
          {item.flavors.map((f) => (
            <span key={f}>{tv(f)}</span>
          ))}
        </div>
        <div className="choco-bottom">
          <strong className="price">${item.price.toFixed(2)}</strong>
          <div className="stepper">
            <button
              onClick={onRemove}
              disabled={!qty}
              aria-label={t("recs.removeOne", { x: tv(item.name) })}
            >
              −
            </button>
            <span>{qty}</span>
            <button
              onClick={onAdd}
              disabled={full}
              aria-label={t("recs.addOne", { x: tv(item.name) })}
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
