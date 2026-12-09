import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSettings } from "../settings/context";
import Arrow from "./Arrow";
import "./ChocolateStory.css";

// قصة الشوكولاتة: كل ما تنزل بالصفحة بتتحرك مرحلة
// حبّة كاكاو ← بتذوب ← بتنصب بالقوالب ← بتدخل العلبة
// السكرول بيحط متغيرات CSS على كل مشهد (--d, --t, --vis) وكل الحركة بالـ CSS

const SCENES = 4;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// حبوب صغيرة حوالين الحبّة الكبيرة: مكانها، حجمها، ولفّتها
const BEANS = [
  { x: 120, y: 150, s: 0.42, r: -30, dx: -60, dy: -40 },
  { x: 470, y: 120, s: 0.36, r: 40, dx: 50, dy: -50 },
  { x: 520, y: 330, s: 0.46, r: 110, dx: 70, dy: 10 },
  { x: 90, y: 380, s: 0.38, r: 70, dx: -70, dy: 30 },
  { x: 200, y: 500, s: 0.32, r: -60, dx: -30, dy: 60 },
  { x: 420, y: 500, s: 0.4, r: 20, dx: 40, dy: 60 },
  { x: 300, y: 70, s: 0.3, r: 160, dx: 0, dy: -70 },
];

// قطع جوبا بالعلبة: الشكل واللون
const PIECES = [
  { shape: "truffle", fill: "url(#cs-milk)" },
  { shape: "square", fill: "#782c42" },
  { shape: "dome", fill: "url(#cs-gold)" },
  { shape: "square", fill: "#1c3640" },
  { shape: "dome", fill: "url(#cs-dark)" },
  { shape: "truffle", fill: "url(#cs-white)" },
];

function Bean({ x, y, s = 1, r = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <ellipse rx="70" ry="104" fill="url(#cs-bean)" />
      <path d="M0 -96 C 26 -50, -26 10, 6 96" stroke="#2a140c" strokeWidth="9" fill="none" strokeLinecap="round" opacity="0.75" />
      <path d="M0 -96 C 26 -50, -26 10, 6 96" stroke="#b9805a" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.5" transform="translate(5 0)" />
      <ellipse cx="-30" cy="-40" rx="14" ry="34" fill="#fff" opacity="0.16" transform="rotate(-12)" />
    </g>
  );
}

function Piece({ shape, fill }) {
  if (shape === "square") {
    return (
      <g>
        <rect x="-30" y="-24" width="60" height="48" rx="8" fill={fill} />
        <rect x="-30" y="-24" width="60" height="16" rx="8" fill="#fff" opacity="0.14" />
      </g>
    );
  }
  if (shape === "dome") {
    return (
      <g>
        <path d="M-30 22 C -30 -30, 30 -30, 30 22 Z" fill={fill} />
        <path d="M-16 -6 C -12 -18, 0 -20, 6 -18" stroke="#fff" strokeWidth="4" fill="none" opacity="0.35" strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g>
      <circle r="28" fill={fill} />
      <path d="M-18 -4 q 6 -8 12 0 t 12 0 t 12 0" stroke="#fff" strokeWidth="3" fill="none" opacity="0.3" strokeLinecap="round" />
    </g>
  );
}

export default function ChocolateStory() {
  const navigate = useNavigate();
  const { t } = useSettings();
  const rootRef = useRef(null);
  const scenes = t("story.scenes");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const sceneEls = root.querySelectorAll("[data-scene]");
    const dots = root.querySelectorAll(".story-dot");
    let frame = 0;

    const update = () => {
      frame = 0;
      // المسرح بيلزق تحت الناف بار بالضبط
      const nav = document.querySelector(".navbar");
      if (nav) root.style.setProperty("--nav-h", `${nav.offsetHeight}px`);
      const rect = root.getBoundingClientRect();
      const run = rect.height - window.innerHeight;
      const p = run > 0 ? clamp(-rect.top / run, 0, 1) : 0;
      // كل مشهد إله شريحة من السكرول: بيظهر، بيتحرك (--t من 0 لـ 1)، بيختفي
      const pos = p * SCENES;
      root.style.setProperty("--p", p.toFixed(4));

      sceneEls.forEach((el) => {
        const i = Number(el.dataset.scene);
        const u = pos - i;
        const fadeIn = i === 0 ? 1 : (u + 0.08) / 0.18;
        const fadeOut = i === SCENES - 1 ? 1 : (1.08 - u) / 0.18;
        const vis = clamp(Math.min(fadeIn, fadeOut), 0, 1);
        // الكلام ما بيتداخل: بيختفي قبل ما ييجي اللي بعده
        const tvis = clamp(Math.min(i === 0 ? 1 : (u - 0.02) / 0.1, i === SCENES - 1 ? 1 : (0.98 - u) / 0.1), 0, 1);
        const d = clamp(i === 0 ? Math.max(u, 0.5) : i === SCENES - 1 ? Math.min(u, 0.5) : u, -0.2, 1.2) - 0.5;
        const tt = clamp((u - 0.08) / 0.62, 0, 1);
        const isText = el.classList.contains("story-copy");
        const v = isText ? tvis : vis;
        el.style.setProperty("--d", (d * 2).toFixed(4));
        el.style.setProperty("--t", tt.toFixed(4));
        el.style.setProperty("--vis", v.toFixed(4));
        el.style.visibility = v > 0.01 ? "visible" : "hidden";
        el.style.pointerEvents = v > 0.6 ? "auto" : "none";
      });

      const active = clamp(Math.floor(pos), 0, SCENES - 1);
      dots.forEach((dot, i) => dot.classList.toggle("active", i === active));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const goTo = (i) => {
    const root = rootRef.current;
    const run = root.offsetHeight - window.innerHeight;
    const top = root.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (run * (i + 0.45)) / SCENES, behavior: "smooth" });
  };

  return (
    <section className="story" ref={rootRef} aria-label={t("story.label")}>
      <div className="story-stage">
        {/* خلفية: أقواس ناعمة + خيط شوكولاتة بينرسم مع السكرول */}
        <div className="story-arches" aria-hidden="true">
          <span></span>
          <span></span>
          <span></span>
        </div>
        <svg className="story-drizzle" viewBox="0 0 1200 800" preserveAspectRatio="none" aria-hidden="true">
          <path
            pathLength="1"
            d="M -40 120 C 260 40, 380 320, 620 260 S 980 60, 1060 300 S 860 700, 560 640 S 160 560, 40 780"
          />
        </svg>

        {/* الكلام */}
        <div className="story-copy-wrap">
          {scenes.map((s, i) => (
            <div className="story-copy" data-scene={i} key={i}>
              <span className="story-eyebrow">
                <b>0{i + 1}</b> {s.eyebrow}
              </span>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
              {i === SCENES - 1 && (
                <button className="hero-btn story-cta" onClick={() => navigate("/occasion")}>
                  <span>{t("story.cta")}</span>
                  <Arrow />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* الرسمة */}
        <div className="story-art" aria-hidden="true">
          <svg viewBox="0 0 600 600">
            <defs>
              <radialGradient id="cs-bean" cx="0.35" cy="0.3" r="0.8">
                <stop offset="0" stopColor="#a8693f" />
                <stop offset="0.55" stopColor="#6a3820" />
                <stop offset="1" stopColor="#3a1d10" />
              </radialGradient>
              <linearGradient id="cs-choco" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#7a4428" />
                <stop offset="1" stopColor="#3d1f12" />
              </linearGradient>
              <linearGradient id="cs-stream" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#4a2515" />
                <stop offset="0.45" stopColor="#8a5232" />
                <stop offset="1" stopColor="#4a2515" />
              </linearGradient>
              <radialGradient id="cs-milk" cx="0.35" cy="0.3" r="0.8">
                <stop offset="0" stopColor="#b47a52" />
                <stop offset="1" stopColor="#5e3220" />
              </radialGradient>
              <radialGradient id="cs-dark" cx="0.35" cy="0.3" r="0.8">
                <stop offset="0" stopColor="#6b3d27" />
                <stop offset="1" stopColor="#2a140c" />
              </radialGradient>
              <radialGradient id="cs-white" cx="0.35" cy="0.3" r="0.8">
                <stop offset="0" stopColor="#fffaf2" />
                <stop offset="1" stopColor="#e4d2b8" />
              </radialGradient>
              <linearGradient id="cs-gold" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#f1dfc4" />
                <stop offset="0.5" stopColor="#c9a57c" />
                <stop offset="1" stopColor="#9c7a52" />
              </linearGradient>
              <clipPath id="cs-bowl-clip">
                <path d="M110 330 C 110 500, 490 500, 490 330 Z" />
              </clipPath>
            </defs>

            {/* 1. الحبّة */}
            <g className="scene scene-bean" data-scene="0">
              <ellipse className="shadow" cx="300" cy="540" rx="120" ry="16" />
              {BEANS.map((b, i) => (
                <g
                  key={i}
                  className="mini"
                  style={{ "--dx": `${b.dx}px`, "--dy": `${b.dy}px`, "--k": i }}
                >
                  <g className="float">
                    <Bean {...b} />
                  </g>
                </g>
              ))}
              <g className="big">
                <g className="float slow">
                  <Bean x={300} y={300} s={1.45} r={-18} />
                </g>
              </g>
            </g>

            {/* 2. الذوبان */}
            <g className="scene scene-melt" data-scene="1">
              <ellipse className="shadow" cx="300" cy="510" rx="170" ry="18" />
              {[0, 1, 2].map((i) => (
                <g key={i} className="drop" style={{ "--k": i }}>
                  <Bean x={220 + i * 80} y={150} s={0.32} r={i * 50 - 40} />
                </g>
              ))}
              <path className="bowl" d="M100 330 C 100 510, 500 510, 500 330 Z" />
              <g clipPath="url(#cs-bowl-clip)">
                <g className="melt-level">
                  <rect x="100" y="330" width="400" height="200" fill="url(#cs-choco)" />
                  <ellipse cx="300" cy="330" rx="200" ry="26" fill="#8a5232" />
                  <g className="swirl">
                    <path d="M300 330 m -120 0 a 120 16 0 1 0 240 0 a 90 12 0 1 0 -180 0 a 55 7 0 1 0 110 0" fill="none" stroke="#b07a52" strokeWidth="4" opacity="0.6" />
                  </g>
                </g>
              </g>
              <ellipse className="bowl-rim" cx="300" cy="330" rx="200" ry="26" />
            </g>

            {/* 3. الصبّ */}
            <g className="scene scene-pour" data-scene="2">
              <ellipse className="shadow" cx="300" cy="520" rx="210" ry="16" />
              <g className="jug">
                <path className="jug-body" d="M300 -10 C 300 120, 520 120, 520 -10 Z" />
                <ellipse cx="410" cy="-10" rx="110" ry="16" fill="#7a4428" />
                <ellipse cx="410" cy="-10" rx="110" ry="16" fill="none" className="jug-rim" />
                <rect x="515" y="-22" width="90" height="18" rx="9" className="jug-handle" />
              </g>
              <rect className="stream" x="266" y="84" width="20" height="336" rx="10" fill="url(#cs-stream)" />
              <rect className="tray" x="110" y="390" width="380" height="120" rx="22" />
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const cx = 170 + (i % 3) * 130;
                const cy = 425 + Math.floor(i / 3) * 52;
                return (
                  <g key={i}>
                    <rect className="cavity" x={cx - 44} y={cy - 18} width="88" height="38" rx="12" />
                    <g className="fill" style={{ "--i": [1, 0, 2, 4, 3, 5][i] }}>
                      <rect x={cx - 40} y={cy - 14} width="80" height="30" rx="10" fill="url(#cs-choco)" />
                      <rect x={cx - 34} y={cy - 10} width="40" height="5" rx="2.5" fill="#fff" opacity="0.2" />
                    </g>
                  </g>
                );
              })}
            </g>

            {/* 4. العلبة */}
            <g className="scene scene-box" data-scene="3">
              <ellipse className="shadow" cx="300" cy="520" rx="220" ry="18" />
              <g className="lid">
                <rect x="70" y="120" width="460" height="60" rx="14" className="box-lid" />
                <rect x="282" y="120" width="36" height="60" fill="#782c42" />
                <path d="M300 120 c -40 -60 -110 -40 -80 -6 c 14 14 50 10 80 6 c 30 4 66 8 80 -6 c 30 -34 -40 -54 -80 6 z" fill="#9a4560" />
                <circle cx="300" cy="116" r="12" fill="#782c42" />
              </g>
              <rect x="80" y="260" width="440" height="250" rx="18" className="box-base" />
              <rect x="100" y="280" width="400" height="210" rx="12" className="box-inside" />
              {PIECES.map((pc, i) => {
                const x = 175 + (i % 3) * 125;
                const y = 335 + Math.floor(i / 3) * 100;
                return (
                  <g key={i} transform={`translate(${x} ${y})`}>
                    <ellipse className="cup" rx="46" ry="38" />
                    <g className="piece" style={{ "--i": i }}>
                      <Piece {...pc} />
                    </g>
                  </g>
                );
              })}
              <rect x="282" y="260" width="36" height="250" fill="#782c42" opacity="0.9" />
              {[0, 1, 2, 3].map((i) => (
                <circle key={i} className="spark" cx={110 + i * 130} cy={220 - (i % 2) * 50} r="4" style={{ "--k": i }} />
              ))}
            </g>
          </svg>
        </div>

        {/* النقاط: بتوديك عالمرحلة */}
        <nav className="story-dots" aria-label={t("story.label")}>
          {scenes.map((s, i) => (
            <button key={i} className="story-dot" onClick={() => goTo(i)} aria-label={s.eyebrow}>
              <span></span>
            </button>
          ))}
        </nav>

        <div className="story-hint" aria-hidden="true">
          <span>{t("story.scroll")}</span>
          <i></i>
        </div>
      </div>
    </section>
  );
}
