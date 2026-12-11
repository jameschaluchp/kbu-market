import type { Category } from "@prisma/client";

export interface ImpactFactor {
  /** kg of material kept in use per reused item (typical weight of one item). */
  wasteKg: number;
  /** kg CO2e of new-production emissions avoided per reused item, after the displacement assumption. */
  co2Kg: number;
}

/**
 * Displacement assumption: a reused item replaces one NEW purchase only about half the time
 * (the rest of the time the buyer would have bought nothing, or another second-hand item).
 * WRAP's "Benefits of Reuse" case studies use 60% (clothing), 50% (office chairs) and 20% (desks);
 * 50% is the middle of that range, so we use it for every category that we compute ourselves.
 */
export const DISPLACEMENT_RATE = 0.5;

/**
 * Per-item estimates. Every value traces to a published source (see IMPACT_SOURCES) or to the
 * arithmetic shown beside it. Values are deliberately conservative (lower end / mid-range).
 */
export const IMPACT_FACTORS: Record<Category, ImpactFactor> = {
  // Weight: average textbook = 4 lb = 1.81 kg (Textbook Equity, "Anatomy of a Textbook", top-100 titles).
  // CO2e: new book 1.3 kg vs second-hand book 0.319 kg (RecycLivre, citing ETC Terra).
  //       avoided = 50% displacement x 1.3 - 0.319 (second-hand book's own footprint) = 0.331 -> 0.33.
  //       (generic book, not a heavy textbook, so this is conservative.)
  BOOKS: { wasteKg: 1.8, co2Kg: 0.33 },

  // Representative item: one cotton garment (a uniform shirt), proxied by WRAP's 250 g cotton T-shirt.
  // WRAP: direct reuse saves ~13 t CO2e per tonne, "approximately 3 kg CO2-eq per T-shirt",
  //       already net of handling and using WRAP's 60% displacement assumption. Used as-is (3.0).
  UNIFORMS: { wasteKg: 0.25, co2Kg: 3.0 },

  // Weight: Casio fx-991EX = 90 g (Casio ClassWiz catalogue).
  // CO2e: PROXY. Casio publishes no per-calculator carbon footprint, so we use the same value as the
  //       Logitech M185 mouse (similar small plastic + circuit-board device, 75 g vs 90 g): 1.03.
  CALCULATORS: { wasteKg: 0.09, co2Kg: 1.03 },

  // Representative small item: a Logitech M185 wireless mouse (not a laptop/phone), 75.2 g.
  // CO2e: Logitech's ISO 14067 / DEKRA-reviewed footprint = 3.76 kg CO2e; "sourcing & manufacturing" = 55%
  //       -> 2.07 kg. Only production counted (not use/transport/end-of-life).
  //       avoided = 50% displacement x 2.07 = 1.03.
  ELECTRONICS: { wasteKg: 0.075, co2Kg: 1.03 },

  // Representative items: WRAP office chair and desk (dorm furniture is similar). Lower value of the two is used per column.
  // Weight: chair 3,500 t / 295,000 chairs = 11.9 kg (desk is 5,000 t / 200,000 = 25 kg) -> 11.9.
  // CO2e: desk 0.4 t CO2e saved per tonne x 25 kg = 10.0 kg (chair is ~35 kg/chair) -> 10.0.
  //       WRAP figures are net of collection/handling vs landfill, with 20% (desk) displacement of new items.
  DORM_FURNITURE: { wasteKg: 11.9, co2Kg: 10.0 },

  // PROXY: hand tools / model-making items are small plastic-and-metal goods; we reuse the electronics
  //        mouse values (75 g, 1.03 kg CO2e). No tool-specific footprint is claimed.
  TOOLS_MODEL_MAKING: { wasteKg: 0.075, co2Kg: 1.03 },

  // PROXY: unknown mix. We use the LOWEST sourced value in each column across all categories
  //        (lightest = mouse 0.075 kg; lowest CO2e = book 0.33 kg), so "Other" never inflates the totals.
  OTHER: { wasteKg: 0.075, co2Kg: 0.33 },
};

/** Community fund = 10% of settled auction totals, in mock KBU Coins (not real money). */
export const COMMUNITY_FUND_RATE = 0.1;

export interface ImpactSource {
  category: Category | "METHOD";
  label: string;
  url: string;
  note: string;
  noteTh: string;
}

export const IMPACT_SOURCES: ImpactSource[] = [
  {
    category: "BOOKS",
    label: "RecycLivre – life cycle of a book (new 1.3 kg vs second-hand 0.319 kg CO2e)",
    url: "https://www.recyclivre.com/blog/actualites/infographie-le-cycle-de-vie-dun-livre",
    note: "CO2e: 50% × 1.3 − 0.319 = 0.33 kg per book (generic book, conservative).",
    noteTh: "CO₂e: 50% × 1.3 − 0.319 = 0.33 กก. ต่อเล่ม (หนังสือทั่วไป ค่อนข้างระมัดระวัง)",
  },
  {
    category: "BOOKS",
    label: "Textbook Equity – Anatomy of a Textbook (average 4 lb)",
    url: "https://www.textbookequity.org/wp-content/uploads/2011/01/Anatomy-of-a-Textbook2011_01_24a.pdf",
    note: "Weight: average textbook ≈ 4 lb = 1.8 kg.",
    noteTh: "น้ำหนัก: ตำราเฉลี่ยประมาณ 4 ปอนด์ = 1.8 กก.",
  },
  {
    category: "UNIFORMS",
    label: "WRAP – Benefits of Reuse, Case Study: Clothing",
    url: "https://www.wrap.ngo/sites/default/files/2020-09/WRAP-Clothing%20reuse_final.pdf",
    note: "One cotton garment, proxied by WRAP's 250 g cotton T-shirt: ≈3 kg CO2e saved per item (WRAP assumes 60% displacement).",
    noteTh: "เสื้อผ้าฝ้าย 1 ตัว ใช้เสื้อยืดฝ้าย 250 กรัมของ WRAP เป็นตัวแทน: ลดได้ ≈3 กก. CO₂e ต่อชิ้น (WRAP สมมติแทนของใหม่ 60%)",
  },
  {
    category: "CALCULATORS",
    label: "Casio ClassWiz catalogue – fx-991EX weight 90 g",
    url: "https://www.casio.com/content/dam/casio/global/calculator/scientific-calculators/catalog/Classwiz_EX_Catalog.pdf",
    note: "Weight 90 g. Casio publishes no per-calculator footprint, so CO2e is a proxy: same as the Logitech mouse below (1.03 kg).",
    noteTh: "น้ำหนัก 90 กรัม Casio ไม่เผยแพร่ค่าคาร์บอนรายเครื่อง จึงใช้ค่าเทียบเท่าเมาส์ Logitech ด้านล่าง (1.03 กก.)",
  },
  {
    category: "ELECTRONICS",
    label: "Logitech – M185 wireless mouse product carbon footprint (ISO 14067, DEKRA-reviewed)",
    url: "https://www.logitech.com/content/dam/logitech/en/sustainability/carbon-labeling-messaging/carbon-clarity/pdf/mice/carbon-footprint-logitech-wireless-mouse-185.pdf",
    note: "3.76 kg CO2e total, 55% sourcing & manufacturing = 2.07 kg; × 50% displacement = 1.03 kg. Representative small item: a mouse, not a laptop.",
    noteTh: "รวม 3.76 กก. CO₂e โดย 55% มาจากการผลิต = 2.07 กก. × 50% = 1.03 กก. ใช้เมาส์เป็นตัวแทนอุปกรณ์ชิ้นเล็ก ไม่ใช่แล็ปท็อป",
  },
  {
    category: "ELECTRONICS",
    label: "Logitech Support – M185 specifications (75.2 g)",
    url: "https://support.logi.com/hc/en-001/articles/360024882353-Specifications-Wireless-Mouse-M185",
    note: "Weight 75.2 g including battery.",
    noteTh: "น้ำหนัก 75.2 กรัม รวมแบตเตอรี่",
  },
  {
    category: "DORM_FURNITURE",
    label: "WRAP – Benefits of Reuse, Case Study: Office Furniture (desk and chair)",
    url: "https://cdn2.hubspot.net/hubfs/498393/Downloads/WRAP%20benefits%20of%20reuse%20case%20study.pdf",
    note: "Chair 11.9 kg (3,500 t / 295,000), desk 25 kg (5,000 t / 200,000); desk saves 0.4 t CO2e per tonne = 10 kg, chair ≈35 kg. We take the lower value of each column: 11.9 kg and 10.0 kg.",
    noteTh: "เก้าอี้ 11.9 กก. โต๊ะ 25 กก. โต๊ะลดได้ 0.4 ตัน CO₂e ต่อตัน = 10 กก. เก้าอี้ ≈35 กก. เลือกค่าที่ต่ำกว่าในแต่ละคอลัมน์: 11.9 กก. และ 10.0 กก.",
  },
  {
    category: "TOOLS_MODEL_MAKING",
    label: "Proxy – same values as the electronics mouse (Logitech source above)",
    url: "https://www.logitech.com/content/dam/logitech/en/sustainability/carbon-labeling-messaging/carbon-clarity/pdf/mice/carbon-footprint-logitech-wireless-mouse-185.pdf",
    note: "PROXY: small plastic-and-metal hand-held goods. No tool-specific footprint is claimed.",
    noteTh: "ค่าเทียบเคียง: ของชิ้นเล็กพลาสติก/โลหะ ไม่ได้อ้างค่าเฉพาะของเครื่องมือ",
  },
  {
    category: "OTHER",
    label: "Proxy – lowest sourced value in each column",
    url: "https://www.recyclivre.com/blog/actualites/infographie-le-cycle-de-vie-dun-livre",
    note: "PROXY: lightest item (mouse, 0.075 kg) and lowest CO2e (book, 0.33 kg), so \"Other\" never inflates totals.",
    noteTh: "ค่าเทียบเคียง: ใช้ค่าต่ำสุดที่มีแหล่งอ้างอิงในแต่ละคอลัมน์ (เมาส์ 0.075 กก. และหนังสือ 0.33 กก.) เพื่อไม่ให้หมวด \"อื่น ๆ\" ทำให้ตัวเลขสูงเกินจริง",
  },
  {
    category: "METHOD",
    label: "WRAP – Benefits of Reuse: displacement of new purchases (office furniture case study)",
    url: "https://cdn2.hubspot.net/hubfs/498393/Downloads/WRAP%20benefits%20of%20reuse%20case%20study.pdf",
    note: "Reuse only avoids emissions when the buyer would otherwise have bought a new item; WRAP assumes 60% (clothing), 50% (chairs) and 20% (desks).",
    noteTh: "การใช้ซ้ำลดคาร์บอนได้เมื่อผู้ซื้อจะซื้อของใหม่แทน WRAP ใช้ 20–60% ตามประเภทสินค้า",
  },
];
