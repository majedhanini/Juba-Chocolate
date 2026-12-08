import "./GiftWrap.css";

// زينة فوق العلبة حسب المناسبة
const toppers = {
  // قبعة تخرج مع شرّابة
  cap: (
    <svg viewBox="0 0 120 80">
      <path d="M60 8 L112 28 L60 48 L8 28 Z" fill="#14303b" />
      <path d="M60 8 L112 28 L60 48 L8 28 Z" fill="url(#tShine)" />
      <path d="M32 38 V54 C46 64 74 64 88 54 V38 L60 48 Z" fill="#0f2128" />
      <path
        d="M96 31 V58"
        stroke="#c9a96e"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M92 58 h8 l-2 12 h-4 z" fill="#c9a96e" />
      <circle cx="60" cy="28" r="3.4" fill="#c9a96e" />
      <defs>
        <linearGradient id="tShine" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.18" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  ),
  // بالونات عيد ميلاد
  balloons: (
    <svg viewBox="0 0 120 110">
      <path
        d="M40 58 Q46 80 58 104"
        stroke="#9a8a7a"
        strokeWidth="1.2"
        fill="none"
      />
      <path
        d="M80 50 Q72 78 62 104"
        stroke="#9a8a7a"
        strokeWidth="1.2"
        fill="none"
      />
      <path
        d="M60 44 Q60 74 60 104"
        stroke="#9a8a7a"
        strokeWidth="1.2"
        fill="none"
      />
      <ellipse cx="38" cy="38" rx="17" ry="21" fill="#c9a96e" />
      <ellipse cx="82" cy="32" rx="17" ry="21" fill="#f5ebdd" />
      <ellipse cx="60" cy="24" rx="18" ry="22" fill="#782c42" />
      <ellipse cx="54" cy="16" rx="5" ry="7" fill="#fff" opacity="0.25" />
      <ellipse cx="33" cy="30" rx="4" ry="6" fill="#fff" opacity="0.3" />
      <ellipse cx="77" cy="24" rx="4" ry="6" fill="#fff" opacity="0.5" />
    </svg>
  ),
  // قلب للذكرى السنوية
  heart: (
    <svg viewBox="0 0 120 90">
      <path
        d="M60 82 C24 58 18 34 32 22 C44 12 56 18 60 30 C64 18 76 12 88 22 C102 34 96 58 60 82 Z"
        fill="#d8a48f"
      />
      <path
        d="M40 30 C44 24 50 24 52 28"
        stroke="#fff"
        strokeOpacity="0.45"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  ),
  // هلال ونجوم للمواليد
  moon: (
    <svg viewBox="0 0 120 90">
      <path d="M70 12 A34 34 0 1 0 98 66 A27 27 0 1 1 70 12 Z" fill="#a9c6dc" />
      <path
        d="M30 18 l3 6.4 7 .8-5.2 4.6 1.5 6.8L30 33l-6.3 3.6 1.5-6.8L20 25.2l7-.8z"
        fill="#efbfcb"
      />
      <circle cx="98" cy="20" r="3" fill="#c9a96e" />
      <circle cx="22" cy="60" r="2.4" fill="#c9a96e" />
    </svg>
  ),
  // وردة لزيارة المريض
  flower: (
    <svg viewBox="0 0 120 100">
      <path
        d="M60 52 Q58 76 62 98"
        stroke="#557260"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M61 78 C72 70 82 72 86 76 C78 84 68 84 61 78 Z" fill="#8aa792" />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse
          key={a}
          cx="60"
          cy="24"
          rx="11"
          ry="17"
          fill="#f5ebdd"
          transform={`rotate(${a} 60 40)`}
        />
      ))}
      <circle cx="60" cy="40" r="8" fill="#c9a96e" />
    </svg>
  ),
  // لمعات للأفراح
  sparkles: (
    <svg viewBox="0 0 120 90">
      <path
        d="M60 6 Q63 34 88 38 Q63 42 60 70 Q57 42 32 38 Q57 34 60 6 Z"
        fill="#c9a96e"
      />
      <path
        d="M96 10 Q97.5 20 106 22 Q97.5 24 96 34 Q94.5 24 86 22 Q94.5 20 96 10 Z"
        fill="#e3c992"
      />
      <path
        d="M22 48 Q23 56 30 57 Q23 58 22 66 Q21 58 14 57 Q21 56 22 48 Z"
        fill="#e3c992"
      />
    </svg>
  ),
};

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
          {toppers[theme.topper]}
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
