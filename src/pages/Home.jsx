import { useNavigate } from "react-router-dom";
import "./Home.css";

export default function Home() {
  const navigate = useNavigate();

  return (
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
        <button className="hero-btn" onClick={() => navigate("/occasion")}>
          Start Your Sweet Journey <span className="arrow">→</span>
        </button>
      </div>

      <div className="scroll-hint">
        <span></span>
      </div>
    </section>
  );
}
