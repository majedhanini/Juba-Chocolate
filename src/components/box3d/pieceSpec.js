// شكل ولون كل شوكولاتة جوّا العلبة الـ 3D (بدون three.js عشان الصفحة ما تستناه)
const MAT = { Dark: "dark", Milk: "milk", White: "white" };
const FOILS = ["foilNavy", "foilSilver", "foilRed", "foil"];
const hash = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

export function pieceSpec(item) {
  const mat = MAT[item.type] || "milk";
  switch (item.category) {
    case "Bars":
      return { shape: "bar", mat };
    case "Dates":
      return { shape: "date", mat: item.type === "Milk" ? "milk" : item.type === "White" ? "white" : "date" };
    case "Thins":
      return { shape: "thin", mat };
    case "Raisins":
      return { shape: "round", mat };
    case "Spoons":
      return { shape: "dome", mat };
    case "Printed":
      return { shape: "square", mat: "white" };
    case "Pieces":
      return { shape: "wrapped", mat: FOILS[hash(item.id) % FOILS.length] };
    default:
      return { shape: "square", mat };
  }
}
