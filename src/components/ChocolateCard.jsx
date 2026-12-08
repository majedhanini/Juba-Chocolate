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
      tabIndex={item.imageFront ? 0 : undefined}
      style={{ "--delay": `${index * 0.08}s` }}
    >
      <div
        className="choco-img"
        style={{
          backgroundImage: `url(${item.image}), var(--img-bg)`,
        }}
      >
        {/* الوجه الأمامي (سادة) بيبين لما تمرق على الكرت */}
        {item.imageFront && (
          <span
            className="choco-img-front"
            style={{ backgroundImage: `url(${item.imageFront})` }}
            aria-hidden="true"
          ></span>
        )}
        {item.imageFront && (
          <span className="choco-side">
            <span className="side-back">{t("recs.sideBack")}</span>
            <span className="side-front">{t("recs.sideFront")}</span>
          </span>
        )}
        <span className="match">{t("recs.match", { n: match })}</span>
        {qty > 0 && <span className="qty-badge">×{qty}</span>}
      </div>

      <div className="choco-info">
        <span className="choco-type">
          {t("recs.chocolate", { x: tv(item.type) })}
        </span>
        <h3>{tv(item.name)}</h3>
        <div className="tags">
          {item.weight && (
            <span className="tag-weight">
              {t("recs.grams", { n: item.weight })}
            </span>
          )}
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
