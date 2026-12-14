import { Link } from "react-router-dom";
import { ShoppingCart } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useCart } from "@/features/Shop/hooks/useCart";
import { NAV_ITEM_CLASS } from "@/components/layout/navItems";
import { cn } from "@/lib/utils";

const CartBadge = () => {
  const { data: cart } = useCart();
  const { t } = useTranslation("cart");

  const itemCount = cart?.totalQuantity ?? 0;

  return (
    <Link
      to="/cart"
      className={cn(NAV_ITEM_CLASS, "relative w-11 px-0")}
      aria-label={t("badge", { count: itemCount })}
    >
      <ShoppingCart className="h-5 w-5" />
      {itemCount > 0 && (
        <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-primary px-1 text-center text-xs font-semibold leading-5 text-primary-foreground">
          {itemCount > 99 ? "99+" : itemCount}
        </span>
      )}
    </Link>
  );
};

export default CartBadge;
