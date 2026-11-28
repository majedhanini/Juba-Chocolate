import Arrow from "./Arrow";
import "./OccasionCard.css";

export default function OccasionCard({
  title,
  subtitle,
  cta,
  image,
  index,
  onSelect,
}) {
  return (
    <button
      className="occasion-card"
      style={{ "--delay": `${index * 0.15}s` }}
      onClick={onSelect}
    >
      <div
        className="occasion-bg"
        style={{ backgroundImage: `url(${image})` }}
      ></div>
      <div className="occasion-shade"></div>

      <span className="occasion-number">0{index + 1}</span>

      <div className="occasion-info">
        <h3>{title}</h3>
        <p>{subtitle}</p>
        <span className="occasion-cta">
          {cta} <Arrow className="cta-arrow" />
        </span>
      </div>
    </button>
  );
}
