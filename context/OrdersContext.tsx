"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/context/AuthContext";

export type OrderItemSummary = {
  id: number;
  showTitle: string;
  showDate: string;
  sectorName: string;
  ticketType: "full" | "half";
  quantity: number;
  unitPrice: number;
  itemTotal: number;
};

export type Order = {
  id: string;
  userId: string;
  customerEmail: string;
  createdAt: string;
  paymentMethod: "Pix" | "Cartão de crédito" | "Boleto";
  status: "CONFIRMADO";
  items: OrderItemSummary[];
  ticketsSubtotal: number;
  serviceFee: number;
  totalPaid: number;
};

type CreateOrderInput = {
  items: OrderItemSummary[];
  ticketsSubtotal: number;
  serviceFee: number;
  totalPaid: number;
  paymentMethod?: "Pix" | "Cartão de crédito" | "Boleto";
};

type OrdersContextType = {
  orders: Order[];
  createOrder: (input: CreateOrderInput) => Order | null;
  isHydrated: boolean;
};

const OrdersContext = createContext<OrdersContextType | null>(null);
const ORDERS_STORAGE_KEY = "borahae_orders";

function formatTodayDate(): string {
  return new Date().toLocaleDateString("pt-BR");
}

function generateOrderCode(): string {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `BT-${randomDigits}`;
}

export function OrdersProvider({ children }: { children: ReactNode }) {
  const { user, isHydrated: isAuthHydrated } = useAuth();
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [isStorageHydrated, setIsStorageHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setAllOrders(parsed);
        }
      }
    } catch {
      localStorage.removeItem(ORDERS_STORAGE_KEY);
    } finally {
      setIsStorageHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isStorageHydrated) return;
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(allOrders));
  }, [allOrders, isStorageHydrated]);

  const activeUserId = user?.id ?? null;

  // Filtra apenas os pedidos pertencentes à conta atualmente logada
  const orders = activeUserId
    ? allOrders.filter((order) => order.userId === activeUserId)
    : [];

  function createOrder(input: CreateOrderInput): Order | null {
    if (!user || !activeUserId || input.items.length === 0) {
      return null;
    }

    const newOrder: Order = {
      id: generateOrderCode(),
      userId: activeUserId,
      customerEmail: user.email,
      createdAt: formatTodayDate(),
      paymentMethod: input.paymentMethod ?? "Pix",
      status: "CONFIRMADO",
      items: input.items,
      ticketsSubtotal: input.ticketsSubtotal,
      serviceFee: input.serviceFee,
      totalPaid: input.totalPaid,
    };

    setAllOrders((current) => [newOrder, ...current]);
    return newOrder;
  }

  return (
    <OrdersContext.Provider
      value={{
        orders,
        createOrder,
        isHydrated: isAuthHydrated && isStorageHydrated,
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const context = useContext(OrdersContext);

  if (!context) {
    throw new Error("useOrders deve ser usado dentro de OrdersProvider");
  }

  return context;
}