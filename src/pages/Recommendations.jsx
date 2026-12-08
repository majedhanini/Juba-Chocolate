import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  chocolates,
  categories,
  pieceShapes,
  printIdeas,
} from "../data/chocolates";
import { packages } from "../data/packages";
import ChocolateCard from "../components/ChocolateCard";
import ProductViewer from "../components/ProductViewer";
import { Move3d } from "lucide-react";
import { KEYS, getStep, setStep } from "../utils/storage";
import {
  PiSparkleLight,
  PiMagnifyingGlassLight,
  PiXLight,
} from "react-icons/pi";
import { useSettings } from "../settings/context";
import Arrow from "../components/Arrow";
import "./Recommendations.css";

const newId = () => Date.now();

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
  if (item.occasions === "all" || item.occasions.includes(occasion)) s += 20;
  return Math.max(Math.min(s, 100), 10);
}

// "فاجئني": بنعبّي العلبة عشوائياً، بس الأنسب إله فرصة أكبر
function surpriseBox(results, size) {
  const picks = [];
  const total = results.reduce((s, c) => s + c.match ** 2, 0);
  for (let i = 0; i < size; i++) {
    let r = Math.random() * total;
    const pick = results.find((c) => (r -= c.match ** 2) <= 0) || results[0];
    picks.push(pick.id);
  }
  return picks;
}

export default function Recommendations() {
  const navigate = useNavigate();
  const { t, tv } = useSettings();
  const prefs = getStep(KEYS.preferences, {});
  const occasion = getStep(KEYS.occasion, "");

  // بنعرض بس النوع اللي اختاره (داكنة / بالحليب / بيضاء)
  // وبنشيل اللي فيها مكونات ممنوعة، والباقي مرتب حسب المطابقة
  const results = chocolates
    // الحلوى المطبوعة وبعض القطع (anyType) بتطلع مع كل الأنواع
    .filter(
      (c) =>
        !prefs.type ||
        c.type === prefs.type ||
        c.category === "Printed" ||
        c.anyType,
    )
    // أصناف خاصة بمناسبة معينة (تخرّج، مواليد) بتطلع بس فيها
    .filter((c) => c.occasions === "all" || c.occasions.includes(occasion))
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

  // الحلوى المطبوعة: الكلمة أو الجملة لكل شكل { id: "نص" }
  const [prints, setPrints] = useState(saved?.prints || {});
  const ideas = printIdeas[occasion] || printIdeas.default;

  // البحث: بالاسم (عربي وإنجليزي)، النوع، النكهة
  const [query, setQuery] = useState("");
  const norm = (x) =>
    String(x).toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").trim();
  const q = norm(query);
  const hit = (words) => !q || words.some((x) => norm(x).includes(q));
  // التصنيف: الكل / ألواح / تمر (بنعرض بس التصنيفات الموجودة بالنتائج)
  const cats = categories.filter((k) => results.some((c) => c.category === k));
  // لو جاي من العجلة أو الاختبار، بنفتح على القسم اللي طلعله
  const [cat, setCat] = useState(() =>
    cats.includes(prefs.focus) ? prefs.focus : "",
  );
  // القطع الملفوفة: بنجمعها حسب الشكل، وبنقدر نفلتر على شكل واحد
  const [shape, setShape] = useState("");
  const pickCat = (k) => {
    setCat(k);
    setShape("");
  };
  const inCat = results.filter((c) => !cat || c.category === cat);
  const shapes =
    cat === "Pieces"
      ? pieceShapes.filter((s) => inCat.some((c) => c.shape === s))
      : [];
  const shapeRank = (c) =>
    c.category === "Pieces" ? pieceShapes.indexOf(c.shape) : -1;
  const shown = inCat
    .filter((c) => !shape || c.shape === shape)
    .filter((c) =>
      hit([
        c.name,
        tv(c.name),
        c.type,
        tv(c.type),
        c.category,
        tv(c.category),
        ...(c.shape ? [c.shape, tv(c.shape)] : []),
        ...(c.category === "Printed" ? ["مطبوع", "print"] : []),
        ...c.flavors,
        ...c.flavors.map(tv),
      ]),
    )
    .sort((a, b) => (cat === "Pieces" ? shapeRank(a) - shapeRank(b) : 0));

  // بكجات التمر الجاهزة: مشكّلة فبتطلع مع أي نوع،
  // بس بتختفي لو فيها مكوّن ممنوع أو ما طابقت البحث
  // وبتطلع بس مع "الكل" أو "تمر"، مش مع الألواح أو المطبوعة
  const packs = (!cat || cat === "Dates" ? packages : [])
    .filter((p) => !p.allergens.some((a) => prefs.avoid?.includes(a)))
    .filter((p) =>
      hit([p.name, tv(p.name), "Dates", tv("Dates"), "package", "بكج", "هدية"]),
    );
  const [added, setAdded] = useState([]);
  const [viewPack, setViewPack] = useState(null);
  const addPack = (p) => {
    const cart = getStep(KEYS.cart, []);
    cart.push({
      id: newId(),
      kind: "package",
      label: p.name,
      weight: p.weight,
      image: p.image,
      occasion,
      total: p.price,
    });
    setStep(KEYS.cart, cart);
    setAdded([...added, p.id]);
  };

  const full = pieces.length >= box.size;
  const qtyOf = (id) => pieces.filter((x) => x === id).length;
  const add = (id) => !full && setPieces([...pieces, id]);
  const remove = (id) => {
    const i = pieces.lastIndexOf(id);
    if (i > -1) setPieces(pieces.filter((_, k) => k !== i));
  };
  const [surprised, setSurprised] = useState(0); // لتشغيل الحركة
  const surprise = () => {
    setPieces(surpriseBox(results, box.size));
    setSurprised(surprised + 1);
  };

  const changeSize = (b) => {
    setBox(b);
    setPieces(pieces.slice(0, b.size));
  };

  const findChoco = (id) => chocolates.find((c) => c.id === id);
  const total =
    box.base + pieces.reduce((sum, id) => sum + (findChoco(id)?.price || 0), 0);

  const goNext = () => {
    // بنحفظ بس جمل الأشكال اللي فعلاً بالعلبة
    const usedPrints = Object.fromEntries(
      Object.entries(prints).filter(
        ([id, x]) => x.trim() && pieces.includes(Number(id)),
      ),
    );
    setStep(KEYS.box, {
      size: box.size,
      label: box.label,
      pieces,
      prints: usedPrints,
      total,
    });
    navigate("/customize");
  };

  return (
    <section className="recs">
      <header className="recs-head">
        <span className="recs-step">{t("recs.step")}</span>
        <h1>
          {t("recs.title1")}
          <em>{t("recs.title2")}</em>
        </h1>
        <p>{t("recs.text")}</p>
      </header>

      <div className="size-row">
        {boxSizes.map((b) => (
          <button
            key={b.size}
            className={`size-card ${box.size === b.size ? "on" : ""}`}
            onClick={() => changeSize(b)}
          >
            <span className="size-num">{b.size}</span>
            <span className="size-label">{tv(b.label)}</span>
            <span className="size-price">{t("recs.from", { x: b.base })}</span>
          </button>
        ))}
      </div>

      <div className="recs-layout">
        <div>
          {results.length === 0 ? (
            <div className="recs-empty">
              <p>{t("recs.empty")}</p>
              <button onClick={() => navigate("/preferences")}>
                <Arrow back /> {t("recs.changePrefs")}
              </button>
            </div>
          ) : (
            <>
              {cats.length > 1 && (
                <div
                  className="recs-cats"
                  role="group"
                  aria-label={t("recs.category")}
                >
                  {["", ...cats].map((k) => (
                    <button
                      key={k || "all"}
                      type="button"
                      className={cat === k ? "on" : ""}
                      aria-pressed={cat === k}
                      onClick={() => pickCat(k)}
                    >
                      {k ? tv(k) : t("recs.all")}
                    </button>
                  ))}
                </div>
              )}
              {shapes.length > 1 && (
                <div
                  className="recs-cats recs-shapes"
                  role="group"
                  aria-label={t("recs.shape")}
                >
                  {["", ...shapes].map((k) => (
                    <button
                      key={k || "all"}
                      type="button"
                      className={shape === k ? "on" : ""}
                      aria-pressed={shape === k}
                      onClick={() => setShape(k)}
                    >
                      {k ? tv(k) : t("recs.allShapes")}
                    </button>
                  ))}
                </div>
              )}
              <div className="recs-search">
                <PiMagnifyingGlassLight aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t("recs.search")}
                  aria-label={t("recs.search")}
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label={t("recs.clearSearch")}
                  >
                    <PiXLight />
                  </button>
                )}
              </div>
              {shown.length === 0 && (
                <p className="recs-noresults">
                  {t("recs.noResults", { q: query })}
                </p>
              )}
              <div className="recs-grid">
                {shown.map((c, i) => (
                  <ChocolateCard
                    key={c.id}
                    item={c}
                    match={c.match}
                    index={i}
                    qty={qtyOf(c.id)}
                    full={full}
                    onAdd={() => add(c.id)}
                    onRemove={() => remove(c.id)}
                    occasion={occasion}
                    ideas={ideas}
                    printText={prints[c.id] || ""}
                    onPrintText={(x) => setPrints({ ...prints, [c.id]: x })}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <aside className="box-preview">
          <h3>{t("recs.yourBox", { x: tv(box.label) })}</h3>
          <p className="box-count">
            {t("recs.pieces", { n: pieces.length, total: box.size })}
          </p>

          <div
            key={surprised}
            className={`box-grid size-${box.size} ${surprised ? "surprised" : ""}`}
          >
            {Array.from({ length: box.size }).map((_, i) => {
              const c = pieces[i] && findChoco(pieces[i]);
              return (
                <button
                  key={i}
                  type="button"
                  className={`slot ${c ? "filled " + c.type.toLowerCase() : ""}`}
                  title={c ? tv(c.name) : t("recs.emptySlot")}
                  aria-label={
                    c
                      ? t("recs.removePiece", { x: tv(c.name) })
                      : t("recs.emptySlot")
                  }
                  disabled={!c}
                  onClick={() => remove(c.id)}
                ></button>
              );
            })}
          </div>

          <div className="box-total">
            <span>{t("recs.total")}</span>
            <strong>${total.toFixed(2)}</strong>
          </div>

          {results.length > 0 && (
            <button className="surprise-btn" onClick={surprise}>
              <PiSparkleLight /> {t("recs.surprise")}
            </button>
          )}

          <button className="box-btn" disabled={!full} onClick={goNext}>
            {full
              ? t("recs.continue")
              : t("recs.addMore", { n: box.size - pieces.length })}{" "}
            <Arrow />
          </button>
        </aside>
      </div>

      {packs.length > 0 && (
        <section className="packs" aria-labelledby="packs-title">
          <header className="packs-head">
            <span className="recs-step">{t("recs.packsTag")}</span>
            <h2 id="packs-title">{t("recs.packsTitle")}</h2>
            <p>{t("recs.packsText")}</p>
          </header>
          <div className="packs-grid">
            {packs.map((p, i) => {
              const isAdded = added.includes(p.id);
              return (
                <article
                  key={p.id}
                  className="pack-card"
                  style={{ "--delay": `${i * 0.08}s` }}
                >
                  <div
                    className="pack-img"
                    style={{ backgroundImage: `url(${p.image})` }}
                    role="img"
                    aria-label={tv(p.name)}
                  >
                    <button
                      type="button"
                      className="choco-zoom"
                      onClick={() => setViewPack(p)}
                      aria-label={t("viewer.open", { x: tv(p.name) })}
                    >
                      <Move3d size={17} strokeWidth={1.7} aria-hidden="true" />
                    </button>
                    <span className="pack-weight">
                      {t("recs.grams", { n: p.weight })}
                    </span>
                  </div>
                  <div className="pack-info">
                    <h3>{tv(p.name)}</h3>
                    <div className="pack-bottom">
                      <strong className="price">${p.price.toFixed(2)}</strong>
                      <button
                        type="button"
                        className={`pack-btn ${isAdded ? "added" : ""}`}
                        onClick={() =>
                          isAdded ? navigate("/cart") : addPack(p)
                        }
                        aria-label={
                          isAdded
                            ? t("recs.inCart")
                            : t("recs.addPack", { x: tv(p.name) })
                        }
                      >
                        {isAdded ? t("recs.inCart") : t("recs.addToCart")}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
      {viewPack && (
        <ProductViewer
          title={tv(viewPack.name)}
          views={[viewPack.image]}
          spin={viewPack.spin}
          onClose={() => setViewPack(null)}
        />
      )}
    </section>
  );
}
