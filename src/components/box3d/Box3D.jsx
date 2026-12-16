import { useEffect, useRef, useState } from "react";
import { useSettings } from "../../settings/context";
import "./Box3D.css";

// علبة جوبا 3D بتلف وبتنسحب، وبتتعبّى حسب الوزن. لحد ما يتحمّل three.js (أو لو ما في WebGL) بتطلع صورة العلبة
export default function Box3D({ size, fill = 0, picks, preview = null, fallback, label, children }) {
  const { theme } = useSettings();
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const viewerRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const latest = useRef({ size, fill, theme, picks, preview });
  useEffect(() => {
    latest.current = { size, fill, theme, picks, preview };
  });

  useEffect(() => {
    let alive = true;
    let io, ro;
    import("./boxViewer.js")
      .then(({ createBoxViewer }) => {
        if (!alive) return;
        try {
          const v = createBoxViewer(canvasRef.current, { size: latest.current.size });
          viewerRef.current = v;
          v.setPicks(latest.current.picks);
          v.setFill(latest.current.fill);
          v.setPreview(latest.current.preview);
          v.setTheme(latest.current.theme === "dark");
          const fit = () => {
            const r = wrapRef.current.getBoundingClientRect();
            if (r.width > 0) v.resize(r.width, r.height);
          };
          fit();
          ro = new ResizeObserver(fit);
          ro.observe(wrapRef.current);
          // بيرسم بس وهو ظاهر عالشاشة
          io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.start() : v.stop()));
          io.observe(wrapRef.current);
          setReady(true);
        } catch {
          setFailed(true);
        }
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
      io?.disconnect();
      ro?.disconnect();
      viewerRef.current?.dispose();
      viewerRef.current = null;
    };
  }, []);

  useEffect(() => viewerRef.current?.setSize(size), [size]);
  useEffect(() => viewerRef.current?.setFill(fill), [fill]);
  useEffect(() => viewerRef.current?.setTheme(theme === "dark"), [theme]);
  // بنقارن بالقيمة مش بالمرجع عشان ما نعيد التلبيس كل رندر
  const picksKey = JSON.stringify(picks || []);
  const previewKey = JSON.stringify(preview);
  useEffect(() => viewerRef.current?.setPicks(JSON.parse(picksKey)), [picksKey]);
  useEffect(() => viewerRef.current?.setPreview(JSON.parse(previewKey)), [previewKey]);

  return (
    <div ref={wrapRef} className={`box3d ${ready ? "ready" : ""} ${failed ? "failed" : ""}`}>
      {!ready && fallback && <img className="box3d-fallback" src={fallback} alt={label} />}
      <canvas ref={canvasRef} role="img" aria-label={label} />
      {children}
    </div>
  );
}
