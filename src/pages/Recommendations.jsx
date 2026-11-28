import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { chocolates } from "../data/chocolates";
import ChocolateCard from "../components/ChocolateCard";
import { KEYS, getStep, setStep } from "../utils/storage";
import "./Recommendations.css";

const boxSizes = [
  { size: 6, label: "Petite", base: 5 },
  { size: 9, label: "Classic", base: 7 },
  { size: 12, label: "Grand", base: 9 },
];

// نسبة المطابقة: النوع 40، النكهات لحد 40، المناسبة 20
function score(item, prefs, occasion) {
  let s = item.type === prefs.type ? 40 : 0;
  const hits = item.flavors.filter((f) => prefs.liked?.includes(f)).length;
  s += prefs.liked?.length ? Math.min(hits * 30, 40) : 25;
  if (item.occasions.includes(occasion)) s += 20;
  return Math.max(Math.min(s, 100), 10);
}

export default function Recommendations() {
  const navigate = useNavigate();
  const prefs = getStep(KEYS.preferences, {});
  const occasion = getStep(KEYS.occasion, "");

  // مؤقتاً: بنشيل بس اللي فيها مكونات ممنوعة، والباقي مرتب حسب المطابقة
  const results = chocolates
    .filter((c) => !c.allergens.some((a) => prefs.avoid?.includes(a)))
    .map((c) => ({ ...c, match: score(c, prefs, occasion) }))
    .sort((a, b) => b.match - a.match);

  // لو رجع من صفحة التغليف، بنرجّعله البوكس اللي عمله
  // (وبنشيل أي قطعة صارت ممنوعة لو غيّر الحساسية)
  const saved = getStep(KEYS.box);
  const [box, setBox] = useState(
    boxSizes.find((b) => b.size === saved?.size) || boxSizes[1],
  );
  const [pieces, setPieces] = useState(() =>
    (saved?.pieces || []).filter((id) => results.some((c) => c.id === id)),
  );

  const full = pieces.length >= box.size;
  const qtyOf = (id) => pieces.filter((x) => x === id).length;
  const add = (id) => !full && setPieces([...pieces, id]);
  const remove = (id) => {
    const i = pieces.lastIndexOf(id);
    if (i > -1) setPieces(pieces.filter((_, k) => k !== i));
  };
  const changeSize = (b) => {
    setBox(b);
    setPieces(pieces.slice(0, b.size));
  };

  const findChoco = (id) => chocolates.find((c) => c.id === id);
  const total =
    box.base + pieces.reduce((sum, id) => sum + (findChoco(id)?.price || 0), 0);

  const goNext = () => {
    setStep(KEYS.box, { size: box.size, label: box.label, pieces, total });
    navigate("/customize");
  };

  return (
    <section className="recs">
      <header className="recs-head">
        <span className="recs-step">Step 03</span>
        <h1>
          Build Their <em>Perfect Box</em>
        </h1>
        <p>Choose a size, then fill it with the chocolates that match them.</p>
      </header>

      <div className="size-row">
        {boxSizes.map((b) => (
          <button
            key={b.size}
            className={`size-card ${box.size === b.size ? "on" : ""}`}
            onClick={() => changeSize(b)}
          >
            <span className="size-num">{b.size}</span>
            <span className="size-label">{b.label}</span>
            <span className="size-price">from ${b.base}</span>
          </button>
        ))}
      </div>

      <div className="recs-layout">
        <div>
          {results.length === 0 ? (
            <div className="recs-empty">
              <p>No matches yet. Try choosing different preferences.</p>
              <button onClick={() => navigate("/preferences")}>
                ← Change Preferences
              </button>
            </div>
          ) : (
            <div className="recs-grid">
              {results.map((c, i) => (
                <ChocolateCard
                  key={c.id}
                  item={c}
                  match={c.match}
                  index={i}
                  qty={qtyOf(c.id)}
                  full={full}
                  onAdd={() => add(c.id)}
                  onRemove={() => remove(c.id)}
                />
              ))}
            </div>
          )}
        </div>

        <aside className="box-preview">
          <h3>Your {box.label} Box</h3>
          <p className="box-count">
            {pieces.length} / {box.size} pieces
          </p>

          <div className={`box-grid size-${box.size}`}>
            {Array.from({ length: box.size }).map((_, i) => {
              const c = pieces[i] && findChoco(pieces[i]);
              return (
                <button
                  key={i}
                  type="button"
                  className={`slot ${c ? "filled " + c.type.toLowerCase() : ""}`}
                  title={c ? `${c.name} (click to remove)` : "Empty"}
                  aria-label={c ? `Remove ${c.name}` : "Empty slot"}
                  disabled={!c}
                  onClick={() => remove(c.id)}
                ></button>
              );
            })}
          </div>

          <div className="box-total">
            <span>Total</span>
            <strong>${total.toFixed(2)}</strong>
          </div>

          <button className="box-btn" disabled={!full} onClick={goNext}>
            {full ? "Continue" : `Add ${box.size - pieces.length} more`}{" "}
            <span>→</span>
          </button>
        </aside>
      </div>
    </section>
  );
}
