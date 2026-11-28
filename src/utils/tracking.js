// تتبع الطلب (تجريبي): ما في سيرفر، فالمراحل بتتقدم مع الوقت من لحظة الطلب
export const STAGES = ["Preparing", "Wrapping", "OnTheWay", "Delivered"];

// بعد كم دقيقة بتبدأ كل مرحلة
const STARTS_AT = [0, 2, 5, 10];

export function getStage(order, now) {
  if (!order.createdAt) return STAGES.length - 1; // طلبات قديمة = وصلت
  const minutes = (now - order.createdAt) / 60000;
  let stage = 0;
  STARTS_AT.forEach((m, i) => {
    if (minutes >= m) stage = i;
  });
  return stage;
}
