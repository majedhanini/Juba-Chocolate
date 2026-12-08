import { useState } from "react";
import { RefreshCw } from "lucide-react";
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
  const [back, setBack] = useState(false);
  const flip = () => setBack((b) => !b);
  return (
    <div
      className={`choco-card ${qty ? "on" : ""}`}
      style={{ "--delay": `${index * 0.08}s` }}
    >
      <div className="choco-img">
        {item.imageFront ? (
          /* الوجه الأمامي (سادة) أول، وزر "اقلب" بيوري الخلف مع المكسرات */
          <div
            className={`choco-flip ${back ? "is-back" : ""}`}
            onClick={flip}
            aria-hidden="true"
          >
            <span
              className="face face-front"
              style={{ backgroundImage: `url(${item.imageFront})` }}
            ></span>
            <span
              className="face face-back"
              style={{ backgroundImage: `url(${item.image})` }}
            ></span>
          </div>
        ) : (
          <span
            className="face"
            style={{ backgroundImage: `url(${item.image})` }}
          ></span>
        )}
        {item.imageFront && (
          <button
            type="button"
            className="choco-side"
            onClick={flip}
            aria-pressed={back}
            aria-label={`${t("recs.flip")}: ${
              back ? t("recs.sideBack") : t("recs.sideFront")
            }`}
          >
            <RefreshCw size={13} strokeWidth={1.8} aria-hidden="true" />
            <span>{back ? t("recs.sideBack") : t("recs.sideFront")}</span>
            <span className="flip-word">· {t("recs.flip")}</span>
          </button>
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
          {item.category === "Dates" && (
            <span className="tag-weight">{tv("Dates")}</span>
          )}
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
