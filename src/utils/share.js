// بما إنه ما في سيرفر، بنحط البيانات جوا الرابط نفسه
// JSON -> UTF-8 -> base64 (آمن للروابط)، وبيدعم العربي والإيموجي

export function encodeData(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeData(str) {
  try {
    const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

// رابط كامل لصفحة معيّنة مع البيانات
export const shareUrl = (path, obj) =>
  `${window.location.origin}${path}?d=${encodeData(obj)}`;
