import { useEffect, useState } from "react";
import { useCartStore } from "../store/cart";

export function useCart() {
  const store = useCartStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return {
    ...store,
    items: mounted ? store.items : [],
    getCartTotal: mounted ? store.getCartTotal : () => 0,
    getCartCount: mounted ? store.getCartCount : () => 0,
    isMounted: mounted,
  };
}
