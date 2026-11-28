import { useNavigate } from "react-router-dom";
import "./Home.css";

export default function Home() {
  const navigate = useNavigate();

  return (
    <section className="hero">
      <div className="hero-bg"></div>
      <div className="hero-overlay"></div>
      <div className="hero-frame"></div>

      <div className="sparkles">
        {Array.from({ length: 12 }).map((_, i) => (
          <span key={i} style={{ "--i": i }}></span>
        ))}
      </div>

      <div className="hero-content">
        <span className="hero-tag">Luxury Chocolate Gifts</span>
        <h1>
          A Little Box,
          <em>A Lot of Love.</em>
        </h1>
        <span className="hero-divider"></span>
        <p>Create a chocolate gift that's made just for someone special.</p>
        <button className="hero-btn" onClick={() => navigate("/occasion")}>
          <span>Start Your Sweet Journey</span>
          <span className="arrow">→</span>
        </button>
      </div>
    </section>
  );
}
