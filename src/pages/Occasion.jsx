import { useNavigate } from "react-router-dom";
import OccasionCard from "../components/OccasionCard";
import { occasions } from "../data/occasions";
import { KEYS, setStep, removeStep } from "../utils/storage";
import { useSettings } from "../settings/context";
import "./Occasion.css";

export default function Occasion() {
  const navigate = useNavigate();
  const { t, tv } = useSettings();

  const handleSelect = (occasion) => {
    // مناسبة جديدة = بداية جديدة للتفضيلات والبوكس (السلة بتضل)
    removeStep(KEYS.preferences, KEYS.box);
    setStep(KEYS.occasion, occasion.title);
    navigate("/preferences");
  };

  return (
    <section className="occasion-page">
      <div className="occasion-header">
        <span className="step-tag">{t("occasion.step")}</span>
        <h1>{t("occasion.title")}</h1>
        <p>{t("occasion.text")}</p>
      </div>

      <div className="occasion-grid">
        {occasions.map((occasion, index) => (
          <OccasionCard
            key={occasion.id}
            index={index}
            title={tv(occasion.title)}
            subtitle={t(`occasion.subtitles.${occasion.title}`)}
            cta={t("occasion.choose")}
            image={occasion.image}
            onSelect={() => handleSelect(occasion)}
          />
        ))}
      </div>
    </section>
  );
}
