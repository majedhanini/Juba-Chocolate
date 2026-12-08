import Topper from "./Topper";
import "./GiftWrap.css";

// علبة هدية مغلّفة حسب المناسبة (لون + نقشة + شريطة + زينة)
export default function GiftWrap({ theme, ribbon }) {
  return (
    <div
      className={`gw gw-${theme.id.replace(/\s+/g, "-").toLowerCase()}`}
      style={{
        "--box1": theme.box[0],
        "--box2": theme.box[1],
        "--pattern": theme.pattern,
        "--ribbon": ribbon,
      }}
    >
      {theme.topper && (
        <span className="gw-topper" key={theme.topper}>
          <Topper type={theme.topper} />
        </span>
      )}
      <span className="gw-bow">
        <span></span>
        <span></span>
        <i></i>
      </span>
      <span className="gw-lid"></span>
      <span className="gw-body"></span>
      <span className="gw-tag">J</span>
      <span className="gw-shadow"></span>
    </div>
  );
}
