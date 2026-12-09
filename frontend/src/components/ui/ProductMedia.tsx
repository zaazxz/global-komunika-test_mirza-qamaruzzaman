import { Headphones, Milk, Shirt, ShoppingBag } from "lucide-react";
import type { ProductCategory } from "@/types/types";

interface ProductMediaProps {
  category: ProductCategory;
  name?: string;
  imageUrl?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const CATEGORY_STYLE: Record<
  ProductCategory,
  { bg: string; iconColor: string }
> = {
  Fashion: { bg: "bg-[#EEEDFF]", iconColor: "text-[#4438CA]" },
  Elektronik: { bg: "bg-[#E0F0FE]", iconColor: "text-[#1D4E89]" },
  Makanan: { bg: "bg-[#F9EBDC]", iconColor: "text-[#784509]" },
  Aksesoris: { bg: "bg-[#DCF2E7]", iconColor: "text-[#176044]" },
};

function CategoryIcon({
  category,
  className,
}: {
  category: ProductCategory;
  className: string;
}) {
  switch (category) {
    case "Fashion":
      return <Shirt className={className} strokeWidth={1.75} />;
    case "Elektronik":
      return <Headphones className={className} strokeWidth={1.75} />;
    case "Makanan":
      return <Milk className={className} strokeWidth={1.75} />;
    case "Aksesoris":
      return <ShoppingBag className={className} strokeWidth={1.75} />;
  }
}

export function ProductMedia({
  category,
  name,
  imageUrl,
  size = "md",
  className = "",
}: ProductMediaProps) {
  const style = CATEGORY_STYLE[category];

  if (imageUrl) {
    return (
      <div
        className={`flex items-center justify-center overflow-hidden ${style.bg} ${className}`}
      >
        <img
          src={imageUrl}
          alt={name ?? category}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  if (size === "sm") {
    return (
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${style.bg} ${className}`}
      >
        <CategoryIcon category={category} className={`h-5 w-5 ${style.iconColor}`} />
      </div>
    );
  }

  if (size === "lg") {
    return (
      <div
        className={`flex w-full items-center justify-center rounded-2xl ${style.bg} ${className}`}
      >
        <div className="relative flex h-44 w-44 items-center justify-center rounded-full bg-white/80">
          <CategoryIcon category={category} className={`h-20 w-20 ${style.iconColor}`} />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex h-48 w-full items-center justify-center ${style.bg} ${className}`}
    >
      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white/80">
        <CategoryIcon category={category} className={`h-11 w-11 ${style.iconColor}`} />
      </div>
    </div>
  );
}

