export const campuses = { ROMKLAO: "Romklao", PATTANAKARN: "Pattanakarn" };
export const categories = {
  BOOKS: "Books", UNIFORMS: "Uniforms", CALCULATORS: "Calculators",
  ELECTRONICS: "Electronics", DORM_FURNITURE: "Dorm & furniture",
  TOOLS_MODEL_MAKING: "Tools & model-making", OTHER: "Other",
};
export const conditions = { NEW: "New", LIKE_NEW: "Like new", GOOD: "Good", FAIR: "Fair" };
export const saleTypes = {
  FLASH_AUCTION: "Flash auction", AUCTION: "Auction", BUY_NOW: "Buy now", PASS_IT_ON: "Pass-it-on",
};
export const dropOffPoints = {
  ROMKLAO: ["Library entrance", "Main canteen", "Engineering Building lobby", "Front gate"],
  PATTANAKARN: ["Library entrance", "Campus canteen", "Main Building lobby", "Front gate"],
};
export const STUDENT_ID = /^\d{10,13}$/;
export const STARTER_COINS = 2000;
export const LATE_BID_EXTENSION_SECONDS = 10;

export function coins(amount: number) {
  return amount.toLocaleString("en-TH");
}

export function baht(amount: number) {
  return "฿" + amount.toLocaleString("en-TH");
}
