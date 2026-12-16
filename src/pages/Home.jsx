import { Fragment, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSettings } from "../settings/context";
import Arrow from "../components/Arrow";
import "./Home.css";

// الصفحة الرئيسية: حكاية صناعة الشوكولاتة بمشهد 3D بيمشي مع السكرول
// 0: المكوّنات طايرة (كاكاو، حليب، سكر، بندق)
// 1: بتوقع بماكينة التنعيم وبتصير شوكولاتة سايحة
// 2: الشوكولاتة بتنزل عالمزلقة وبتتعبّى بالقالب
// 3: اللوح والقطع بيدخلوا علبة جوبا وبتتسكّر بالشريطة

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ramp = (v, a, b) => clamp((v - a) / (b - a));

// متى كل فصل كلام بيبيّن (من التقدّم الكلّي 0 → 1)
const CHAPTERS = [
  { from: 0, to: 0.12 },
  { from: 0.2, to: 0.44 },
  { from: 0.49, to: 0.7 },
  { from: 0.78, to: 1.01 },
];
const STOPS = [0, 0.33, 0.62, 0.98]; // وين بتوديك النقاط
const LABELS = ["butter", "milk", "sugar", "hazelnut"];

function Words({ text }) {
  const words = text.split(" ");
  return words.map((w, i) => (
    <Fragment key={i}>
      <span className="w">
        <span className="wi" style={{ "--w": i }}>
          {w}
        </span>
      </span>
      {i < words.length - 1 && " "}
    </Fragment>
  ));
}

export default function Home() {
  const navigate = useNavigate();
  const { t, lang, theme } = useSettings();
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const chapters = t("story.chapters");

  // المشهد + السكرول
  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const stage = root.querySelector(".cs-stage");
    const copies = root.querySelectorAll(".cs-copy");
    const dots = root.querySelectorAll(".cs-nav button");
    const labels = root.querySelectorAll(".cs-label");
    const nav = document.querySelector(".navbar");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let target = 0, current = 0, last = performance.now(), t0 = last;
    let frame = 0, visible = true, alive = true, scene = null;

    const measure = () => {
      const navH = nav ? nav.offsetHeight : 70;
      root.style.setProperty("--nav-h", `${navH}px`);
      const rect = root.getBoundingClientRect();
      const run = rect.height - (window.innerHeight - navH);
      target = run > 0 ? clamp((navH - rect.top) / run) : 0;
    };

    const layout = () => {
      const w = stage.clientWidth, h = stage.clientHeight;
      const mobile = w <= 860;
      const rtl = document.documentElement.dir === "rtl";
      // بالعربي الصورة بتنقلب (scaleX(-1) بالـ CSS) عشان المشهد يضل بالجهة التانية من الكلام
      root.classList.toggle("cs-mirror", rtl);
      return {
        w, h,
        mirror: rtl,
        offsetX: mobile ? 0 : 0.22,
        offsetY: mobile ? 0.16 : 0.02,
        zoom: mobile ? Math.min(1, (w / h) * 1.15) : 1,
      };
    };
    const resize = () => {
      if (!scene) return;
      const l = layout();
      scene.resize(l.w, l.h, l);
    };

    const paintText = (p) => {
      copies.forEach((el) => {
        const i = Number(el.dataset.ch);
        const c = CHAPTERS[i];
        const fadeIn = i === 0 ? 1 : ramp(p, c.from - 0.03, c.from + 0.02);
        const fadeOut = i === CHAPTERS.length - 1 ? 1 : 1 - ramp(p, c.to - 0.025, c.to + 0.01);
        const vis = Math.min(fadeIn, fadeOut);
        el.style.setProperty("--vis", vis.toFixed(3));
        el.style.setProperty("--in", (i === 0 ? 1 : ramp(p, c.from - 0.03, c.from + 0.07)).toFixed(3));
        el.style.setProperty("--out", (1 - fadeOut).toFixed(3));
        el.style.visibility = vis > 0.01 ? "visible" : "hidden";
        el.toggleAttribute("inert", vis < 0.6);
      });
      let active = 0;
      CHAPTERS.forEach((c, i) => { if (p >= c.from - 0.04) active = i; });
      dots.forEach((d, i) => d.classList.toggle("active", i === active));
      root.style.setProperty("--p", p.toFixed(4));
    };

    const loop = (now) => {
      frame = 0;
      if (!alive) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      measure();
      // حركة ناعمة ورا السكرول (زي المثال)
      current += (target - current) * (still ? 1 : 1 - Math.exp(-dt * 7));
      if (Math.abs(target - current) < 0.0002) current = target;
      paintText(current);
      if (scene) {
        scene.update(current, (now - t0) / 1000, still);
        const pos = scene.labelPositions();
        const lv = 1 - ramp(current, 0.06, 0.12);
        labels.forEach((el) => {
          const q = pos[el.dataset.k];
          if (!q) return;
          el.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px)`;
          el.style.opacity = (lv * clamp(q.s * 1.5 - 0.3)).toFixed(3);
        });
      }
      if (visible) frame = requestAnimationFrame(loop);
    };
    const kick = () => { if (!frame && alive) frame = requestAnimationFrame(loop); };

    // three.js بيتحمّل لحاله بعد ما تفتح الصفحة
    import("../components/story3d/scene.js")
      .then(({ createChocolateScene }) => {
        if (!alive) return;
        try {
          scene = createChocolateScene(canvas, { mobile: stage.clientWidth <= 860 });
          sceneRef.current = scene;
          scene.setTheme(document.documentElement.dataset.theme || "light");
          resize();
          t0 = performance.now();
          root.classList.add("cs-ready");
          kick();
        } catch {
          root.classList.add("cs-no3d");
        }
      })
      .catch(() => root.classList.add("cs-no3d"));

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) { last = performance.now(); kick(); }
    });
    io.observe(stage);
    const ro = new ResizeObserver(() => { resize(); kick(); });
    ro.observe(stage);
    window.addEventListener("scroll", kick, { passive: true });
    measure();
    current = target;
    kick();

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", kick);
      if (scene) scene.dispose();
      sceneRef.current = null;
    };
  }, [lang]);

  useEffect(() => {
    sceneRef.current?.setTheme(theme);
  }, [theme]);

  const goTo = (i) => {
    const root = rootRef.current;
    const navH = document.querySelector(".navbar")?.offsetHeight || 70;
    const run = root.offsetHeight - (window.innerHeight - navH);
    const top = root.getBoundingClientRect().top + window.scrollY - navH;
    window.scrollTo({ top: top + run * STOPS[i], behavior: "smooth" });
  };

  const navLabels = [t("home.tag"), ...chapters.map((c) => c.eyebrow)];

  return (
    <section className="cs" ref={rootRef} aria-label={t("story.label")}>
      <div className="cs-stage">
        <canvas className="cs-canvas" ref={canvasRef} aria-hidden="true"></canvas>

        {/* أسماء المكوّنات جنبها */}
        <div className="cs-labels" aria-hidden="true">
          {LABELS.map((k) => (
            <span className="cs-label" data-k={k} key={k}>
              <i></i>
              {t(`story.ingredients.${k}`)}
            </span>
          ))}
        </div>

        {/* الفصل 0: العنوان الرئيسي */}
        <div className="cs-copy cs-copy--intro" data-ch="0">
          <span className="cs-eyebrow">{t("home.tag")}</span>
          <h1>
            <span className="line"><Words text={t("home.title1")} /></span>
            <em className="line"><Words text={t("home.title2")} /></em>
          </h1>
          <span className="cs-rule"></span>
          <p>{t("home.text")}</p>
          <button className="cs-btn" onClick={() => navigate("/occasion")}>
            <span>{t("home.cta")}</span>
            <Arrow />
          </button>
        </div>

        {chapters.map((c, i) => (
          <div className={`cs-copy cs-copy--ch ${i === chapters.length - 1 ? "cs-copy--final" : ""}`} data-ch={i + 1} key={i}>
            <span className="cs-eyebrow">
              <b>0{i + 1}</b>
              {c.eyebrow}
            </span>
            <h2>
              <Words text={c.title} />
            </h2>
            <span className="cs-rule"></span>
            <p>{c.text}</p>
            {i === chapters.length - 1 && (
              <button className="cs-btn" onClick={() => navigate("/occasion")}>
                <span>{t("story.cta")}</span>
                <Arrow />
              </button>
            )}
          </div>
        ))}

        <nav className="cs-nav" aria-label={t("story.label")}>
          {navLabels.map((l, i) => (
            <button key={i} onClick={() => goTo(i)} aria-label={l}>
              <span>0{i}</span>
            </button>
          ))}
        </nav>

        <div className="cs-hint" aria-hidden="true">
          <span>{t("story.scroll")}</span>
          <i></i>
        </div>
      </div>
    </section>
  );
}
