import { useState } from "react";
import { RefreshCw, Move3d, Heart, Gift } from "lucide-react";
import { toggleFavorite, useFavorites } from "../utils/favorites";
import ProductViewer from "./ProductViewer";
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
  occasion,
  printText = "",
  onPrintText,
  ideas = [],
  onTry,
  trying = false,
}) {
  const { t, tv } = useSettings();
  const favs = useFavorites();
  const fav = favs.includes(item.id);
  const [burst, setBurst] = useState(0); // لتشغيل حركة القلوب
  const love = () => {
    if (toggleFavorite(item.id)) setBurst((b) => b + 1);
  };
  const [back, setBack] = useState(false);
  const flip = () => setBack((b) => !b);
  // الحلوى المطبوعة: بنبدأ بتصميم التخرج لو المناسبة تخرّج، وغير هيك بتصميم عام
  const designs = item.designs || [];
  const [design, setDesign] = useState(() => {
    const grad = occasion === "Graduation";
    const i = designs.findIndex((d) => (d.occasion === "Graduation") === grad);
    return Math.max(i, 0);
  });
  const mainImage = designs[design]?.image || item.image;
  // عارض الصور: كل وجوه المنتج (أمامي/خلفي أو التصاميم)
  const [viewing, setViewing] = useState(false);
  const views = item.imageFront
    ? [item.imageFront, item.image]
    : designs.length
      ? designs.map((d) => d.image)
      : [item.image];
  const startView = item.imageFront ? (back ? 1 : 0) : design;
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
            style={{ backgroundImage: `url(${mainImage})` }}
          ></span>
        )}
        {designs.length > 1 && (
          <span className="choco-designs">
            {designs.map((d, i) => (
              <button
                key={d.image}
                type="button"
                className={i === design ? "on" : ""}
                style={{ backgroundImage: `url(${d.image})` }}
                aria-label={t("recs.design", { n: i + 1 })}
                aria-pressed={i === design}
                onClick={() => setDesign(i)}
              ></button>
            ))}
          </span>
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
        <button
          type="button"
          className="choco-zoom"
          onClick={() => setViewing(true)}
          aria-label={t("viewer.open", { x: tv(item.name) })}
        >
          <Move3d size={17} strokeWidth={1.7} aria-hidden="true" />
        </button>
        <span className="match">{t("recs.match", { n: match })}</span>
        {qty > 0 && <span className="qty-badge">×{qty}</span>}
        {/* قلب للمفضّلة + "جرّبها بالعلبة" (زي غرفة القياس) */}
        <span className="choco-tools">
          <button
            type="button"
            className={`choco-fav ${fav ? "on" : ""}`}
            onClick={love}
            aria-pressed={fav}
            aria-label={t(fav ? "recs.favRemove" : "recs.favAdd", { x: tv(item.name) })}
          >
            <Heart size={17} strokeWidth={1.8} fill={fav ? "currentColor" : "none"} aria-hidden="true" />
            {burst > 0 && (
              <span key={burst} className="fav-burst" aria-hidden="true">
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <i key={i} style={{ "--a": `${i * 60}deg` }}></i>
                ))}
              </span>
            )}
          </button>
          {onTry && (
            <button
              type="button"
              className={`choco-try ${trying ? "on" : ""}`}
              onClick={onTry}
              aria-pressed={trying}
              aria-label={t("recs.tryIt", { x: tv(item.name) })}
              title={t("recs.tryIt", { x: tv(item.name) })}
            >
              <Gift size={16} strokeWidth={1.8} aria-hidden="true" />
            </button>
          )}
        </span>
      </div>

      <div className="choco-info">
        <span className="choco-type">
          {t("recs.chocolate", { x: tv(item.type) })}
        </span>
        <h3>{tv(item.name)}</h3>
        <div className="tags">
          {item.shape && <span>{tv(item.shape)}</span>}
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
        {item.printable && (
          <div className="print-box">
            <label htmlFor={`print-${item.id}`}>{t("recs.printLabel")}</label>
            <input
              id={`print-${item.id}`}
              type="text"
              maxLength={40}
              value={printText}
              placeholder={t("recs.printPh")}
              onChange={(e) => onPrintText?.(e.target.value)}
            />
            <span className="print-hint">{t("recs.printHint")}</span>
            <div className="print-ideas">
              {ideas.map((x) => (
                <button
                  key={x}
                  type="button"
                  className={printText === x ? "on" : ""}
                  onClick={() => onPrintText?.(x)}
                >
                  <bdi>{x}</bdi>
                </button>
              ))}
            </div>
          </div>
        )}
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
      {viewing && (
        <ProductViewer
          title={tv(item.name)}
          views={views}
          start={startView}
          spin={item.spin}
          onClose={() => setViewing(false)}
        />
      )}
    </div>
  );
}
