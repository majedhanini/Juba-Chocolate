import { useState } from "react";
import { PiSpinnerBallLight, PiSealQuestionLight } from "react-icons/pi";
import FlavorWheel from "../components/FlavorWheel";
import ChocolateQuiz from "../components/ChocolateQuiz";
import { useSettings } from "../settings/context";
import "./Play.css";

export default function Play() {
  const { t } = useSettings();
  const [tab, setTab] = useState("wheel");

  return (
    <section className="play">
      <header className="play-head">
        <span className="play-tag">{t("play.tag")}</span>
        <h1>
          {t("play.title1")}
          <em>{t("play.title2")}</em>
        </h1>
        <p>{t("play.text")}</p>
      </header>

      <div className="play-tabs" role="tablist">
        <button
          role="tab"
          aria-selected={tab === "wheel"}
          className={tab === "wheel" ? "on" : ""}
          onClick={() => setTab("wheel")}
        >
          <PiSpinnerBallLight /> {t("play.tabWheel")}
        </button>
        <button
          role="tab"
          aria-selected={tab === "quiz"}
          className={tab === "quiz" ? "on" : ""}
          onClick={() => setTab("quiz")}
        >
          <PiSealQuestionLight /> {t("play.tabQuiz")}
        </button>
        <span className={`tab-ink on-${tab}`}></span>
      </div>

      <div className="play-panel" key={tab}>
        {tab === "wheel" ? <FlavorWheel /> : <ChocolateQuiz />}
      </div>
    </section>
  );
}
