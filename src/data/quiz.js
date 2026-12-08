// أسئلة اختبار الشوكولاتة، مبنية على منتجات جوبا الحقيقية
// كل جواب ممكن يعطي: نوع (type)، نكهات (flavors)، أقسام (cats)،
// أو ميل للبسكويت (cookie) أو للسادة (plain)
// النصوص نفسها بملفات الترجمة تحت quiz.q1, quiz.q1a ...
export const quiz = [
  {
    // الطعم: بيحدد نوع الشوكولاتة
    id: "q1",
    answers: [
      { id: "a", type: "Dark" },
      { id: "b", type: "Milk" },
      { id: "c", type: "White" },
    ],
  },
  {
    // الحشوة
    id: "q2",
    answers: [
      { id: "a", flavors: ["Almond", "Hazelnut", "Pistachio"] },
      { id: "b", cookie: true },
      { id: "c", flavors: ["Caramel", "Coffee"] },
      { id: "d", plain: true },
    ],
  },
  {
    // طريقة الأكل
    id: "q3",
    answers: [
      { id: "a", cats: ["Bars"] },
      { id: "b", cats: ["Pieces"] },
      { id: "c", cats: ["Dates"] },
      { id: "d", cats: ["Spoons"] },
    ],
  },
  {
    // الهدية
    id: "q4",
    answers: [
      { id: "a", cats: ["Printed"] },
      { id: "b", cats: ["Pieces"] },
      { id: "c", cats: ["Dates"] },
      { id: "d", cats: ["Thins", "Raisins"] },
    ],
  },
  {
    // النكهة اللي بتشده
    id: "q5",
    answers: [
      { id: "a", flavors: ["Pistachio"] },
      { id: "b", flavors: ["Coconut"] },
      { id: "c", flavors: ["Orange", "Mint"] },
      { id: "d", flavors: ["Hazelnut"] },
    ],
  },
];
