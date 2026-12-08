import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { quiz } from "../data/quiz";
import { chocolates, flavors } from "../data/chocolates";
import { KEYS, setStep } from "../utils/storage";
import { useSettings } from "../settings/context";
import Arrow from "./Arrow";
import "./ChocolateQuiz.css";

// منتجات بتطلع لكل الناس (مش خاصة بمناسبة معينة)
const general = chocolates.filter((c) => c.occasions === "all");

// النتيجة: النوع من أول سؤال، والنكهات والأقسام من باقي الأجوبة،
// وبعدين بنرتب منتجاتنا حسب قربها من الأجوبة
function getResult(picks) {
  const type = picks.find((a) => a.type)?.type || "Milk";
  const liked = [...new Set(picks.flatMap((a) => a.flavors || []))];
  const cats = picks.flatMap((a) => a.cats || []);
  const cookie = picks.some((a) => a.cookie);
  const plain = picks.some((a) => a.plain);

  const score = (c) => {
    let s = cats.filter((k) => k === c.category).length * 3;
    s += c.flavors.filter((f) => liked.includes(f)).length * 2;
    if (c.type === type) s += 2;
    else if (c.anyType || c.category === "Printed") s += 1;
    if (cookie && c.allergens.includes("Gluten")) s += 3;
    if (plain && !c.flavors.length && !c.allergens.includes("Gluten")) s += 2;
    return s;
  };
  const ranked = general
    .map((c) => ({ c, s: score(c) }))
    .sort((a, b) => b.s - a.s || a.c.id - b.c.id)
    .map((x) => x.c);
  // 3 اقتراحات: الأقرب أولاً، وبعدين بنتأكد إنه كل جواب إله صنف بيمثّله
  // (النكهة، البسكويت، القسم...) وبصور مختلفة (الملاعق بتتشارك صورة)
  const wants = [
    ...(liked.length ? [(c) => c.flavors.some((f) => liked.includes(f))] : []),
    ...(cookie ? [(c) => c.allergens.includes("Gluten")] : []),
    ...[...new Set(cats)].map((k) => (c) => c.category === k),
  ];
  const suggestions = [ranked[0]];
  const add = (c) => {
    if (
      c &&
      suggestions.length < 3 &&
      !suggestions.some((x) => x.image === c.image)
    )
      suggestions.push(c);
  };
  wants.forEach((ok) => {
    if (!suggestions.some(ok))
      add(ranked.find((c) => ok(c) && !suggestions.includes(c)));
  });
  ranked.forEach(add);

  // القسم اللي اختاره أكثر شي، عشان نفتحله عليه بصفحة الاقتراحات
  const focus = cats.length
    ? cats.reduce((best, k) =>
        cats.filter((x) => x === k).length >
        cats.filter((x) => x === best).length
          ? k
          : best,
      )
    : "";
  return { type, liked, suggestions, focus };
}

export default function ChocolateQuiz() {
  const navigate = useNavigate();
  const { t, tv } = useSettings();
  const [picks, setPicks] = useState([]);

  const step = picks.length;
  const finished = step === quiz.length;
  const result = finished ? getResult(picks) : null;

  const answer = (a) => setPicks([...picks, a]);

  const build = () => {
    setStep(KEYS.prefill, {
      type: result.type,
      liked: result.liked.filter((f) => flavors.includes(f)),
      focus: result.focus,
    });
    navigate("/occasion");
  };

  if (finished) {
    return (
      <div className={`quiz-result ${result.type.toLowerCase()}`}>
        <span className="qr-swatch"></span>
        <span className="qr-tag">{t("quiz.resultTag")}</span>
        <h3>{t(`quiz.result.${result.type}`)}</h3>
        <p>{t(`quiz.resultText.${result.type}`)}</p>
        {result.liked.length > 0 && (
          <div className="qr-flavors">
            <span>{t("quiz.flavorsForYou")}</span>
            <div>
              {result.liked.map((f) => (
                <em key={f}>{tv(f)}</em>
              ))}
            </div>
          </div>
        )}
        <div className="qr-picks">
          <span>{t("quiz.picksForYou")}</span>
          <div>
            {result.suggestions.map((c) => (
              <figure key={c.id}>
                <img src={c.imageFront || c.image} alt="" loading="lazy" />
                <figcaption>
                  {tv(c.name)}
                  {c.weight && (
                    <small>{t("recs.grams", { n: c.weight })}</small>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
        <button className="play-btn" onClick={build}>
          {t("quiz.build")} <Arrow />
        </button>
        <button className="play-link" onClick={() => setPicks([])}>
          {t("quiz.retake")}
        </button>
      </div>
    );
  }

  const q = quiz[step];

  return (
    <div className="quiz">
      <div className="quiz-progress">
        <span>{t("quiz.progress", { n: step + 1, total: quiz.length })}</span>
        <div className="quiz-bar">
          <div style={{ width: `${(step / quiz.length) * 100}%` }}></div>
        </div>
      </div>

      <div className="quiz-q" key={q.id}>
        <h3>{t(`quiz.${q.id}`)}</h3>
        <div className="quiz-answers">
          {q.answers.map((a, i) => (
            <button
              key={a.id}
              className="quiz-answer"
              style={{ "--d": `${i * 0.08}s` }}
              onClick={() => answer(a)}
            >
              <span className="qa-letter">{"ABCD"[i]}</span>
              {t(`quiz.${q.id}${a.id}`)}
            </button>
          ))}
        </div>
        {step > 0 && (
          <button
            className="play-link"
            onClick={() => setPicks(picks.slice(0, -1))}
          >
            <Arrow back /> {t("prefs.back")}
          </button>
        )}
      </div>
    </div>
  );
}
