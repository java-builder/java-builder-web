"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from "react";
import { toast } from "react-hot-toast";
import { CartItem, CheckoutItemInput, OrderItemType } from "@/types/order";
import { cartService } from "@/services/cart.service";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { getErrorMessage } from "@/utils/apiError";
import { launchCartStreak } from "@/utils/flyToCart";

interface CheckoutState {
  isOpen: boolean;
  items: CheckoutItemInput[];
  fromCart: boolean;
  title?: string;
  onSuccess?: () => void;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  totalAmount: number;
  cartBumpKey: number;
  isLoading: boolean;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: CartItem, sourceEl?: HTMLElement | null) => void;
  removeItem: (
    itemType: OrderItemType.COURSE | OrderItemType.CHALLENGE,
    itemId: string
  ) => void;
  clearCart: () => void;
  refreshCart: () => Promise<void>;
  hasItem: (
    itemType: OrderItemType.COURSE | OrderItemType.CHALLENGE,
    itemId: string
  ) => boolean;
  checkout: CheckoutState;
  openCheckout: (
    items: CheckoutItemInput[],
    options?: { fromCart?: boolean; title?: string; onSuccess?: () => void }
  ) => void;
  closeCheckout: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { data: currentUser } = useCurrentUser();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartBumpKey, setCartBumpKey] = useState(0);
  const [checkout, setCheckout] = useState<CheckoutState>({
    isOpen: false,
    items: [],
    fromCart: false,
  });

  const refreshCart = useCallback(async () => {
    if (!currentUser) {
      setItems([]);
      return;
    }
    setIsLoading(true);
    try {
      const res = await cartService.getMyCart();
      setItems(res.data?.items ?? []);
    } catch {
      // ignore initial cart fetch error
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const hasItem = useCallback(
    (itemType: OrderItemType.COURSE | OrderItemType.CHALLENGE, itemId: string) =>
      items.some((i) => i.itemType === itemType && i.itemId === itemId),
    [items]
  );

  const addItem = useCallback(
    (item: CartItem, sourceEl?: HTMLElement | null) => {
      if (!currentUser) {
        toast.error("Vui lòng đăng nhập để thêm vào giỏ hàng");
        return;
      }

      const alreadyInCart = items.some(
        (i) => i.itemType === item.itemType && i.itemId === item.itemId
      );
      if (alreadyInCart) {
        setIsCartOpen(true);
        return;
      }

      let apiResolved = false;
      let apiFailed = false;
      let streakImpacted = false;
      let serverItems: CartItem[] | null = null;

      const commitIfReady = () => {
        if (!streakImpacted || !apiResolved || apiFailed) return;
        if (serverItems) {
          setItems(serverItems);
        } else {
          setItems((prev) =>
            prev.some((i) => i.itemType === item.itemType && i.itemId === item.itemId)
              ? prev
              : [item, ...prev]
          );
        }
        setCartBumpKey((prev) => prev + 1);
      };

      launchCartStreak(sourceEl, () => {
        streakImpacted = true;
        commitIfReady();
      });

      cartService
        .addToCart({
          itemType: item.itemType,
          itemId: item.itemId,
        })
        .then((res) => {
          apiResolved = true;
          serverItems = res.data?.items ?? null;
          commitIfReady();
        })
        .catch((error) => {
          apiFailed = true;
          toast.error(getErrorMessage(error, "Không thể thêm vào giỏ hàng"));
        });
    },
    [currentUser, items]
  );

  const removeItem = useCallback(
    (itemType: OrderItemType.COURSE | OrderItemType.CHALLENGE, itemId: string) => {
      const previous = items;
      setItems((prev) =>
        prev.filter((i) => !(i.itemType === itemType && i.itemId === itemId))
      );
      if (!currentUser) return;

      cartService
        .removeFromCart(itemType, itemId)
        .then((res) => {
          if (res.data?.items) {
            setItems(res.data.items);
          }
        })
        .catch((error) => {
          setItems(previous);
          toast.error(getErrorMessage(error, "Không thể xóa sản phẩm khỏi giỏ hàng"));
        });
    },
    [currentUser, items]
  );

  const clearCart = useCallback(() => {
    const previous = items;
    setItems([]);
    if (!currentUser) return;

    cartService.clearCart().catch((error) => {
      setItems(previous);
      toast.error(getErrorMessage(error, "Không thể xóa giỏ hàng"));
    });
  }, [currentUser, items]);

  const openCheckout = useCallback(
    (
      checkoutItems: CheckoutItemInput[],
      options?: { fromCart?: boolean; title?: string; onSuccess?: () => void }
    ) => {
      setIsCartOpen(false);
      setCheckout({
        isOpen: true,
        items: checkoutItems,
        fromCart: Boolean(options?.fromCart),
        title: options?.title,
        onSuccess: options?.onSuccess,
      });
    },
    []
  );

  const closeCheckout = useCallback(() => {
    setCheckout((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const totalAmount = useMemo(
    () => items.reduce((sum, item) => sum + (item.price || 0), 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount: items.length,
      totalAmount,
      cartBumpKey,
      isLoading,
      isCartOpen,
      openCart,
      closeCart,
      addItem,
      removeItem,
      clearCart,
      refreshCart,
      hasItem,
      checkout,
      openCheckout,
      closeCheckout,
    }),
    [
      items,
      totalAmount,
      cartBumpKey,
      isLoading,
      isCartOpen,
      openCart,
      closeCart,
      addItem,
      removeItem,
      clearCart,
      refreshCart,
      hasItem,
      checkout,
      openCheckout,
      closeCheckout,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
