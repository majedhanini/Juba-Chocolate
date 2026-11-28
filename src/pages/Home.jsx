import { useNavigate } from "react-router-dom";
import {
  PiGiftLight,
  PiHeartLight,
  PiSquaresFourLight,
  PiPenNibLight,
  PiLeafLight,
  PiShieldCheckLight,
  PiTruckLight,
} from "react-icons/pi";
import { occasions } from "../data/occasions";
import { KEYS, setStep, removeStep } from "../utils/storage";
import useReveal from "../hooks/useReveal";
import "./Home.css";

const steps = [
  {
    icon: PiGiftLight,
    title: "Pick the Occasion",
    text: "Birthday, graduation or anniversary. Every box starts with a moment.",
  },
  {
    icon: PiHeartLight,
    title: "Share Their Taste",
    text: "Dark, milk or white, favorite flavors, and anything to avoid.",
  },
  {
    icon: PiSquaresFourLight,
    title: "Fill the Box",
    text: "Choose 6, 9 or 12 pieces from chocolates matched just for them.",
  },
  {
    icon: PiPenNibLight,
    title: "Wrap & Write",
    text: "Pick a ribbon and add a few words from the heart.",
  },
];

const promises = [
  {
    icon: PiLeafLight,
    title: "Matched to Them",
    text: "Every piece is ranked by how well it fits their taste.",
  },
  {
    icon: PiShieldCheckLight,
    title: "Allergy Aware",
    text: "Tell us what to avoid and we keep it out of the box.",
  },
  {
    icon: PiTruckLight,
    title: "Delivered with Care",
    text: "Gift-wrapped and paid for in cash when it arrives.",
  },
];

// قسم بيظهر بحركة لما توصله بالسكرول
function Reveal({ as: Tag = "section", className = "", children, ...rest }) {
  const ref = useReveal();
  return (
    <Tag ref={ref} className={`reveal ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

export default function Home() {
  const navigate = useNavigate();

  // اختيار مناسبة من الـ Home بيوديه على التفضيلات مباشرة
  const pickOccasion = (title) => {
    removeStep(KEYS.preferences, KEYS.box);
    setStep(KEYS.occasion, title);
    navigate("/preferences");
  };

  const scrollDown = () =>
    document.getElementById("how")?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="home">
      {/* ===== Hero ===== */}
      <section className="hero">
        <div className="hero-bg"></div>
        <div className="hero-overlay"></div>

        <div className="sparkles">
          {Array.from({ length: 18 }).map((_, i) => (
            <span key={i} style={{ "--i": i }}></span>
          ))}
        </div>

        <div className="hero-content">
          <span className="hero-tag">Luxury Chocolate Gifts</span>
          <h1>
            A Little Box,
            <br />
            <em>A Lot of Love.</em>
          </h1>
          <p>Create a chocolate gift that's made just for someone special.</p>
          <div className="hero-actions">
            <button className="hero-btn" onClick={() => navigate("/occasion")}>
              Start Your Sweet Journey <span className="arrow">→</span>
            </button>
            <button className="hero-link" onClick={scrollDown}>
              How it works
            </button>
          </div>

          <ul className="hero-points">
            <li>Handpicked pieces</li>
            <li>Personal note</li>
            <li>Gift-wrapped</li>
          </ul>
        </div>

        <button
          className="scroll-hint"
          onClick={scrollDown}
          aria-label="Scroll to how it works"
        >
          <span></span>
        </button>
      </section>

      {/* ===== How it works ===== */}
      <Reveal id="how" className="home-section how">
        <header className="section-head">
          <span className="section-tag">How It Works</span>
          <h2>
            Four Steps to the <em>Perfect Gift</em>
          </h2>
          <p>
            A few thoughtful choices, and we turn them into a box they'll love.
          </p>
        </header>

        <ol className="steps">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="step" style={{ "--d": `${i * 0.12}s` }}>
              <span className="step-num">0{i + 1}</span>
              <span className="step-icon">
                <Icon />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </Reveal>

      {/* ===== Occasions ===== */}
      <Reveal className="home-section occasions-strip">
        <header className="section-head">
          <span className="section-tag">Made for Moments</span>
          <h2>
            What Are You <em>Celebrating?</em>
          </h2>
          <p>Choose a moment and we'll take you straight to their taste.</p>
        </header>

        <div className="occ-tiles">
          {occasions.map((o, i) => (
            <button
              key={o.id}
              className="occ-tile"
              style={{ "--d": `${i * 0.15}s` }}
              onClick={() => pickOccasion(o.title)}
            >
              <span
                className="occ-tile-bg"
                style={{ backgroundImage: `url(${o.image})` }}
              ></span>
              <span className="occ-tile-shade"></span>
              <span className="occ-tile-info">
                <h3>{o.title}</h3>
                <span className="occ-tile-cta">
                  Build this box <span>→</span>
                </span>
              </span>
            </button>
          ))}
        </div>
      </Reveal>

      {/* ===== Promise ===== */}
      <Reveal className="home-section promise">
        <div className="promise-grid">
          {promises.map(({ icon: Icon, title, text }, i) => (
            <div
              key={title}
              className="promise-item"
              style={{ "--d": `${i * 0.12}s` }}
            >
              <Icon className="promise-icon" />
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>
      </Reveal>

      {/* ===== Final CTA ===== */}
      <Reveal className="final-cta">
        <div className="cta-glow"></div>
        <span className="section-tag">Ready When You Are</span>
        <h2>
          Make Someone's Day <em>a Little Sweeter</em>
        </h2>
        <p>It only takes a few minutes to build a gift they'll remember.</p>
        <button className="hero-btn" onClick={() => navigate("/occasion")}>
          Build Your Box <span className="arrow">→</span>
        </button>
      </Reveal>
    </div>
  );
}
