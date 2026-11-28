import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { quiz } from "../data/quiz";
import { KEYS, setStep } from "../utils/storage";
import { useSettings } from "../settings/context";
import Arrow from "./Arrow";
import "./ChocolateQuiz.css";

// النوع الأكثر تكراراً بالأجوبة، والنكهات اللي اختارها
function getResult(picks) {
  const score = { Dark: 0, Milk: 0, White: 0 };
  picks.forEach((a) => score[a.type]++);
  // لو تعادل، آخر جواب بيحسم
  const max = Math.max(...Object.values(score));
  const tied = Object.keys(score).filter((k) => score[k] === max);
  const type = tied.includes(picks.at(-1).type) ? picks.at(-1).type : tied[0];
  const liked = [...new Set(picks.map((a) => a.flavor).filter(Boolean))];
  return { type, liked: liked.slice(0, 3) };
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
    setStep(KEYS.prefill, result);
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
              <span className="qa-letter">{["A", "B", "C"][i]}</span>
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
