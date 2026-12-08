import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { types, chocolates } from "../data/chocolates";
import { KEYS, setStep } from "../utils/storage";
import { useSettings } from "../settings/context";
import Arrow from "./Arrow";
import "./FlavorWheel.css";

const SIZE = 320;
const R = SIZE / 2;
// العجلة بتلف على أنواع ألواحنا (داكن، بالحليب، أبيض) مرتين
const slices = [...types, ...types];
const slice = 360 / slices.length;
const colorOf = { Dark: "#1c3640", Milk: "#782c42", White: "#D9C3AA" };

// نقطة على الدائرة (الزاوية من فوق ومع عقارب الساعة)
const point = (deg, r = R - 6) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [R + r * Math.cos(rad), R + r * Math.sin(rad)];
};

// الكلام بالنص السفلي بنقلبه عشان ما يطلع بالمقلوب
const labelAngle = (i) => {
  const a = i * slice + slice / 2;
  return a > 90 && a < 270 ? a + 180 : a;
};

const randomIndex = () => Math.floor(Math.random() * slices.length);

export default function FlavorWheel() {
  const navigate = useNavigate();
  const { t, tv } = useSettings();
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);

  const spin = () => {
    if (spinning) return;
    const i = randomIndex();
    // بنلف 6 لفّات كاملة، وبنوقف بحيث نص الشريحة يكون تحت المؤشر
    const target = 360 - (i * slice + slice / 2);
    const current = rotation % 360;
    setRotation(rotation + 360 * 6 + ((target - current + 360) % 360));
    setResult(null);
    setSpinning(i);
  };

  const done = () => {
    if (spinning === false) return;
    setResult(slices[spinning]);
    setSpinning(false);
  };

  const buildWith = () => {
    setStep(KEYS.prefill, { type: result });
    navigate("/occasion");
  };

  const matches = result ? chocolates.filter((c) => c.type === result) : [];

  return (
    <div className="wheel-box">
      <div className="wheel-stage">
        <span className="wheel-pointer"></span>
        <svg
          className="wheel"
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          style={{ transform: `rotate(${rotation}deg)` }}
          onTransitionEnd={done}
        >
          <circle cx={R} cy={R} r={R - 2} className="wheel-rim" />
          {slices.map((f, i) => {
            const [x1, y1] = point(i * slice);
            const [x2, y2] = point((i + 1) * slice);
            const [tx, ty] = point(i * slice + slice / 2, R * 0.62);
            const fill = colorOf[f];
            const light = f === "White";
            return (
              <g key={`${f}-${i}`}>
                <path
                  d={`M${R},${R} L${x1},${y1} A${R - 6},${R - 6} 0 0 1 ${x2},${y2} Z`}
                  fill={fill}
                  stroke="rgba(217, 195, 170, 0.55)"
                  strokeWidth="1.5"
                />
                <text
                  x={tx}
                  y={ty}
                  className="wheel-label"
                  fill={light ? "#1c3640" : "#f5ebdd"}
                  transform={`rotate(${labelAngle(i)} ${tx} ${ty})`}
                >
                  {tv(f)}
                </text>
              </g>
            );
          })}
          <circle cx={R} cy={R} r="30" className="wheel-hub" />
        </svg>
        <button
          className="spin-btn"
          onClick={spin}
          disabled={spinning !== false}
        >
          {spinning !== false ? "•••" : t("play.spin")}
        </button>
      </div>

      <div className="wheel-side">
        {result ? (
          <div className="wheel-result" key={result}>
            <span className="wr-tag">{t("play.youGot")}</span>
            <h3>{tv(result)}</h3>
            {matches.length > 0 && (
              <p className="wr-try">
                {t("play.tryIn")} {matches.map((c) => tv(c.name)).join(" · ")}
              </p>
            )}
            <button className="play-btn" onClick={buildWith}>
              {t("play.buildWith", { x: tv(result) })} <Arrow />
            </button>
            <button className="play-link" onClick={spin}>
              {t("play.spinAgain")}
            </button>
          </div>
        ) : (
          <p className="wheel-hint">
            {spinning !== false ? t("play.spinning") : t("play.wheelHint")}
          </p>
        )}
      </div>
    </div>
  );
}
