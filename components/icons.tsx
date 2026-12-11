import type { Category, SaleType } from "@prisma/client";
import {
  Armchair,
  BookOpen,
  Calculator,
  Gavel,
  Gift,
  Laptop,
  LayoutGrid,
  Package,
  Shirt,
  ShoppingCart,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const ICON_STROKE = 1.75;

const categoryIconMap: Record<Category, LucideIcon> = {
  BOOKS: BookOpen,
  UNIFORMS: Shirt,
  CALCULATORS: Calculator,
  ELECTRONICS: Laptop,
  DORM_FURNITURE: Armchair,
  TOOLS_MODEL_MAKING: Wrench,
  OTHER: Package,
};

const saleTypeIconMap: Record<SaleType, LucideIcon> = {
  FLASH_AUCTION: Zap,
  AUCTION: Gavel,
  BUY_NOW: ShoppingCart,
  PASS_IT_ON: Gift,
};

export function CategoryIcon({
  category,
  size = 16,
  className,
}: {
  category?: Category;
  size?: number;
  className?: string;
}) {
  const Icon = category ? categoryIconMap[category] : LayoutGrid;
  return (
    <Icon
      size={size}
      strokeWidth={ICON_STROKE}
      aria-hidden="true"
      className={cn("shrink-0", className)}
    />
  );
}

export function SaleTypeIcon({
  saleType,
  size = 16,
  className,
}: {
  saleType: SaleType;
  size?: number;
  className?: string;
}) {
  const Icon = saleTypeIconMap[saleType];
  return (
    <Icon
      size={size}
      strokeWidth={ICON_STROKE}
      aria-hidden="true"
      className={cn(
        "shrink-0",
        saleType === "FLASH_AUCTION" ? "text-primary" : "text-muted-foreground",
        className,
      )}
    />
  );
}
