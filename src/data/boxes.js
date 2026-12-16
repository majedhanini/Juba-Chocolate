// أحجام العلب بالوزن (غرام) + صورة العلبة الحقيقية
// size = الوزن بالغرام (كان عدد القطع قبل)
// ⚠️ سعر العلبة (base) مؤقت لحد ما توصل الأسعار الحقيقية
export const boxSizes = [
  { size: 250, label: "Small", base: 5, image: "/images/boxes/box-250.webp", render: "/images/boxes/box-250-3d.webp" },
  { size: 500, label: "Medium", base: 7, image: "/images/boxes/box-500.webp", render: "/images/boxes/box-500-3d.webp" },
  { size: 1000, label: "Large", base: 10, image: "/images/boxes/box-1000.webp", render: "/images/boxes/box-1000-3d.webp" },
];

// العلبة بتعتبر "مليانة" لما يضل أقل من هيك (لأن أوزان القطع مختلفة)
export const BOX_TOLERANCE = 10;

export const findBox = (size) => boxSizes.find((b) => b.size === size);

// "250 غ" / "1 كغ"
export const boxWeight = (size, t) =>
  size >= 1000 ? t("recs.kilos", { n: size / 1000 }) : t("recs.grams", { n: size });

// وزن القطعة بالعلبة. القطع اللي وزنها مش مسجّل (التمر، الحليب الكبير)
// بنحسبها تقريباً 15 غ لحد ما يوصل الوزن الحقيقي
export const pieceWeight = (c) => (c?.weight > 0 ? c.weight : c ? 15 : 0);
