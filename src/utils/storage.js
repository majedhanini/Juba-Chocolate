// مكان واحد لكل التخزين عشان ما نغلط بين session و local
// مراحل الرحلة (مؤقتة): بتنمسح لما تسكر التاب
// الطلبات المكتملة بس (juba-orders) بتنحفظ للأبد في localStorage

export const KEYS = {
  occasion: "juba-occasion",
  preferences: "juba-preferences",
  box: "juba-box",
  cart: "juba-cart",
  lastOrder: "juba-last-order",
  orders: "juba-orders",
  prefill: "juba-prefill", // اقتراح من العجلة أو الاختبار لصفحة التفضيلات
};

const read = (store, key, fallback) => {
  const raw = store.getItem(key);
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return raw; // قيمة نصية عادية زي "Birthday"
  }
};

// sessionStorage: مراحل الرحلة
export const getStep = (key, fallback = null) =>
  read(sessionStorage, key, fallback);
export const setStep = (key, value) =>
  sessionStorage.setItem(
    key,
    typeof value === "string" ? value : JSON.stringify(value),
  );
export const removeStep = (...keys) =>
  keys.forEach((k) => sessionStorage.removeItem(k));
export const hasStep = (key) => sessionStorage.getItem(key) !== null;

// localStorage: الطلبات المكتملة
export const getOrders = () => read(localStorage, KEYS.orders, []);
export const saveOrders = (orders) =>
  localStorage.setItem(KEYS.orders, JSON.stringify(orders));
