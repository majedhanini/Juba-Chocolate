import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  chocolates,
  categories,
  pieceShapes,
  printIdeas,
} from "../data/chocolates";
import { packages } from "../data/packages";
import { boxSizes, BOX_TOLERANCE, boxWeight, pieceWeight } from "../data/boxes";
import Box3D from "../components/box3d/Box3D";
import { pieceSpec } from "../components/box3d/pieceSpec";
import { useFavorites } from "../utils/favorites";
import { Heart, Gift } from "lucide-react";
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


// نسبة المطابقة: النوع 40، النكهات لحد 40، المناسبة 20
function score(item, prefs, occasion) {
  let s = item.type === prefs.type ? 40 : 0;
  const hits = item.flavors.filter((f) => prefs.liked?.includes(f)).length;
  s += prefs.liked?.length ? Math.min(hits * 30, 40) : 25;
  if (item.occasions === "all" || item.occasions.includes(occasion)) s += 20;
  return Math.max(Math.min(s, 100), 10);
}

// "فاجئني": بنعبّي العلبة عشوائياً لحد ما يكمل وزنها، بس الأنسب إله فرصة أكبر
function surpriseBox(results, size) {
  const picks = [];
  let room = size + BOX_TOLERANCE;
  for (let guard = 0; guard < 300; guard++) {
    const fit = results.filter((c) => pieceWeight(c) <= room);
    if (!fit.length || room <= BOX_TOLERANCE) break;
    const total = fit.reduce((s, c) => s + c.match ** 2, 0);
    let r = Math.random() * total;
    const pick = fit.find((c) => (r -= c.match ** 2) <= 0) || fit[0];
    picks.push(pick.id);
    room -= pieceWeight(pick);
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
  // المفضّلة: فلتر خاص بالقلوب اللي حفظها الزبون
  const favs = useFavorites();
  const favCount = results.filter((c) => favs.includes(c.id)).length;
  const inCat = results.filter((c) =>
    cat === "__fav" ? favs.includes(c.id) : !cat || c.category === cat,
  );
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

  // العلبة بتتعبّى بالوزن: كل قطعة إلها وزنها
  const findChoco = (id) => chocolates.find((c) => c.id === id);
  const weightOf = (list) => list.reduce((sum, id) => sum + pieceWeight(findChoco(id)), 0);
  const filled = weightOf(pieces);
  const room = box.size + BOX_TOLERANCE - filled;
  const fits = (c) => pieceWeight(c) <= room;
  // مليانة لما يضل أقل من هامش صغير، أو ما في ولا قطعة بتساع
  const full = box.size - filled <= BOX_TOLERANCE || (pieces.length > 0 && !results.some(fits));
  const left = Math.max(0, box.size - filled);
  const qtyOf = (id) => pieces.filter((x) => x === id).length;
  const add = (id) => {
    const c = findChoco(id);
    if (c && fits(c)) setPieces([...pieces, id]);
  };
  const remove = (id) => {
    const i = pieces.lastIndexOf(id);
    if (i > -1) setPieces(pieces.filter((_, k) => k !== i));
  };
  // "جرّبها بالعلبة" (زي غرفة القياس): القطعة بتطلع فوق العلبة الـ 3D قبل ما تضيفها
  const [trying, setTrying] = useState(null);
  const [placing, setPlacing] = useState(false);
  const panelRef = useRef(null);
  const placeTimer = useRef(0);
  const tryOn = (id) => {
    if (trying === id) return setTrying(null);
    setTrying(id);
    setPlacing(true);
    clearTimeout(placeTimer.current);
    placeTimer.current = setTimeout(() => setPlacing(false), 900);
    // على الموبايل العلبة تحت، فبننزل عليها
    if (window.matchMedia("(max-width: 900px)").matches)
      panelRef.current?.querySelector(".box3d")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  useEffect(() => () => clearTimeout(placeTimer.current), []);
  const tried = trying ? findChoco(trying) : null;
  const picks = pieces.map((id) => pieceSpec(findChoco(id) || {}));
  const [surprised, setSurprised] = useState(0); // لتشغيل الحركة
  const surprise = () => {
    setPieces(surpriseBox(results, box.size));
    setSurprised(surprised + 1);
  };

  // لو صغّر العلبة، بنشيل من آخر القطع لحد ما تساع
  const changeSize = (b) => {
    setBox(b);
    const kept = [...pieces];
    while (kept.length && weightOf(kept) > b.size + BOX_TOLERANCE) kept.pop();
    setPieces(kept);
  };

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
      image: box.image,
      pieces,
      prints: usedPrints,
      total,
    });
    navigate("/customize");
  };

  // ميلان 3D خفيف للعلبة حسب مكان الماوس
  const tilt = (e) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 18}deg`);
    e.currentTarget.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 12}deg`);
  };
  const untilt = (e) => {
    e.currentTarget.style.removeProperty("--ry");
    e.currentTarget.style.removeProperty("--rx");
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
            aria-pressed={box.size === b.size}
            onPointerMove={tilt}
            onPointerLeave={untilt}
          >
            <span className="size-stage">
              <img className="size-img" src={b.render} alt="" loading="lazy" />
            </span>
            <span className="size-num">{boxWeight(b.size, t)}</span>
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
              {(cats.length > 1 || favCount > 0) && (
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
                  {(favCount > 0 || cat === "__fav") && (
                    <button
                      type="button"
                      className={`fav-chip ${cat === "__fav" ? "on" : ""}`}
                      aria-pressed={cat === "__fav"}
                      onClick={() => pickCat(cat === "__fav" ? "" : "__fav")}
                    >
                      <Heart size={13} strokeWidth={2} fill="currentColor" aria-hidden="true" />
                      {t("recs.fav")} <span className="fav-n">{favCount}</span>
                    </button>
                  )}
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
                    full={!fits(c)}
                    onAdd={() => add(c.id)}
                    onRemove={() => remove(c.id)}
                    occasion={occasion}
                    ideas={ideas}
                    printText={prints[c.id] || ""}
                    onPrintText={(x) => setPrints({ ...prints, [c.id]: x })}
                    onTry={() => tryOn(c.id)}
                    trying={trying === c.id}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <aside className="box-preview" ref={panelRef}>
          <h3>{t("recs.yourBox", { x: boxWeight(box.size, t) })}</h3>
          <p className="box-count">
            {t("recs.filled", { n: boxWeight(filled, t), total: boxWeight(box.size, t) })}
          </p>

          {/* العلبة 3D (بتلف وبتتعبّى) + مؤشر الوزن */}
          <Box3D
            size={box.size}
            fill={filled / box.size}
            picks={picks}
            preview={tried && !placing ? pieceSpec(tried) : null}
            fallback={box.render}
            label={t("recs.yourBox", { x: boxWeight(box.size, t) })}
          >
            {placing && (
              <div className="box3d-placing" role="status">
                <span className="spin" aria-hidden="true"></span>
                <strong>{t("recs.placing")}</strong>
                <small>{tried && tv(tried.name)}</small>
              </div>
            )}
          </Box3D>
          {tried ? (
            <div className="try-card" key={tried.id}>
              <span className="try-img" style={{ backgroundImage: `url(${tried.imageFront || tried.image})` }}></span>
              <span className="try-text">
                <small>{t("recs.trying")}</small>
                <strong>{tv(tried.name)}</strong>
                <em>{t("recs.grams", { n: pieceWeight(tried) })} · ${tried.price.toFixed(2)}</em>
              </span>
              <button
                type="button"
                className="try-add"
                disabled={!fits(tried)}
                onClick={() => {
                  add(tried.id);
                  setTrying(null);
                }}
              >
                {fits(tried) ? t("recs.tryAdd") : t("recs.tryFull")}
              </button>
              <button type="button" className="try-x" onClick={() => setTrying(null)} aria-label={t("recs.tryClose")}>
                <PiXLight />
              </button>
            </div>
          ) : (
            <p className="box3d-hint">
              {t("recs.dragHint")} · <Gift size={12} strokeWidth={1.8} aria-hidden="true" /> {t("recs.tryHint")}
            </p>
          )}

          {/* اختياراتك: صور صغيرة للقطع اللي بالعلبة، بتضغط عليها بتشوفها فوق العلبة */}
          {pieces.length > 0 && (
            <div className="your-picks">
              <span className="your-picks-title">{t("recs.picks")}</span>
              <div className="your-picks-row">
                {[...new Set(pieces)].map((id) => {
                  const c = findChoco(id);
                  if (!c) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      className={trying === id ? "on" : ""}
                      style={{ backgroundImage: `url(${c.imageFront || c.image})` }}
                      onClick={() => tryOn(id)}
                      aria-label={t("recs.tryIt", { x: tv(c.name) })}
                    >
                      <i>×{qtyOf(id)}</i>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <div
            className={`box-meter ${full ? "full" : ""}`}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={box.size}
            aria-valuenow={Math.min(filled, box.size)}
            aria-label={t("recs.filled", { n: boxWeight(filled, t), total: boxWeight(box.size, t) })}
          >
            <i style={{ width: `${Math.min(100, (filled / box.size) * 100)}%` }}></i>
          </div>

          {/* القطع اللي بالعلبة (متجمّعة) */}
          <ul key={surprised} className={`box-list ${surprised ? "surprised" : ""}`}>
            {pieces.length === 0 && <li className="box-list-empty">{t("recs.boxEmpty")}</li>}
            {[...new Set(pieces)].map((id, i) => {
              const c = findChoco(id);
              if (!c) return null;
              return (
                <li key={id} style={{ "--i": i }}>
                  <span className={`dot ${c.type.toLowerCase()}`}></span>
                  <span className="name">{tv(c.name)}</span>
                  <span className="qty">×{qtyOf(id)}</span>
                  <button
                    type="button"
                    onClick={() => remove(id)}
                    aria-label={t("recs.removePiece", { x: tv(c.name) })}
                  >
                    <PiXLight />
                  </button>
                </li>
              );
            })}
          </ul>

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
              : t("recs.addMore", { n: boxWeight(left, t) })}{" "}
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
