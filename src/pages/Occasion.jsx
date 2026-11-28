import { useNavigate } from "react-router-dom";
import OccasionCard from "../components/OccasionCard";
import { occasions } from "../data/occasions";
import { KEYS, setStep, removeStep } from "../utils/storage";
import "./Occasion.css";

export default function Occasion() {
  const navigate = useNavigate();

  const handleSelect = (occasion) => {
    // مناسبة جديدة = بداية جديدة للتفضيلات والبوكس (السلة بتضل)
    removeStep(KEYS.preferences, KEYS.box);
    setStep(KEYS.occasion, occasion.title);
    navigate("/preferences");
  };

  return (
    <section className="occasion-page">
      <div className="occasion-header">
        <span className="step-tag">Step 01</span>
        <h1>What's the Occasion?</h1>
        <p>Let's find the perfect chocolate gift for your special moment.</p>
      </div>

      <div className="occasion-grid">
        {occasions.map((occasion, index) => (
          <OccasionCard
            key={occasion.id}
            index={index}
            title={occasion.title}
            subtitle={occasion.subtitle}
            image={occasion.image}
            onSelect={() => handleSelect(occasion)}
          />
        ))}
      </div>
    </section>
  );
}
