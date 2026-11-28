import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { types, flavors, allergens } from "../data/chocolates";
import "./Preferences.css";

const typeInfo = {
  Dark: "Rich, bold & intense",
  Milk: "Smooth, creamy & classic",
  White: "Sweet, soft & delicate",
};

export default function Preferences() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [type, setType] = useState("");
  const [liked, setLiked] = useState([]);
  const [avoid, setAvoid] = useState([]);

  const toggle = (list, setList, item) =>
    setList(
      list.includes(item) ? list.filter((x) => x !== item) : [...list, item],
    );

  const finish = () => {
    localStorage.setItem(
      "juba-preferences",
      JSON.stringify({ type, liked, avoid }),
    );
    navigate("/recommendations");
  };

  const questions = [
    {
      title: (
        <>
          Which chocolate do they <em>love</em>?
        </>
      ),
      hint: "Pick one",
      body: (
        <div className="type-grid">
          {types.map((t) => (
            <button
              key={t}
              className={`type-card ${t.toLowerCase()} ${type === t ? "on" : ""}`}
              onClick={() => {
                setType(t);
                setTimeout(() => setStep(1), 350);
              }}
            >
              <span className="swatch"></span>
              <h4>{t}</h4>
              <p>{typeInfo[t]}</p>
            </button>
          ))}
        </div>
      ),
      ready: !!type,
    },
    {
      title: (
        <>
          Any <em>favorite</em> flavors?
        </>
      ),
      hint: "Choose as many as you like",
      body: (
        <div className="chips">
          {flavors.map((f) => (
            <button
              key={f}
              className={`chip ${liked.includes(f) ? "on" : ""}`}
              onClick={() => toggle(liked, setLiked, f)}
            >
              {f}
            </button>
          ))}
        </div>
      ),
      ready: true,
    },
    {
      title: (
        <>
          Anything to <em>avoid</em>?
        </>
      ),
      hint: "Allergies or dislikes. Skip if none",
      body: (
        <div className="chips">
          {allergens.map((a) => (
            <button
              key={a}
              className={`chip avoid ${avoid.includes(a) ? "on" : ""}`}
              onClick={() => toggle(avoid, setAvoid, a)}
            >
              No {a}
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
          Step {step + 1} of {questions.length}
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
          onClick={() => setStep(step - 1)}
        >
          ← Back
        </button>
        <button
          className="next-btn"
          disabled={!q.ready}
          onClick={() => (last ? finish() : setStep(step + 1))}
        >
          {last ? "Show My Matches" : "Continue"} <span>→</span>
        </button>
      </div>
    </section>
  );
}
