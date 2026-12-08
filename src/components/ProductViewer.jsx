import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, ZoomIn, ZoomOut, RotateCcw, Move3d } from "lucide-react";
import { useSettings } from "../settings/context";
import "./ProductViewer.css";

const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

// عارض المنتج: سحب لتحريك الصورة بشكل ثلاثي الأبعاد، وتكبير.
// لو المنتج إله صور من كل الزوايا (spin)، السحب بيلف المنتج 360 درجة.
export default function ProductViewer({
  title,
  views,
  start = 0,
  spin,
  onClose,
}) {
  const { t } = useSettings();
  const [view, setView] = useState(start);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [frame, setFrame] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [touched, setTouched] = useState(false);
  const drag = useRef(null);
  const closeRef = useRef(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, []);

  const frames = spin?.length ? spin : null;
  const nudge = (dir) => {
    setTouched(true);
    if (frames) setFrame((f) => (f + dir + frames.length) % frames.length);
    else setTilt((p) => ({ ...p, y: clamp(p.y + dir * 10, -40, 40) }));
  };

  const onDown = (e) => {
    setTouched(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, tilt, frame };
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (frames) {
      // كل 12 بكسل سحب = صورة وحدة
      const step = Math.round(dx / 12);
      setFrame(
        (((d.frame - step) % frames.length) + frames.length) % frames.length,
      );
    } else {
      setTilt({
        x: clamp(d.tilt.x - dy * 0.25, -28, 28),
        y: clamp(d.tilt.y + dx * 0.3, -40, 40),
      });
    }
  };
  const onUp = () => (drag.current = null);
  const onWheel = (e) =>
    setZoom((z) => clamp(z + (e.deltaY < 0 ? 0.15 : -0.15), 1, 2.5));
  const reset = () => {
    setTilt({ x: 0, y: 0 });
    setZoom(1);
    setFrame(0);
  };

  const src = frames ? frames[frame] : views[view];

  // بنرسمه بآخر الصفحة عشان ما يتأثر بحركة الكرت
  return createPortal(
    <div
      className="pv-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="pv" role="dialog" aria-modal="true" aria-label={title}>
        <header className="pv-head">
          <h3>{title}</h3>
          <button
            ref={closeRef}
            type="button"
            className="pv-icon"
            onClick={onClose}
            aria-label={t("viewer.close")}
          >
            <X size={18} />
          </button>
        </header>

        <div
          className={`pv-stage ${touched ? "" : "idle"}`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onWheel={onWheel}
          onDoubleClick={reset}
          tabIndex={0}
          aria-label={frames ? t("viewer.hintSpin") : t("viewer.hint")}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") nudge(-1);
            if (e.key === "ArrowRight") nudge(1);
          }}
        >
          <div
            className="pv-plane"
            style={{
              transform: `scale(${zoom}) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            }}
          >
            <img src={src} alt={title} draggable="false" />
            {!frames && (
              <span
                className="pv-shine"
                style={{
                  background: `linear-gradient(${105 + tilt.y}deg, transparent 35%, rgba(255,255,255,${
                    0.08 + Math.abs(tilt.y) / 260
                  }) 50%, transparent 65%)`,
                }}
              ></span>
            )}
          </div>
          {!touched && (
            <span className="pv-hint">
              <Move3d size={16} aria-hidden="true" />
              {frames ? t("viewer.hintSpin") : t("viewer.hint")}
            </span>
          )}
        </div>

        <div className="pv-tools">
          {!frames && views.length > 1 && (
            <div className="pv-views">
              {views.map((v, i) => (
                <button
                  key={v}
                  type="button"
                  className={i === view ? "on" : ""}
                  style={{ backgroundImage: `url(${v})` }}
                  onClick={() => setView(i)}
                  aria-label={t("viewer.view", { n: i + 1 })}
                  aria-pressed={i === view}
                ></button>
              ))}
            </div>
          )}
          <div className="pv-buttons">
            <button
              type="button"
              className="pv-icon"
              onClick={() => setZoom((z) => clamp(z - 0.25, 1, 2.5))}
              aria-label={t("viewer.zoomOut")}
            >
              <ZoomOut size={18} />
            </button>
            <button
              type="button"
              className="pv-icon"
              onClick={() => setZoom((z) => clamp(z + 0.25, 1, 2.5))}
              aria-label={t("viewer.zoomIn")}
            >
              <ZoomIn size={18} />
            </button>
            <button
              type="button"
              className="pv-icon"
              onClick={reset}
              aria-label={t("viewer.reset")}
            >
              <RotateCcw size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
