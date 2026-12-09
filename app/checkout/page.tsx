"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { formatCpf, useAuth } from "@/context/AuthContext";
import { MAX_TOTAL_TICKETS, useCart } from "@/context/CartContext";
import { useOrders, type OrderItemSummary } from "@/context/OrdersContext";
import { SHOWS } from "@/data/shows";
import { formatCurrency } from "@/utils/formatters";

type PaymentMethod = "Pix" | "Cartão de crédito" | "Boleto";

const PAYMENT_OPTIONS: PaymentMethod[] = [
  "Pix",
  "Cartão de crédito",
  "Boleto",
];

const HALF_PRICE_DOCUMENTS = [
  { value: "nao-aplicavel", label: "Não aplicável" },
  { value: "estudante", label: "Carteira de Identificação Estudantil (CIE)" },
  { value: "idoso", label: "Documento de identidade — Idoso (60+ anos)" },
  { value: "pcd", label: "Cartão BPC / Laudo ou Carteira PcD" },
  { value: "id-jovem", label: "ID Jovem (Jovens de baixa renda)" },
  { value: "professor", label: "Comprovante funcional / Holerite (Professor)" },
];

const SERVICE_FEE_RATE = 0.1;

function formatPhoneMask(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user, isAuthenticated, isHydrated: isAuthHydrated } = useAuth();
  const {
    items,
    totalCpfTickets,
    clearCart,
    isHydrated: isCartHydrated,
  } = useCart();
  const { createOrder } = useOrders();

  const [fullName, setFullName] = useState("");
  const [cpf, setCpf] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Pix");
  const [halfPriceDocument, setHalfPriceDocument] =
    useState<string>("nao-aplicavel");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasAccountCpf = Boolean(user?.cpf && user.cpf.replace(/\D/g, "").length === 11);

  useEffect(() => {
    if (user) {
      setFullName((prev) => prev || user.name);
      setEmail((prev) => prev || user.email);
      if (user.cpf) {
        setCpf((prev) => prev || formatCpf(user.cpf));
      }
    }
  }, [user]);

  useEffect(() => {
    if (isAuthHydrated && !isAuthenticated) {
      router.replace("/login?redirect=/checkout");
    }
  }, [isAuthHydrated, isAuthenticated, router]);

  const detailedItems: OrderItemSummary[] = items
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
    .filter((item): item is OrderItemSummary => item !== null);

  const hasHalfPriceTicket = detailedItems.some(
    (item) => item.ticketType === "half"
  );

  useEffect(() => {
    if (!isCartHydrated) return;
    if (hasHalfPriceTicket && halfPriceDocument === "nao-aplicavel") {
      setHalfPriceDocument("estudante");
    } else if (!hasHalfPriceTicket && halfPriceDocument !== "nao-aplicavel") {
      setHalfPriceDocument("nao-aplicavel");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCartHydrated, hasHalfPriceTicket]);

  useEffect(() => {
    if (
      isAuthHydrated &&
      isCartHydrated &&
      isAuthenticated &&
      detailedItems.length === 0 &&
      !isSubmitting
    ) {
      router.replace("/cart");
    }
  }, [
    isAuthHydrated,
    isCartHydrated,
    isAuthenticated,
    detailedItems.length,
    isSubmitting,
    router,
  ]);

  if (
    !isAuthHydrated ||
    !isCartHydrated ||
    !isAuthenticated ||
    detailedItems.length === 0
  ) {
    return (
      <main className="flex-1 bg-[#FAF8F8] flex items-center justify-center p-8 text-sm text-zinc-500">
        Carregando dados da compra...
      </main>
    );
  }

  const ticketsSubtotal = detailedItems.reduce(
    (acc, item) => acc + item.itemTotal,
    0
  );
  const serviceFee = ticketsSubtotal * SERVICE_FEE_RATE;
  const grandTotal = ticketsSubtotal + serviceFee;

  function handleConfirmOrder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedName = fullName.trim();
    const cpfDigits = cpf.replace(/\D/g, "");
    const trimmedEmail = email.trim();
    const phoneDigits = phone.replace(/\D/g, "");

    if (!trimmedName) {
      setErrorMessage("preencha o nome completo.");
      return;
    }

    if (cpfDigits.length !== 11) {
      setErrorMessage("o CPF precisa ter 11 dígitos.");
      return;
    }

    if (totalCpfTickets > MAX_TOTAL_TICKETS) {
      setErrorMessage(
        `este CPF excedeu o limite máximo de ${MAX_TOTAL_TICKETS} ingressos.`
      );
      return;
    }

    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setErrorMessage("informe um e-mail válido.");
      return;
    }

    if (phoneDigits.length < 10) {
      setErrorMessage("informe um telefone válido com DDD.");
      return;
    }

    if (hasHalfPriceTicket && halfPriceDocument === "nao-aplicavel") {
      setErrorMessage(
        "selecione o documento de meia-entrada correspondente ao seu ingresso."
      );
      return;
    }

    if (!acceptedTerms) {
      setErrorMessage("você precisa aceitar os termos de compra para continuar.");
      return;
    }

    setIsSubmitting(true);

    const created = createOrder({
      items: detailedItems,
      ticketsSubtotal,
      serviceFee,
      totalPaid: grandTotal,
      paymentMethod,
    });

    if (!created) {
      setIsSubmitting(false);
      setErrorMessage("não foi possível confirmar o pedido. Tente novamente.");
      return;
    }

    clearCart();
    router.push(`/pedidos?confirmed=${encodeURIComponent(created.id)}`);
  }

  return (
    <main className="flex-1 bg-[#FAF8F8] text-zinc-900">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-900">
            Dados da compra
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Protótipo: nenhum pagamento é processado.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleConfirmOrder}
            noValidate
            className="lg:col-span-7 bg-white rounded-2xl border border-zinc-200/80 p-6 sm:p-7 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-[11px] font-bold tracking-wider uppercase text-zinc-700 mb-1.5"
                >
                  Nome completo
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Digite seu nome completo"
                  className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#D31A38] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-cpf"
                  className="block text-[11px] font-bold tracking-wider uppercase text-zinc-700 mb-1.5"
                >
                  CPF
                </label>
                <input
                  id="checkout-cpf"
                  type="text"
                  inputMode="numeric"
                  value={cpf}
                  readOnly={hasAccountCpf}
                  onChange={(e) => {
                    if (hasAccountCpf) return;
                    setCpf(formatCpf(e.target.value));
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="000.000.000-00"
                  className={`w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#D31A38] transition-colors ${
                    hasAccountCpf ? "bg-zinc-50 text-zinc-600 cursor-not-allowed" : ""
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="checkout-email"
                  className="block text-[11px] font-bold tracking-wider uppercase text-zinc-700 mb-1.5"
                >
                  E-mail
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="Digite seu e-mail"
                  className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#D31A38] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-[11px] font-bold tracking-wider uppercase text-zinc-700 mb-1.5"
                >
                  Telefone
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => {
                    setPhone(formatPhoneMask(e.target.value));
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="(00) 00000-0000"
                  className="w-full rounded-lg border border-zinc-300 px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#D31A38] transition-colors"
                />
              </div>
            </div>

            <div>
              <span className="block text-[11px] font-bold tracking-wider uppercase text-zinc-700 mb-2">
                Forma de pagamento
              </span>
              <div className="flex flex-wrap gap-2.5">
                {PAYMENT_OPTIONS.map((option) => {
                  const isSelected = paymentMethod === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setPaymentMethod(option);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[#121212] text-white border border-[#121212]"
                          : "bg-white text-zinc-800 border border-zinc-300 hover:border-zinc-400"
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="half-price-doc"
                className="block text-[11px] font-bold tracking-wider uppercase text-zinc-700 mb-1.5"
              >
                Documento de meia-entrada
              </label>
              <select
                id="half-price-doc"
                value={halfPriceDocument}
                onChange={(e) => {
                  setHalfPriceDocument(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                className="w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:outline-none focus:border-[#D31A38] transition-colors"
              >
                {HALF_PRICE_DOCUMENTS.map((doc) => (
                  <option key={doc.value} value={doc.value}>
                    {doc.label}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-zinc-800 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => {
                  setAcceptedTerms(e.target.checked);
                  if (errorMessage) setErrorMessage(null);
                }}
                className="w-4 h-4 rounded border-zinc-300 accent-[#C81633] cursor-pointer"
              />
              <span>Li e aceito os termos de compra</span>
            </label>

            {errorMessage && (
              <div
                role="alert"
                className="flex items-center gap-2.5 rounded-lg bg-[#FCE8EC] px-3.5 py-3 text-xs text-[#B91C3C] font-medium"
              >
                <AlertCircle size={16} className="shrink-0 text-[#D31A38]" />
                <span>
                  <strong className="font-bold">Erro:</strong> {errorMessage}
                </span>
              </div>
            )}

            <div className="flex items-center gap-2.5 rounded-lg bg-[#FEF3C7] px-3.5 py-3 text-xs text-[#92400E] font-medium">
              <AlertCircle size={16} className="shrink-0 text-[#D97706]" />
              <span>
                <strong className="font-bold">Atenção:</strong> protótipo, nenhum
                pagamento é processado.
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-lg bg-[#C81633] hover:bg-[#AD122C] disabled:bg-zinc-400 text-white text-xs font-bold tracking-wider uppercase py-3.5 transition-colors cursor-pointer"
            >
              {isSubmitting ? "Confirmando pedido..." : "Confirmar pedido"}
            </button>
          </form>

          <aside className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl border border-zinc-200/80 p-6">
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
            </div>

            <div className="bg-white rounded-2xl border border-zinc-200/80 divide-y divide-zinc-200/80 px-6">
              {detailedItems.map((item) => (
                <div
                  key={item.id}
                  className="py-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-xs sm:text-sm font-extrabold text-zinc-900">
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

                    <p className="text-[11px] text-zinc-500 mt-1">
                      {item.showDate} · {item.quantity} ×{" "}
                      {formatCurrency(item.unitPrice)}
                    </p>
                  </div>

                  <span className="text-xs sm:text-sm font-extrabold text-zinc-900 shrink-0">
                    {formatCurrency(item.itemTotal)}
                  </span>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}