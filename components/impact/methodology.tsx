import type { Category } from "@prisma/client";
import { getMessages, type Locale } from "@/lib/i18n";
import { COMMUNITY_FUND_RATE, DISPLACEMENT_RATE, IMPACT_FACTORS, IMPACT_SOURCES } from "./factors";

const COPY = {
  th: {
    summary: "วิธีคำนวณค่าประมาณ",
    intro: "ตัวเลขผลกระทบทั้งหมดเป็น “ค่าประมาณ” ไม่ใช่ค่าที่วัดจริง จำนวนสินค้าเป็นข้อมูลจริงจากระบบ ส่วนค่าต่อชิ้นมาจากแหล่งที่เผยแพร่ ดังนี้",
    formula: "สูตร",
    formulaBody: "ขยะที่ลดได้ (กก.) = จำนวนสินค้าที่ใช้ซ้ำ × น้ำหนักต่อชิ้น\nCO₂e ที่ลดได้ (กก.) = จำนวนสินค้าที่ใช้ซ้ำ × ค่า CO₂e ต่อชิ้น",
    displacement: (pct: number) =>
      `สมมติฐาน: การซื้อมือสอง 1 ครั้งแทนการซื้อของใหม่เพียง ${pct}% ของกรณี (ส่วนที่เหลืออาจไม่ได้ซื้อของใหม่) จึงนับเฉพาะ ${pct}% ของการปล่อยคาร์บอนจากการผลิต ซึ่งอยู่ในช่วง 20–60% ที่ WRAP ใช้`,
    items: "นับเฉพาะสินค้าที่ขายหรือจองส่งต่อฟรีแล้วและมีผู้ได้รับ",
    fund: (pct: number) => `กองทุนชุมชน = ${pct}% ของยอดประมูลที่ปิดแล้ว เป็นเหรียญ KBU จำลอง ไม่ใช่เงินจริง`,
    table: { category: "หมวดหมู่", waste: "กก./ชิ้น", co2: "CO₂e กก./ชิ้น", source: "แหล่งที่มา" },
    caveat: "ค่าต่อชิ้นเป็นค่าตัวแทน (เช่น เมาส์แทนอุปกรณ์อิเล็กทรอนิกส์ชิ้นเล็ก) หมวดที่ไม่มีข้อมูลโดยตรงใช้ค่าเทียบเคียงและระบุไว้ว่าเป็น “ค่าเทียบเคียง” เลือกค่าแบบระมัดระวัง ค่าจริงอาจต่างออกไป",
    general: "แหล่งอ้างอิงทั่วไป",
  },
  en: {
    summary: "How we estimate",
    intro: "Every impact figure is an estimate, not a measurement. Item counts are real data from the platform; the per-item factors come from published sources:",
    formula: "Formula",
    formulaBody: "Waste kept in use (kg) = items reused × typical weight per item\nCO₂e avoided (kg) = items reused × CO₂e avoided per item",
    displacement: (pct: number) =>
      `Displacement assumption: a second-hand purchase replaces a new one only ${pct}% of the time (otherwise the buyer might not have bought new at all), so we count just ${pct}% of the item's production emissions. WRAP uses 20–60% depending on the product.`,
    items: "Only items that were sold or reserved for free and have a winner are counted.",
    fund: (pct: number) => `Community fund = ${pct}% of settled auction totals, in mock KBU Coins (not real money).`,
    table: { category: "Category", waste: "kg / item", co2: "CO₂e kg / item", source: "Source and assumption" },
    caveat: "Factors use a representative item (e.g. a mouse for small electronics). Categories without direct data use a clearly labelled proxy. Values are conservative; real figures vary.",
    general: "General reference",
  },
} as const;

const ORDER: Category[] = ["BOOKS", "UNIFORMS", "CALCULATORS", "ELECTRONICS", "DORM_FURNITURE", "TOOLS_MODEL_MAKING", "OTHER"];

export function ImpactMethodology({ locale = "th" }: { locale?: Locale }) {
  const c = COPY[locale === "th" ? "th" : "en"];
  const t = getMessages(locale);
  const pct = Math.round(COMMUNITY_FUND_RATE * 100);
  const disp = Math.round(DISPLACEMENT_RATE * 100);
  const sourcesFor = (key: Category | "METHOD") => IMPACT_SOURCES.filter(s => s.category === key);
  const fmt = (n: number) => String(n);

  return (
    <details className="panel group p-4 sm:p-5">
      <summary className="cursor-pointer text-sm font-semibold marker:text-primary sm:text-base">{c.summary}</summary>
      <div className="mt-3 space-y-4 text-xs text-muted-foreground sm:text-sm">
        <p>{c.intro}</p>
        <div className="space-y-1">
          <p className="font-medium text-foreground">{c.formula}</p>
          <p className="whitespace-pre-line rounded-lg bg-muted/65 p-3 font-mono text-xs text-foreground">{c.formulaBody}</p>
        </div>
        <p>{c.displacement(disp)}</p>
        <p>{c.items}</p>
        <p>{c.fund(pct)}</p>

        <ul className="divide-y divide-border rounded-lg border border-border">
          {ORDER.map(cat => (
            <li key={cat} className="space-y-1 p-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <span className="font-medium text-foreground">{t.categories[cat]}</span>
                <span className="tabular-nums text-foreground">
                  {fmt(IMPACT_FACTORS[cat].wasteKg)} {c.table.waste} · {fmt(IMPACT_FACTORS[cat].co2Kg)} {c.table.co2}
                </span>
              </div>
              {sourcesFor(cat).map(s => (
                <p key={s.url + s.label}>
                  {locale === "th" ? s.noteTh : s.note}{" "}
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="break-words text-primary underline underline-offset-2">
                    {s.label}
                  </a>
                </p>
              ))}
            </li>
          ))}
        </ul>

        {sourcesFor("METHOD").map(s => (
          <p key={s.url}>
            <span className="font-medium text-foreground">{c.general}: </span>
            {locale === "th" ? s.noteTh : s.note}{" "}
            <a href={s.url} target="_blank" rel="noopener noreferrer" className="break-words text-primary underline underline-offset-2">
              {s.label}
            </a>
          </p>
        ))}
        <p className="italic">{c.caveat}</p>
      </div>
    </details>
  );
}
