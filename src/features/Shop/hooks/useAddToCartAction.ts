import { useLocation, useNavigate } from "react-router";
import { useIsAuthenticated } from "@/features/Auth/hooks/useAuthSession";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useAddToCart } from "@/features/Shop/hooks/useCart";

export const useAddToCartAction = () => {
  const { t } = useTranslation("catalog");
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useIsAuthenticated();
  const { mutate: addToCart, isPending } = useAddToCart();

  const handleAddToCart = (productId: string, quantity = 1) => {
    if (!isAuthenticated) {
      toast.info(t("products.loginRequired"));
      navigate("/login", {
        state: { from: `${location.pathname}${location.search}` },
      });
      return;
    }

    addToCart({ productId, quantity });
  };

  return { handleAddToCart, isAuthenticated, isMutating: isPending };
};
