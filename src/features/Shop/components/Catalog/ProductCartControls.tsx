import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { useAddToCartAction } from "@/features/Shop/hooks/useAddToCartAction";
import QuantityStepper from "@/features/Shop/components/QuantityStepper";

interface ProductCartControlsProps {
  productId: string;
}

// Quantité propre à un produit : le parent remonte ce composant (`key`) quand
// le produit change, ce qui la remet à 1 sans effet.
const ProductCartControls = ({ productId }: ProductCartControlsProps) => {
  const { t } = useTranslation("catalog");
  const [quantity, setQuantity] = useState(1);
  const { handleAddToCart, isMutating } = useAddToCartAction();

  return (
    <div className="flex max-w-sm flex-wrap items-stretch gap-3">
      <QuantityStepper
        value={quantity}
        onChange={setQuantity}
        disabled={isMutating}
      />
      <Button
        type="button"
        className="h-10 flex-1"
        disabled={isMutating}
        onClick={() => handleAddToCart(productId, quantity)}
      >
        {t("products.addToCart")}
      </Button>
    </div>
  );
};

export default ProductCartControls;
