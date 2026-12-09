"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/context/AuthContext";
import { useOrders } from "@/context/OrdersContext";

type TicketType = "full" | "half";
export const MAX_TOTAL_TICKETS = 4;

type StatusMessage = {
  success: boolean;
  message: string;
};

export type CartItem = {
  id: number;
  userId?: string;
  showId: number;
  sectorId: number;
  ticketType: TicketType;
  quantity: number;
  subtotal: number;
};

type AddItemInput = Omit<CartItem, "userId">;

type CartContextType = {
  items: CartItem[];
  totalItems: number;
  purchasedTicketsCount: number;
  totalCpfTickets: number;
  remainingTickets: number;
  subtotal: number;
  addItem: (cartItem: AddItemInput) => StatusMessage;
  removeItem: (cartItemId: number) => void;
  updateQuantity: (cartItemId: number, quantity: number) => StatusMessage;
  clearCart: () => void;
  isHydrated: boolean;
};

const CartContext = createContext<CartContextType | null>(null);
const CART_STORAGE_KEY = "borahae_cart_items";

function sanitizeItemsByUser(rawItems: unknown): CartItem[] {
  if (!Array.isArray(rawItems)) return [];

  const countByUser = new Map<string, number>();
  const sanitized: CartItem[] = [];

  for (const raw of rawItems) {
    if (!raw || typeof raw !== "object") continue;
    const item = raw as Partial<CartItem>;
    if (
      typeof item.id !== "number" ||
      typeof item.showId !== "number" ||
      typeof item.sectorId !== "number" ||
      (item.ticketType !== "full" && item.ticketType !== "half") ||
      typeof item.quantity !== "number" ||
      !Number.isInteger(item.quantity) ||
      item.quantity <= 0
    ) {
      continue;
    }

    const ownerId =
      typeof item.userId === "string" && item.userId.trim()
        ? item.userId
        : "guest";

    const currentCount = countByUser.get(ownerId) ?? 0;
    if (currentCount >= MAX_TOTAL_TICKETS) continue;

    const allowedQty = Math.min(item.quantity, MAX_TOTAL_TICKETS - currentCount);
    const unitPrice =
      typeof item.subtotal === "number" && item.quantity > 0
        ? item.subtotal / item.quantity
        : 0;

    sanitized.push({
      id: item.id,
      userId: ownerId,
      showId: item.showId,
      sectorId: item.sectorId,
      ticketType: item.ticketType,
      quantity: allowedQty,
      subtotal: unitPrice * allowedQty,
    });

    countByUser.set(ownerId, currentCount + allowedQty);
  }

  return sanitized;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, isHydrated: isAuthHydrated } = useAuth();
  const { orders, isHydrated: isOrdersHydrated } = useOrders();

  const [allItems, setAllItems] = useState<CartItem[]>([]);
  const [isStorageHydrated, setIsStorageHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        setAllItems(sanitizeItemsByUser(JSON.parse(savedCart)));
      }
    } catch {
      localStorage.removeItem(CART_STORAGE_KEY);
    } finally {
      setIsStorageHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isStorageHydrated) return;
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(allItems));
  }, [allItems, isStorageHydrated]);

  const activeUserId = user?.id ?? null;

  const items = activeUserId
    ? allItems.filter((item) => item.userId === activeUserId)
    : [];

  // Soma dos ingressos já comprados (em pedidos confirmados) por esta conta/CPF
  const purchasedTicketsCount = orders.reduce(
    (orderAcc, order) =>
      orderAcc +
      order.items.reduce((itemAcc, item) => itemAcc + item.quantity, 0),
    0
  );

  const totalItems = items.reduce((total, item) => total + item.quantity, 0);
  const totalCpfTickets = purchasedTicketsCount + totalItems;
  const remainingTickets = Math.max(0, MAX_TOTAL_TICKETS - totalCpfTickets);
  const subtotal = items.reduce((total, item) => total + item.subtotal, 0);

  function addItem(newItem: AddItemInput): StatusMessage {
    if (!activeUserId) {
      return {
        success: false,
        message: "Faça login para adicionar ingressos ao carrinho.",
      };
    }

    if (!Number.isInteger(newItem.quantity) || newItem.quantity <= 0) {
      return {
        success: false,
        message: "Quantidade inválida.",
      };
    }

    if (totalCpfTickets + newItem.quantity > MAX_TOTAL_TICKETS) {
      if (remainingTickets === 0) {
        return {
          success: false,
          message:
            purchasedTicketsCount > 0
              ? `Limite de ${MAX_TOTAL_TICKETS} ingressos por CPF atingido (você já comprou ${purchasedTicketsCount} ingresso(s) anteriormente).`
              : `Limite de ${MAX_TOTAL_TICKETS} ingressos por CPF atingido no carrinho.`,
        };
      }

      return {
        success: false,
        message: `Limite de ${MAX_TOTAL_TICKETS} ingressos por CPF. Você só pode adicionar mais ${remainingTickets} ingresso(s).`,
      };
    }

    setAllItems((currentAll) => {
      const userItems = currentAll.filter((item) => item.userId === activeUserId);
      const otherUsersItems = currentAll.filter(
        (item) => item.userId !== activeUserId
      );

      const existingItem = userItems.find(
        (item) =>
          item.showId === newItem.showId &&
          item.sectorId === newItem.sectorId &&
          item.ticketType === newItem.ticketType
      );

      let updatedUserItems: CartItem[];

      if (existingItem) {
        const unitPrice =
          existingItem.quantity > 0
            ? existingItem.subtotal / existingItem.quantity
            : newItem.subtotal / newItem.quantity;
        const updatedQuantity = existingItem.quantity + newItem.quantity;

        updatedUserItems = userItems.map((item) =>
          item.id === existingItem.id
            ? {
                ...item,
                quantity: updatedQuantity,
                subtotal: unitPrice * updatedQuantity,
              }
            : item
        );
      } else {
        updatedUserItems = [
          ...userItems,
          {
            ...newItem,
            userId: activeUserId,
          },
        ];
      }

      return [...otherUsersItems, ...updatedUserItems];
    });

    return {
      success: true,
      message: "Ingressos adicionados ao carrinho!",
    };
  }

  function removeItem(cartItemId: number) {
    if (!activeUserId) return;

    setAllItems((currentAll) =>
      currentAll.filter(
        (item) => !(item.id === cartItemId && item.userId === activeUserId)
      )
    );
  }

  function updateQuantity(cartItemId: number, quantity: number): StatusMessage {
    if (!activeUserId) {
      return {
        success: false,
        message: "Faça login para alterar o carrinho.",
      };
    }

    if (!Number.isInteger(quantity)) {
      return {
        success: false,
        message: "Quantidade inválida.",
      };
    }

    if (quantity <= 0) {
      removeItem(cartItemId);
      return {
        success: true,
        message: "Item removido do carrinho.",
      };
    }

    const currentItem = items.find((item) => item.id === cartItemId);
    if (!currentItem) {
      return {
        success: false,
        message: "Item não encontrado no carrinho.",
      };
    }

    const otherItemsQuantity = items
      .filter((item) => item.id !== cartItemId)
      .reduce((total, item) => total + item.quantity, 0);

    if (purchasedTicketsCount + otherItemsQuantity + quantity > MAX_TOTAL_TICKETS) {
      const remaining = Math.max(
        0,
        MAX_TOTAL_TICKETS - purchasedTicketsCount - otherItemsQuantity
      );
      return {
        success: false,
        message: `Limite de ${MAX_TOTAL_TICKETS} ingressos por CPF. Máximo disponível para este item: ${remaining}.`,
      };
    }

    const unitPrice =
      currentItem.quantity > 0
        ? currentItem.subtotal / currentItem.quantity
        : 0;

    setAllItems((currentAll) =>
      currentAll.map((item) =>
        item.id === cartItemId && item.userId === activeUserId
          ? { ...item, quantity, subtotal: unitPrice * quantity }
          : item
      )
    );

    return {
      success: true,
      message: "Quantidade atualizada!",
    };
  }

  function clearCart() {
    if (!activeUserId) return;

    setAllItems((currentAll) =>
      currentAll.filter((item) => item.userId !== activeUserId)
    );
  }

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        purchasedTicketsCount,
        totalCpfTickets,
        remainingTickets,
        subtotal,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        isHydrated: isAuthHydrated && isOrdersHydrated && isStorageHydrated,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart deve ser usado dentro de CartProvider");
  }

  return context;
}