"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Ticket } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useOrders } from "@/context/OrdersContext";
import { formatCurrency } from "@/utils/formatters";

function PedidosContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isAuthenticated, isHydrated: isAuthHydrated } = useAuth();
  const { orders, isHydrated: isOrdersHydrated } = useOrders();

  const confirmedId = searchParams.get("confirmed");

  useEffect(() => {
    if (isAuthHydrated && !isAuthenticated) {
      router.replace("/login?redirect=/pedidos");
    }
  }, [isAuthHydrated, isAuthenticated, router]);

  if (!isAuthHydrated || !isOrdersHydrated || !isAuthenticated) {
    return (
      <main className="flex-1 bg-[#FAF8F8] flex items-center justify-center p-8 text-sm text-zinc-500">
        Carregando pedidos...
      </main>
    );
  }

  const confirmedOrder = confirmedId
    ? orders.find((order) => order.id === confirmedId) ?? orders[0]
    : null;

  return (
    <main className="flex-1 bg-[#FAF8F8] text-zinc-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 mb-6">
          Meus pedidos
        </h1>

        {confirmedOrder && (
          <div
            role="status"
            className="mb-6 flex items-center gap-3 rounded-xl bg-emerald-50 border border-emerald-200/80 px-4 py-3.5 text-xs sm:text-sm text-emerald-800"
          >
            <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
            <p>
              <strong className="font-bold">Sucesso:</strong> pedido{" "}
              <span className="font-semibold">{confirmedOrder.id}</span>{" "}
              confirmado. Os ingressos foram enviados para{" "}
              <span className="font-semibold">
                {user?.email || confirmedOrder.customerEmail}
              </span>
              .
            </p>
          </div>
        )}

        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-zinc-200/80 p-10 text-center">
            <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center mx-auto mb-4 text-zinc-500">
              <Ticket size={22} />
            </div>
            <h2 className="text-lg font-extrabold text-zinc-900 mb-1">
              Nenhum pedido encontrado nesta conta
            </h2>
            <p className="text-sm text-zinc-500 mb-6">
              Os pedidos que você concluir aparecerão aqui.
            </p>
            <Link
              href="/#proximos-shows"
              className="inline-flex items-center justify-center rounded-lg bg-[#C81633] hover:bg-[#AD122C] text-white text-xs font-bold tracking-wider uppercase px-6 py-3.5 transition-colors"
            >
              Explorar shows
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <article
                key={order.id}
                className="bg-white rounded-2xl border border-zinc-200/80 overflow-hidden shadow-xs"
              >
                {/* Cabeçalho escuro do pedido */}
                <div className="bg-[#121212] text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs sm:text-sm font-extrabold tracking-wide">
                    Pedido {order.id}
                  </span>

                  <span className="text-xs text-zinc-300">
                    {order.createdAt} · {order.paymentMethod}
                  </span>

                  <span className="inline-flex items-center rounded-full bg-emerald-500 text-white text-[10px] font-extrabold tracking-wider uppercase px-3 py-1">
                    {order.status}
                  </span>
                </div>

                {/* Itens do pedido */}
                <div className="divide-y divide-zinc-200/80 px-5">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="py-4 flex items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="text-sm font-extrabold text-zinc-900">
                            {item.showTitle} · {item.sectorName}
                          </h2>

                          {item.ticketType === "full" ? (
                            <span className="inline-flex items-center rounded-full bg-[#121212] text-white text-[10px] font-bold px-2.5 py-0.5">
                              Inteira
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-[#FCE8EC] text-[#C81633] text-[10px] font-bold px-2.5 py-0.5">
                              Meia
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-zinc-500 mt-1">
                          {item.showDate} · {item.quantity} ×{" "}
                          {formatCurrency(item.unitPrice)}
                        </p>
                      </div>

                      <span className="text-sm font-extrabold text-zinc-900 shrink-0">
                        {formatCurrency(item.itemTotal)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Rodapé com Total pago */}
                <div className="border-t border-zinc-200/80 px-5 py-4 flex items-center justify-between bg-white">
                  <span className="text-sm sm:text-base font-extrabold text-zinc-900">
                    Total pago
                  </span>
                  <span className="text-sm sm:text-base font-black text-zinc-900">
                    {formatCurrency(order.totalPaid)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function PedidosPage() {
  return (
    <Suspense
      fallback={
        <main className="flex-1 bg-[#FAF8F8] flex items-center justify-center p-8 text-sm text-zinc-500">
          Carregando pedidos...
        </main>
      }
    >
      <PedidosContent />
    </Suspense>
  );
}