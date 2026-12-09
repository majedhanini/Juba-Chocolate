import { Fragment, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useSettings } from "../settings/context";
import Arrow from "../components/Arrow";
import "./Home.css";

// الصفحة الرئيسية: حكاية جوبا بتمشي مع السكرول (4 فصول)
// 0: الصورة مالية الشاشة + العنوان
// 1: الصورة بتصغر لقوس، وألواح الشوكولاتة بتطير حواليه
// 2: الصورة بتتبدل لصورة المكسرات
// 3: القوس بيصير علبة الهدية + زر "اصنع علبتك"
// كل الحركة متغيرات CSS بتنحط مرة وحدة بكل فريم، بدون re-render

const CHAPTERS = 4;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const ramp = (v, from, to) => ease(clamp((v - from) / (to - from)));
const mix = (a, b, k) => a + (b - a) * k;

const PHOTOS = [
  { src: "/images/hero-chocolate.jpg", pos: "center 40%" },
  { src: "/images/bars/trio-closeup.jpg", pos: "center" },
  { src: "/images/story/gift.webp", pos: "center 30%" },
];

// ألواح الشوكولاتة الطايرة: مكانها (٪ من الشاشة)، حجمها، عمقها (للـ parallax) ولفّتها
// mx/my: مكانها على الموبايل (حوالين القوس اللي تحت)
const BARS = [
  { img: "dark-nuts", x: 50, y: 14, mx: 10, my: 46, w: 9, z: 1.2, r: -18 },
  { img: "milk-front", x: 91, y: 12, mx: 90, my: 44, w: 8, z: 0.7, r: 22 },
  { img: "white-nuts", x: 49, y: 66, mx: 12, my: 84, w: 10, z: 1.5, r: 14 },
  { img: "dark-front", x: 90, y: 62, mx: 90, my: 80, w: 9, z: 1.1, r: -26 },
  { img: "milk-nuts", x: 64, y: 92, mx: 56, my: 99, w: 7, z: 0.6, r: 38 },
  { img: "white-front", x: 80, y: 2, mx: 72, my: 37, w: 6, z: 0.5, r: -40 },
];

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
  const { t, lang } = useSettings();
  const rootRef = useRef(null);
  const chapters = t("story.chapters");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const stage = root.querySelector(".lux-stage");
    const copies = root.querySelectorAll(".lux-copy");
    const photos = root.querySelectorAll(".lux-photo");
    const bars = root.querySelectorAll(".lux-bar");
    const dots = root.querySelectorAll(".lux-nav button");
    const nav = document.querySelector(".navbar");
    let frame = 0;

    const update = () => {
      frame = 0;
      const navH = nav ? nav.offsetHeight : 70;
      root.style.setProperty("--nav-h", `${navH}px`);
      const rect = root.getBoundingClientRect();
      const run = rect.height - (window.innerHeight - navH);
      const p = run > 0 ? clamp((navH - rect.top) / run) : 0;
      const pos = p * CHAPTERS; // 0 → 4
      const mobile = window.innerWidth <= 860;
      const rtl = document.documentElement.dir === "rtl";

      // شكل الصورة: شاشة كاملة ← قوس
      const k = ramp(pos, 0.55, 1.05);
      // على الموبايل القوس بينزل شوي بالفصل الأخير عشان يوسع الزر فوقه
      const arch = mobile
        ? { top: mix(40, 53, ramp(pos, 2.6, 3.0)), side: 9, far: 9, bottom: 5 }
        : { top: 11, side: 8, far: 54, bottom: 9 };
      const near = mix(0, arch.side, k);
      const far = mix(0, arch.far, k);
      stage.style.setProperty("--f-top", `${mix(0, arch.top, k)}%`);
      stage.style.setProperty("--f-bottom", `${mix(0, arch.bottom, k)}%`);
      stage.style.setProperty("--f-left", `${rtl ? near : far}%`);
      stage.style.setProperty("--f-right", `${rtl ? far : near}%`);
      stage.style.setProperty("--f-round", `${mix(0, mobile ? 46 : 50, k)}vw`);
      stage.style.setProperty("--k", k.toFixed(4));
      stage.style.setProperty("--p", p.toFixed(4));

      // الصور بتتبدّل
      const op = [
        1 - ramp(pos, 1.6, 2.05),
        ramp(pos, 1.6, 2.05) * (1 - ramp(pos, 2.6, 3.05)),
        ramp(pos, 2.6, 3.05),
      ];
      const local = [pos / 2, pos - 1.6, pos - 2.6];
      photos.forEach((el, i) => {
        el.style.opacity = op[i].toFixed(4);
        el.style.setProperty("--zoom", (1.14 - clamp(local[i], 0, 1.4) * 0.1).toFixed(4));
      });

      // الألواح: بتطلع بالفصل 1، بتطير مع السكرول، وبتروح قبل الفصل 3
      const barVis = ramp(pos, 0.7, 1.15) * (1 - ramp(pos, 2.5, 2.9));
      bars.forEach((el) => {
        const z = Number(el.dataset.z);
        const drift = (pos - 1.8) * (mobile ? -6 : -18) * z;
        const spread = (1 - ramp(pos, 0.7, 1.3)) * 30 * z;
        el.style.opacity = barVis.toFixed(4);
        el.style.setProperty("--y", `${(drift + spread).toFixed(2)}vh`);
        el.style.setProperty("--rot", `${((pos - 1.5) * 14 * z).toFixed(2)}deg`);
        el.style.visibility = barVis > 0.01 ? "visible" : "hidden";
      });

      // الكلام: كل فصل بيدخل كلمة كلمة وبيطلع لفوق
      copies.forEach((el) => {
        const i = Number(el.dataset.ch);
        const u = pos - i;
        const fadeIn = i === 0 ? 1 : clamp((u + 0.02) / 0.14);
        const fadeOut = i === CHAPTERS - 1 ? 1 : clamp((0.85 - u) / 0.12);
        const vis = Math.min(fadeIn, fadeOut);
        const enter = i === 0 ? 1 : clamp((u + 0.05) / 0.4);
        el.style.setProperty("--vis", vis.toFixed(4));
        el.style.setProperty("--in", enter.toFixed(4));
        el.style.setProperty("--out", (1 - fadeOut).toFixed(4));
        el.style.visibility = vis > 0.01 ? "visible" : "hidden";
        el.toggleAttribute("inert", vis < 0.6);
      });

      const active = clamp(Math.floor(pos), 0, CHAPTERS - 1);
      dots.forEach((d, i) => d.classList.toggle("active", i === active));
      root.style.setProperty("--bar-fill", ((pos + 0.0001) / CHAPTERS).toFixed(4));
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
  }, [lang]);

  // النقاط بتوديك على نص الفصل
  const goTo = (i) => {
    const root = rootRef.current;
    const navH = document.querySelector(".navbar")?.offsetHeight || 70;
    const run = root.offsetHeight - (window.innerHeight - navH);
    const top = root.getBoundingClientRect().top + window.scrollY - navH;
    window.scrollTo({ top: top + (run * (i === 0 ? 0 : i + 0.4)) / CHAPTERS, behavior: "smooth" });
  };

  const labels = [t("home.tag"), ...chapters.map((c) => c.eyebrow)];

  return (
    <section className="lux" ref={rootRef} aria-label={t("story.label")}>
      <div className="lux-stage">
        {/* الصورة: بتتشكّل من شاشة كاملة لقوس وبالعكس */}
        <div className="lux-frame" aria-hidden="true">
          {PHOTOS.map((ph, i) => (
            <img
              key={ph.src}
              className="lux-photo"
              src={ph.src}
              alt=""
              style={{ objectPosition: ph.pos }}
              fetchPriority={i === 0 ? "high" : "low"}
              loading={i === 0 ? "eager" : "lazy"}
            />
          ))}
          <span className="lux-scrim"></span>
        </div>
        <span className="lux-arch-line" aria-hidden="true"></span>

        {/* ألواح جوبا الطايرة */}
        <div className="lux-bars" aria-hidden="true">
          {BARS.map((b) => (
            <img
              key={b.img}
              className="lux-bar"
              src={`/images/story/bar-${b.img}.webp`}
              alt=""
              loading="lazy"
              data-z={b.z}
              style={{ "--x": `${b.x}%`, "--top": `${b.y}%`, "--mx": `${b.mx}%`, "--my": `${b.my}%`, "--bw": `${b.w}vw`, "--r": `${b.r}deg`, "--z": b.z }}
            />
          ))}
        </div>

        <span className="lux-grain" aria-hidden="true"></span>

        {/* الفصل 0: العنوان الرئيسي */}
        <div className="lux-copy lux-copy--intro" data-ch="0">
          <span className="lux-eyebrow">{t("home.tag")}</span>
          <h1>
            <span className="line"><Words text={t("home.title1")} /></span>
            <em className="line"><Words text={t("home.title2")} /></em>
          </h1>
          <span className="lux-rule"></span>
          <p>{t("home.text")}</p>
          <button className="lux-btn" onClick={() => navigate("/occasion")}>
            <span>{t("home.cta")}</span>
            <Arrow />
          </button>
        </div>

        {/* الفصول 1-3 */}
        {chapters.map((c, i) => (
          <div
            className={`lux-copy lux-copy--ch ${i === chapters.length - 1 ? "lux-copy--final" : ""}`}
            data-ch={i + 1}
            key={i}
          >
            <span className="lux-eyebrow">
              <b>0{i + 1}</b>
              {c.eyebrow}
            </span>
            <h2>
              <Words text={c.title} />
            </h2>
            <span className="lux-rule"></span>
            <p>{c.text}</p>
            {i === chapters.length - 1 && (
              <button className="lux-btn" onClick={() => navigate("/occasion")}>
                <span>{t("story.cta")}</span>
                <Arrow />
              </button>
            )}
          </div>
        ))}

        {/* مؤشر الفصول */}
        <nav className="lux-nav" aria-label={t("story.label")}>
          <span className="lux-nav-track"><i></i></span>
          {labels.map((l, i) => (
            <button key={i} onClick={() => goTo(i)} aria-label={l}>
              <span>0{i}</span>
            </button>
          ))}
        </nav>

        <div className="lux-hint" aria-hidden="true">
          <span>{t("story.scroll")}</span>
          <i></i>
        </div>
      </div>
    </section>
  );
}
