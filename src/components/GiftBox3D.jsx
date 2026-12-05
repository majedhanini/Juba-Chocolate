import { useState } from "react";
import "./GiftBox3D.css";

// علبة هدية ثلاثية الأبعاد: بتنزل، بتهتز، الغطا بيفتح،
// الشوكولاتة بتبين جوا، والرسالة بتطلع منها لفوق
export default function GiftBox3D({
  ribbon = "#D9C3AA",
  to,
  message,
  sign,
  hint,
  hero = false, // نسخة الصفحة الرئيسية: علبة أكبر بدون رسالة
}) {
  const [play, setPlay] = useState(0); // كل ما يتغير بنعيد الحركة

  return (
    <div className={`gift3d-wrap${hero ? " is-hero" : ""}`}>
      <button
        key={play}
        type="button"
        className="gift3d-scene"
        style={{ "--ribbon": ribbon }}
        onClick={() => setPlay(play + 1)}
        aria-label={hint}
        title={hint}
      >
        <span className="gift3d-glow"></span>
        <span className="gift3d-shadow"></span>

        <span className="gift3d-drop">
          <span className="gift3d">
            {/* جوانب العلبة */}
            <span className="g-face g-front"></span>
            <span className="g-face g-back"></span>
            <span className="g-face g-left"></span>
            <span className="g-face g-right"></span>
            <span className="g-face g-bottom">
              {/* الشوكولاتة جوا */}
              {Array.from({ length: 9 }).map((_, i) => (
                <span key={i} className="g-truffle" style={{ "--i": i }}></span>
              ))}
            </span>

            {/* الغطا: بيلف حوالين الطرف الخلفي */}
            <span className="g-hinge">
              <span className="g-lid">
                <span className="g-skirt g-skirt-front"></span>
                <span className="g-skirt g-skirt-left"></span>
                <span className="g-skirt g-skirt-right"></span>
                <span className="g-bow">
                  <span></span>
                  <span></span>
                </span>
              </span>
            </span>
          </span>
        </span>

        {/* لمعات بتطلع لما يفتح */}
        <span className="gift3d-burst">
          {Array.from({ length: 10 }).map((_, i) => (
            <span key={i} style={{ "--i": i }}></span>
          ))}
        </span>

        {/* الرسالة بتطلع من العلبة */}
        {!hero && (
          <span className="gift3d-note">
            {to && <span className="gn-to">{to}</span>}
            <span className="gn-msg">{message}</span>
            <span className="gn-sign">{sign}</span>
          </span>
        )}
      </button>
      {!hero && <p className="gift3d-hint">{hint}</p>}
    </div>
  );
}
