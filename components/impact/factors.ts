import type { Category } from "@prisma/client";

export interface ImpactFactor {
  wasteKg: number;
  co2Kg: number;
}

export const IMPACT_FACTORS: Record<Category, ImpactFactor> = {
  BOOKS: { wasteKg: 0.6, co2Kg: 1.2 },
  UNIFORMS: { wasteKg: 0.5, co2Kg: 3.0 },
  CALCULATORS: { wasteKg: 0.2, co2Kg: 2.5 },
  ELECTRONICS: { wasteKg: 0.8, co2Kg: 8.0 },
  DORM_FURNITURE: { wasteKg: 5.0, co2Kg: 12.0 },
  TOOLS_MODEL_MAKING: { wasteKg: 0.7, co2Kg: 3.5 },
  OTHER: { wasteKg: 0.4, co2Kg: 1.0 },
};

export const COMMUNITY_FUND_RATE = 0.1;
