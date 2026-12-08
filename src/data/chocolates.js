export const types = ["Dark", "Milk", "White"];
export const flavors = ["Hazelnut", "Almond", "Coconut", "Mint"];
export const categories = [
  "Bars",
  "Dates",
  "Printed",
  "Spoons",
  "Raisins",
  "Thins",
  "Pieces",
];

// جمل جاهزة للحلوى المطبوعة (الزبون بيقدر يكتب غيرها)
export const printIdeas = {
  Graduation: ["وتحقق ما كان بالأمس حلماً", "مبارك التخرج", "Congrats Grad"],
  default: ["فلسطين", "غزة", "نابلس", "زعتر وزيت", "Happy Birthday"],
};
export const allergens = ["Nuts", "Lactose"];

// منتجات جوبا: ألواح مكسرات 80 غ + تمر مغطّس بالشوكولاتة
// كل لوح إله وجهين: الخلفي عليه مكسرات (image) والأمامي سادة (imageFront)
// occasions: "all" يعني بينفع لكل المناسبات
// ⚠️ الأسعار مؤقتة لحد ما توصل الأسعار الحقيقية
export const chocolates = [
  {
    id: 101,
    name: "Dark Nut Bar",
    category: "Bars",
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
    category: "Bars",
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
    category: "Bars",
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
  // تمر مغطّس بالشوكولاتة (قطع للعلبة)
  {
    id: 201,
    name: "Almond-Stuffed Milk Date",
    category: "Dates",
    type: "Milk",
    flavors: ["Almond"],
    allergens: ["Nuts", "Lactose"],
    sweetness: 3,
    price: 1.5,
    occasions: "all",
    image: "/images/dates/milk-almond.jpg",
  },
  {
    id: 202,
    name: "White Chocolate Date",
    category: "Dates",
    type: "White",
    flavors: [],
    allergens: ["Lactose"],
    sweetness: 4,
    price: 1.5,
    occasions: "all",
    image: "/images/dates/white.jpg",
  },
  {
    id: 203,
    name: "Almond Milk Date with Coconut",
    category: "Dates",
    type: "Milk",
    flavors: ["Almond", "Coconut"],
    allergens: ["Nuts", "Lactose"],
    sweetness: 3,
    price: 1.5,
    occasions: "all",
    image: "/images/dates/milk-coconut.jpg",
  },
  {
    id: 204,
    name: "Dark Chocolate Date",
    category: "Dates",
    type: "Dark",
    flavors: [],
    allergens: [],
    sweetness: 2,
    price: 1.5,
    occasions: "all",
    image: "/images/dates/dark.jpg",
  },
  // حلوى مطبوعة 23 غ: أربع أشكال، وعليها الكلمة أو الجملة اللي بدك ياها
  // designs: تصاميم جاهزة للعرض، occasion "Graduation" بيطلع أول بالتخرج
  ...[
    [
      "Round",
      301,
      ["round-graduation", "Graduation"],
      ["round-nablus"],
      ["round-birthday"],
    ],
    ["Rectangle", 302, ["rect-graduation", "Graduation"], ["rect-palestine"]],
    ["Square", 303, ["square-zaatar"]],
    ["Cube", 304, ["cube-palestine"], ["cube-gaza"]],
  ].map(([shape, id, ...designs]) => ({
    id,
    name: `${shape} Printed Chocolate`,
    category: "Printed",
    shape,
    type: "White",
    weight: 23,
    flavors: [],
    allergens: ["Lactose"],
    sweetness: 4,
    price: 2.0,
    occasions: "all",
    printable: true,
    designs: designs.map(([file, occasion]) => ({
      image: `/images/printed/${file}.jpg`,
      occasion,
    })),
    image: `/images/printed/${designs[0][0]}.jpg`,
  })),
  // ملاعق شوكولاتة 25 غ (حليب، داكنة، بيضاء)
  ...[
    ["Milk", 401, ["trio"]],
    ["Dark", 402, ["trio"]],
    ["White", 403, ["white", "trio"]],
  ].map(([type, id, files]) => ({
    id,
    name: `${type} Chocolate Spoon`,
    category: "Spoons",
    type,
    weight: 25,
    flavors: [],
    allergens: type === "Dark" ? [] : ["Lactose"],
    sweetness: type === "Dark" ? 1 : type === "Milk" ? 3 : 4,
    price: 2.0,
    occasions: "all",
    image: `/images/spoons/${files[0]}.jpg`,
    designs: files.map((f) => ({ image: `/images/spoons/${f}.jpg` })),
  })),
  // زبيب بالحليب 11 غ (ملفوف بورق فضي)
  // ⚠️ السعر مؤقت
  {
    id: 501,
    name: "Milk Chocolate Raisins",
    category: "Raisins",
    type: "Milk",
    weight: 11,
    flavors: [],
    allergens: ["Lactose"],
    sweetness: 3,
    price: 1.0,
    occasions: "all",
    image: "/images/raisins/milk.jpg",
  },
  // رقائق 6 غ، كل نكهة بلون غلاف (حليب أزرق، داكنة بني، بيضاء بيج، نعنع فضي، دبل دارك خمري)
  // ⚠️ السعر مؤقت
  ...[
    [601, "Milk Thin", "Milk", "milk", []],
    [602, "Dark Thin", "Dark", "dark", []],
    [603, "White Thin", "White", "white", []],
    [604, "Mint Thin", "Dark", "mint", ["Mint"]],
    [605, "Double Dark Thin", "Dark", "double-dark", []],
  ].map(([id, name, type, file, flavors]) => ({
    id,
    name,
    category: "Thins",
    type,
    weight: 6,
    flavors,
    allergens: type === "Dark" ? [] : ["Lactose"],
    sweetness:
      file === "double-dark"
        ? 0
        : type === "Dark"
          ? 1
          : type === "Milk"
            ? 3
            : 4,
    price: 0.75,
    occasions: "all",
    image: `/images/thins/${file}.jpg`,
  })),
  // قطع ملفوفة بنكهات
  // occasions: "all" لكل المناسبات، أو قائمة مناسبات محددة (تخرّج، مواليد)
  // ⚠️ الأسعار مؤقتة
  ...[
    [
      701,
      "Nutella Piece",
      "Milk",
      17,
      ["Hazelnut"],
      ["Nuts", "Lactose"],
      "all",
      "nutella",
    ],
    [
      702,
      "Dark Orange Piece",
      "Dark",
      11,
      ["Orange"],
      [],
      "all",
      "dark-orange",
    ],
    [
      703,
      "White Caramel Piece",
      "White",
      14,
      ["Caramel"],
      ["Lactose"],
      "all",
      "white-caramel",
    ],
    [
      704,
      "Almond & Hazelnut Piece",
      "Milk",
      17,
      ["Almond", "Hazelnut"],
      ["Nuts", "Lactose"],
      "all",
      "almond-hazelnut",
    ],
    [
      705,
      "Roasted Coconut Piece",
      "Milk",
      16,
      ["Coconut"],
      ["Lactose"],
      ["Graduation"],
      "coconut-graduation",
    ],
    [
      706,
      "It's a Boy Biscuit",
      "Milk",
      16,
      [],
      ["Gluten", "Lactose"],
      ["Newborn Visit"],
      "biscuit-boy",
    ],
    [
      707,
      "It's a Girl Biscuit",
      "Milk",
      16,
      [],
      ["Gluten", "Lactose"],
      ["Newborn Visit"],
      "biscuit-girl",
    ],
  ].map(([id, name, type, weight, flavors, allergens, occasions, file]) => ({
    id,
    name,
    category: "Pieces",
    type,
    weight,
    flavors,
    allergens,
    sweetness: type === "Dark" ? 1 : type === "Milk" ? 3 : 4,
    price: 1.0,
    occasions,
    // النيوتيلا واللوز والبندق وجوز الهند والبسكويت بيطلعوا مع كل الأنواع
    anyType: type === "Milk",
    image: `/images/pieces/${file}.jpg`,
  })),
];
