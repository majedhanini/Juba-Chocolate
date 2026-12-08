import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Baby, Cake, HeartPulse, House, PartyPopper, X } from "lucide-react";
import OccasionCard from "../components/OccasionCard";
import Arrow from "../components/Arrow";
import { occasions } from "../data/occasions";
import { KEYS, setStep, removeStep } from "../utils/storage";
import { useSettings } from "../settings/context";
import "./Occasion.css";

// أيقونة لكل خيار من خيارات "المناسبات"
const optionIcons = {
  Birthday: Cake,
  "Newborn Visit": Baby,
  "Get Well Visit": HeartPulse,
  "Family Visit": House,
  Celebrations: PartyPopper,
};

export default function Occasion() {
  const navigate = useNavigate();
  const { t, tv } = useSettings();
  const [picking, setPicking] = useState(null); // البطاقة اللي فاتح خياراتها

  const choose = (title) => {
    // مناسبة جديدة = بداية جديدة للتفضيلات والبوكس (السلة بتضل)
    removeStep(KEYS.preferences, KEYS.box);
    setStep(KEYS.occasion, title);
    navigate("/preferences");
  };

  const handleSelect = (occasion) => {
    if (occasion.options) setPicking(occasion);
    else choose(occasion.title);
  };

  // Esc بيسكّر نافذة الخيارات
  useEffect(() => {
    if (!picking) return;
    const onKey = (e) => e.key === "Escape" && setPicking(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [picking]);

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

      {picking && (
        <div className="occ-picker-backdrop" onClick={() => setPicking(null)}>
          <div
            className="occ-picker"
            role="dialog"
            aria-modal="true"
            aria-labelledby="occ-picker-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="occ-picker-close"
              onClick={() => setPicking(null)}
              aria-label={t("occasion.close")}
            >
              <X size={18} />
            </button>
            <span className="step-tag">{tv(picking.title)}</span>
            <h2 id="occ-picker-title">{t("occasion.pickTitle")}</h2>
            <p>{t("occasion.pickText")}</p>

            <div className="occ-options">
              {picking.options.map((opt, i) => {
                const Icon = optionIcons[opt];
                return (
                  <button
                    key={opt}
                    type="button"
                    className="occ-option"
                    style={{ "--i": i }}
                    onClick={() => choose(opt)}
                    autoFocus={i === 0}
                  >
                    {Icon && (
                      <span className="occ-option-icon">
                        <Icon size={22} strokeWidth={1.5} />
                      </span>
                    )}
                    <span className="occ-option-label">{tv(opt)}</span>
                    <Arrow className="occ-option-arrow" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
