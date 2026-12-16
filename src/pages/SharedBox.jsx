import { useNavigate, useSearchParams } from "react-router-dom";
import { decodeData } from "../utils/share";
import { chocolates } from "../data/chocolates";
import { ribbons } from "../data/ribbons";
import { findBox, boxWeight } from "../data/boxes";
import { useSettings } from "../settings/context";
import Arrow from "../components/Arrow";
import "./SharedBox.css";

// عرض للقراءة بس للعلبة اللي انبعتت بالرابط
export default function SharedBox() {
  const navigate = useNavigate();
  const { t, tv } = useSettings();
  const [params] = useSearchParams();
  const box = decodeData(params.get("d") || "");

  const valid = box && Array.isArray(box.pieces) && box.size;
  if (!valid) {
    return (
      <section className="shared">
        <p className="sh-invalid">{t("share.invalid")}</p>
        <button className="sh-cta" onClick={() => navigate("/occasion")}>
          {t("share.cta")} <Arrow />
        </button>
      </section>
    );
  }

  const find = (id) => chocolates.find((c) => c.id === id);
  const ribbon = ribbons.find((r) => r.name === box.ribbon);
  // العلب الجديدة بالوزن إلها صورة؛ الروابط القديمة (بعدد القطع) بتضل بالشبكة
  const kind = findBox(box.size);
  // نجمع القطع المتشابهة
  const counts = box.pieces.reduce((acc, id) => {
    acc[id] = (acc[id] || 0) + 1;
    return acc;
  }, {});

  return (
    <section className="shared">
      <header className="sh-head">
        <span className="sh-tag">
          {box.occasion ? tv(box.occasion) : t("share.tag")}
        </span>
        <h1>
          {t("share.title1")}
          <em>{t("share.title2")}</em>
        </h1>
        <p>{t("share.sub", { n: kind ? boxWeight(box.size, t) : `${box.size} ${t("cart.pcs")}` })}</p>
      </header>

      <div className="sh-layout">
        <div
          className="sh-box"
          style={{ "--ribbon": ribbon?.color || "#D9C3AA" }}
        >
          {kind ? (
            <img className="sh-photo" src={kind.image} alt="" />
          ) : (
          <div className={`box-grid size-${box.size}`}>
            {Array.from({ length: box.size }).map((_, i) => {
              const c = find(box.pieces[i]);
              return (
                <span
                  key={i}
                  className={`slot ${c ? "filled " + c.type.toLowerCase() : ""}`}
                  style={{ animationDelay: `${0.3 + i * 0.06}s` }}
                  title={c ? tv(c.name) : ""}
                ></span>
              );
            })}
          </div>
          )}
          {ribbon && (
            <span className="sh-ribbon">
              <i></i> {t("share.ribbon", { x: tv(ribbon.name) })}
            </span>
          )}
        </div>

        <div className="sh-list">
          <h3>{t("share.inside")}</h3>
          {Object.entries(counts).map(([id, qty]) => {
            const c = find(Number(id));
            if (!c) return null;
            return (
              <div key={id} className="sh-row">
                <span className={`sh-dot ${c.type.toLowerCase()}`}></span>
                <span className="sh-name">{tv(c.name)}</span>
                <span className="sh-qty">×{qty}</span>
              </div>
            );
          })}
          <button className="sh-cta" onClick={() => navigate("/occasion")}>
            {t("share.cta")} <Arrow />
          </button>
        </div>
      </div>
    </section>
  );
}
