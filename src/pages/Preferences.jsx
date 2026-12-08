import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { types, flavors, allergens } from "../data/chocolates";
import { KEYS, getStep, setStep, removeStep } from "../utils/storage";
import { useSettings } from "../settings/context";
import Arrow from "../components/Arrow";
import "./Preferences.css";

export default function Preferences() {
  const navigate = useNavigate();
  const { t, tv } = useSettings();
  // لو رجع من صفحة البوكس، بنرجّعله اختياراته القديمة
  // أو اقتراح جاي من العجلة / الاختبار
  const saved = getStep(KEYS.preferences) || getStep(KEYS.prefill) || {};
  const [step, setQuestion] = useState(0);
  const [type, setType] = useState(saved.type || "");
  const [liked, setLiked] = useState(saved.liked || []);
  const [avoid, setAvoid] = useState(saved.avoid || []);

  const toggle = (list, setList, item) =>
    setList(
      list.includes(item) ? list.filter((x) => x !== item) : [...list, item],
    );

  const finish = () => {
    // القسم اللي طلع بالعجلة أو الاختبار بنفتح عليه صفحة الاقتراحات
    const focus = saved.focus || "";
    setStep(KEYS.preferences, { type, liked, avoid, focus });
    removeStep(KEYS.prefill);
    navigate("/recommendations");
  };

  const questions = [
    {
      title: (
        <>
          {t("prefs.q1a")}
          <em>{t("prefs.q1b")}</em>
          {t("prefs.q1c")}
        </>
      ),
      hint: t("prefs.q1hint"),
      body: (
        <div className="type-grid">
          {types.map((x) => (
            <button
              key={x}
              className={`type-card ${x.toLowerCase()} ${type === x ? "on" : ""}`}
              onClick={() => {
                setType(x);
                setTimeout(() => setQuestion(1), 350);
              }}
            >
              <span className="swatch"></span>
              <h4>{tv(x)}</h4>
              <p>{t(`prefs.typeInfo.${x}`)}</p>
            </button>
          ))}
        </div>
      ),
      ready: !!type,
    },
    {
      title: (
        <>
          {t("prefs.q2a")}
          <em>{t("prefs.q2b")}</em>
          {t("prefs.q2c")}
        </>
      ),
      hint: t("prefs.q2hint"),
      body: (
        <div className="chips">
          {flavors.map((f, i) => (
            <button
              key={f}
              style={{ "--n": i }}
              className={`chip ${liked.includes(f) ? "on" : ""}`}
              onClick={() => toggle(liked, setLiked, f)}
            >
              {tv(f)}
            </button>
          ))}
        </div>
      ),
      ready: true,
    },
    {
      title: (
        <>
          {t("prefs.q3a")}
          <em>{t("prefs.q3b")}</em>
          {t("prefs.q3c")}
        </>
      ),
      hint: t("prefs.q3hint"),
      body: (
        <div className="chips">
          {allergens.map((a, i) => (
            <button
              key={a}
              style={{ "--n": i }}
              className={`chip avoid ${avoid.includes(a) ? "on" : ""}`}
              onClick={() => toggle(avoid, setAvoid, a)}
            >
              {t("prefs.no", { x: tv(a) })}
            </button>
          ))}
        </div>
      ),
      ready: true,
    },
  ];

  const q = questions[step];
  const last = step === questions.length - 1;

  return (
    <section className="prefs">
      <div className="progress">
        <span className="progress-label">
          {t("prefs.progress", { n: step + 1, total: questions.length })}
        </span>
        <div className="progress-bar">
          <div
            style={{ width: `${((step + 1) / questions.length) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="question" key={step}>
        <span className="q-number">0{step + 1}</span>
        <h1>{q.title}</h1>
        <p className="q-hint">{q.hint}</p>
        {q.body}
      </div>

      <div className="q-nav">
        <button
          className="back-btn"
          style={{ visibility: step ? "visible" : "hidden" }}
          onClick={() => setQuestion(step - 1)}
        >
          <Arrow back /> {t("prefs.back")}
        </button>
        <button
          className="next-btn"
          disabled={!q.ready}
          onClick={() => (last ? finish() : setQuestion(step + 1))}
        >
          {last ? t("prefs.finish") : t("prefs.next")} <Arrow />
        </button>
      </div>
    </section>
  );
}
