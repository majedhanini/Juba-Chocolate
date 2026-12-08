import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { categories, chocolates, flavors } from "../data/chocolates";
import { KEYS, setStep } from "../utils/storage";
import { useSettings } from "../settings/context";
import Arrow from "./Arrow";
import "./FlavorWheel.css";

const SIZE = 320;
const R = SIZE / 2;
// العجلة بتلف على أقسام منتجات جوبا، وبتطلّع صنف حقيقي من القسم
const slices = categories;
const slice = 360 / slices.length;
const palette = [
  "#1c3640",
  "#782c42",
  "#D9C3AA",
  "#2f5560",
  "#9a4560",
  "#b08d5b",
  "#4a1a29",
];
const lightSlices = ["#D9C3AA"];
// بس المنتجات العامة (مش الخاصة بالتخرج أو المواليد)
const poolOf = (cat) =>
  chocolates.filter((c) => c.category === cat && c.occasions === "all");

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

const random = (n) => Math.floor(Math.random() * n);

export default function FlavorWheel() {
  const navigate = useNavigate();
  const { t, tv } = useSettings();
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);

  const spin = () => {
    if (spinning !== false) return;
    const i = random(slices.length);
    // بنلف 6 لفّات كاملة، وبنوقف بحيث نص الشريحة يكون تحت المؤشر
    const target = 360 - (i * slice + slice / 2);
    const current = rotation % 360;
    setRotation(rotation + 360 * 6 + ((target - current + 360) % 360));
    setResult(null);
    setSpinning(i);
  };

  const done = () => {
    if (spinning === false) return;
    const pool = poolOf(slices[spinning]);
    setResult(pool[random(pool.length)]);
    setSpinning(false);
  };

  // النوع بنقترحه بس لو الصنف مربوط بنوع معيّن
  const fixedType =
    result && !result.anyType && result.category !== "Printed"
      ? result.type
      : "";

  const buildWith = () => {
    setStep(KEYS.prefill, {
      ...(fixedType && { type: fixedType }),
      liked: result.flavors.filter((f) => flavors.includes(f)),
      focus: result.category,
    });
    navigate("/occasion");
  };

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
            const [tx, ty] = point(i * slice + slice / 2, R * 0.64);
            const fill = palette[i % palette.length];
            return (
              <g key={f}>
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
                  fill={lightSlices.includes(fill) ? "#1c3640" : "#f5ebdd"}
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
          <div className="wheel-result" key={result.id}>
            <span className="wr-tag">{t("play.youGot")}</span>
            <img
              className="wr-img"
              src={result.imageFront || result.image}
              alt=""
            />
            <h3>{tv(result.name)}</h3>
            <p className="wr-try">
              {[
                tv(result.category),
                fixedType && t("recs.chocolate", { x: tv(fixedType) }),
                result.weight && t("recs.grams", { n: result.weight }),
                ...result.flavors.map(tv),
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <button className="play-btn" onClick={buildWith}>
              {t("play.buildWith", { x: tv(result.name) })} <Arrow />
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
