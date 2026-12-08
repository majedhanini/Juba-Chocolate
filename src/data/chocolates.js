export const types = ["Dark", "Milk", "White"];
export const flavors = ["Hazelnut", "Almond"];
export const allergens = ["Nuts", "Lactose"];

// منتجات جوبا: ألواح مكسرات 80 غ
// كل لوح إله وجهين: الخلفي عليه مكسرات (image) والأمامي سادة (imageFront)
// occasions: "all" يعني بينفع لكل المناسبات
// ⚠️ الأسعار مؤقتة لحد ما توصل الأسعار الحقيقية
export const chocolates = [
  {
    id: 101,
    name: "Dark Nut Bar",
    type: "Dark",
    weight: 80,
    flavors: ["Hazelnut", "Almond"],
    allergens: ["Nuts"],
    sweetness: 1,
    price: 5.0,
    occasions: "all",
    image: "/images/bars/dark-nuts.jpg",
    imageFront: "/images/bars/dark-front.jpg",
  },
  {
    id: 102,
    name: "Milk Nut Bar",
    type: "Milk",
    weight: 80,
    flavors: ["Hazelnut", "Almond"],
    allergens: ["Nuts", "Lactose"],
    sweetness: 3,
    price: 5.0,
    occasions: "all",
    image: "/images/bars/milk-nuts.jpg",
    imageFront: "/images/bars/milk-front.jpg",
  },
  {
    id: 103,
    name: "White Nut Bar",
    type: "White",
    weight: 80,
    flavors: ["Hazelnut", "Almond"],
    allergens: ["Nuts", "Lactose"],
    sweetness: 4,
    price: 5.0,
    occasions: "all",
    image: "/images/bars/white-nuts.jpg",
    imageFront: "/images/bars/white-front.jpg",
  },
];
