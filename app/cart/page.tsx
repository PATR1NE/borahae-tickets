"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { SHOWS } from "@/data/shows";
import { formatCurrency } from "@/utils/formatters";

const SERVICE_FEE_RATE = 0.1;

export default function CartPage() {
  const router = useRouter();
  const { isAuthenticated, isHydrated: isAuthHydrated } = useAuth();
  const { items, removeItem, isHydrated: isCartHydrated } = useCart();

  useEffect(() => {
    if (isAuthHydrated && !isAuthenticated) {
      router.replace("/login?redirect=/cart");
    }
  }, [isAuthHydrated, isAuthenticated, router]);

  if (!isAuthHydrated || !isCartHydrated || !isAuthenticated) {
    return (
      <main className="flex-1 bg-[#FAF8F8] flex items-center justify-center p-8 text-sm text-zinc-500">
        Carregando carrinho...
      </main>
    );
  }

  const detailedItems = items
    .map((item) => {
      const show = SHOWS.find((s) => s.id === item.showId);
      const sector = show?.sectors.find((sec) => sec.id === item.sectorId);

      if (!show || !sector) return null;

      const unitPrice =
        item.ticketType === "half" ? sector.halfPrice : sector.fullPrice;
      const itemTotal = unitPrice * item.quantity;

      return {
        id: item.id,
        showTitle: show.title,
        showDate: show.date,
        sectorName: sector.name,
        ticketType: item.ticketType,
        quantity: item.quantity,
        unitPrice,
        itemTotal,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const ticketsSubtotal = detailedItems.reduce(
    (acc, item) => acc + item.itemTotal,
    0
  );
  const serviceFee = ticketsSubtotal * SERVICE_FEE_RATE;
  const grandTotal = ticketsSubtotal + serviceFee;

  return (
    <main className="flex-1 bg-[#FAF8F8] text-zinc-900">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900 mb-6">
          Carrinho
        </h1>

        {detailedItems.length === 0 ? (
          <div className="bg-white rounded-2xl border border-zinc-200/80 p-10 text-center max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center mx-auto mb-4 text-zinc-500">
              <ShoppingBag size={22} />
            </div>
            <h2 className="text-lg font-extrabold text-zinc-900 mb-1">
              Seu carrinho está vazio
            </h2>
            <p className="text-sm text-zinc-500 mb-6">
              Escolha um show e selecione seus setores para continuar.
            </p>
            <Link
              href="/#proximos-shows"
              className="inline-flex items-center gap-2 rounded-lg bg-[#C81633] hover:bg-[#AD122C] text-white text-xs font-bold tracking-wider uppercase px-6 py-3.5 transition-colors"
            >
              <ArrowLeft size={16} />
              Ver shows disponíveis
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 bg-white rounded-2xl border border-zinc-200/80 divide-y divide-zinc-200/80 px-6">
              {detailedItems.map((item) => (
                <div
                  key={item.id}
                  className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-sm sm:text-base font-extrabold text-zinc-900">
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

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <span className="text-sm sm:text-base font-extrabold text-zinc-900">
                      {formatCurrency(item.itemTotal)}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="rounded-md border border-[#D31A38] text-[#D31A38] hover:bg-[#FCE8EC] text-[11px] font-bold tracking-wider uppercase px-3 py-1.5 transition-colors cursor-pointer"
                    >
                      Remover
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4 bg-white rounded-2xl border border-zinc-200/80 p-6">
              <div className="space-y-3 text-xs sm:text-sm">
                <div className="flex items-center justify-between text-zinc-700">
                  <span>Ingressos</span>
                  <span className="font-medium text-zinc-900">
                    {formatCurrency(ticketsSubtotal)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-zinc-700 pb-3 border-b border-zinc-200/80">
                  <span>Taxa de serviço (10%)</span>
                  <span className="font-medium text-zinc-900">
                    {formatCurrency(serviceFee)}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-base font-extrabold text-zinc-900">
                    Total
                  </span>
                  <span className="text-lg font-black text-zinc-900">
                    {formatCurrency(grandTotal)}
                  </span>
                </div>
              </div>

              <Link
                href="/checkout"
                className="mt-5 w-full block text-center rounded-lg bg-[#C81633] hover:bg-[#AD122C] text-white text-xs font-bold tracking-wider uppercase py-3.5 transition-colors"
              >
                Finalizar compra
              </Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}