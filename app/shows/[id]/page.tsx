'use client';

import { Suspense, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Info } from 'lucide-react';
import { SHOWS } from '@/data/shows';
import { GeometricIllustration } from '@/components/GeometricIllustration';
import { formatCurrency } from '@/utils/formatters';
import { MAX_TOTAL_TICKETS, useCart } from '@/context/CartContext';

type TicketType = 'full' | 'half';
type StatusMessage = {
  success: boolean;
  message: string;
};

function ShowDetailsContent() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? '1';

  const show = SHOWS.find((item) => item.id === Number(id)) ?? SHOWS[0];

  const [selectedSectorId, setSelectedSectorId] = useState(show.sectors[0].id);
  const [ticketType, setTicketType] = useState<TicketType>('half');
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState<StatusMessage | null>(null);

  const { addItem, totalCpfTickets, purchasedTicketsCount } = useCart();

  const selectedSector =
    show.sectors.find((s) => s.id === selectedSectorId) ?? show.sectors[0];

  const unitPrice =
    ticketType === 'full' ? selectedSector.fullPrice : selectedSector.halfPrice;

  const subtotal = unitPrice * quantity;

  function handleAddToCart() {
    const result = addItem({
      id: Date.now(),
      showId: show.id,
      sectorId: selectedSector.id,
      ticketType,
      quantity,
      subtotal,
    });

    setStatus({
      success: result.success,
      message: result.success
        ? `${quantity}x ${selectedSector.name} (${ticketType === 'full' ? 'Inteira' : 'Meia'}) — ${formatCurrency(subtotal)}`
        : result.message,
    });
  }

  return (
    <div className="min-h-screen bg-[#f8f8f8] text-zinc-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-white border border-zinc-300 hover:bg-zinc-100 text-zinc-900 text-xs font-bold px-4 py-2.5 rounded-md uppercase"
          >
            <ArrowLeft size={14} />
            <span>Voltar</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="lg:col-span-5 bg-[#121212] text-white rounded-2xl p-8 flex flex-col justify-between min-h-[400px]">
            <div className="flex-1 flex items-center justify-center py-6">
              <GeometricIllustration type={show.illustrationType} />
            </div>

            <div>
              <span className="text-[#D31A38] font-bold text-xs tracking-widest uppercase block mb-2">
                {show.category}
              </span>
              <h1 className="text-3xl sm:text-4xl font-black uppercase mb-3">
                {show.title}
              </h1>
              <p className="text-sm font-semibold text-white mb-1">{show.date}</p>
              <p className="text-xs text-zinc-400">{show.location}</p>
            </div>
          </aside>

          <section className="lg:col-span-7 space-y-8">
            <div>
              <h2 className="text-lg font-extrabold mb-3">1. Escolha o setor</h2>
              <div className="space-y-3">
                {show.sectors.map((sector) => {
                  const active = sector.id === selectedSector.id;
                  return (
                    <button
                      key={sector.id}
                      type="button"
                      onClick={() => {
                        setSelectedSectorId(sector.id);
                        setStatus(null);
                      }}
                      className={`w-full text-left bg-white rounded-xl p-4 flex items-center justify-between ${
                        active
                          ? 'border-2 border-[#D31A38]'
                          : 'border border-zinc-200 hover:border-zinc-400'
                      }`}
                    >
                      <div>
                        <p className="font-bold">{sector.name}</p>
                        <p className="text-xs text-zinc-500">{sector.description}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{formatCurrency(sector.fullPrice)}</p>
                        <p className="text-xs text-zinc-500">
                          meia {formatCurrency(sector.halfPrice)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h2 className="text-lg font-extrabold mb-3">2. Tipo</h2>
                <div className="inline-flex rounded-lg border border-zinc-300 overflow-hidden bg-white">
                  <button
                    type="button"
                    onClick={() => {
                      setTicketType('full');
                      setStatus(null);
                    }}
                    className={`px-5 py-2.5 text-sm font-bold ${
                      ticketType === 'full'
                        ? 'bg-[#121212] text-white'
                        : 'text-zinc-900'
                    }`}
                  >
                    Inteira
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTicketType('half');
                      setStatus(null);
                    }}
                    className={`px-5 py-2.5 text-sm font-bold ${
                      ticketType === 'half'
                        ? 'bg-[#121212] text-white'
                        : 'text-zinc-900'
                    }`}
                  >
                    Meia
                  </button>
                </div>
              </div>

              <div>
                <h2 className="text-lg font-extrabold mb-3">3. Quantidade</h2>
                <div className="inline-flex items-center rounded-lg border border-zinc-300 bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      setQuantity((q) => Math.max(1, q - 1));
                      setStatus(null);
                    }}
                    disabled={quantity <= 1}
                    className="px-4 py-2.5 font-bold hover:bg-zinc-100 disabled:opacity-40"
                  >
                    -
                  </button>
                  <span className="px-5 py-2.5 text-sm font-bold border-x border-zinc-300">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setQuantity((q) => Math.min(MAX_TOTAL_TICKETS, q + 1));
                      setStatus(null);
                    }}
                    disabled={quantity >= MAX_TOTAL_TICKETS}
                    className="px-4 py-2.5 font-bold hover:bg-zinc-100 disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 text-blue-900 rounded-xl p-4 flex items-start gap-3 text-xs sm:text-sm">
              <Info size={18} className="text-blue-600 shrink-0 mt-0.5" />
              <p>
                <strong>Informação:</strong> meia-entrada vale para estudantes, idosos, PcD e professores. Leve o documento no dia do show.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-lg font-extrabold">Subtotal</span>
                <span className="text-xl font-black">{formatCurrency(subtotal)}</span>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="w-full bg-[#D31A38] hover:bg-red-700 text-white font-bold py-3.5 rounded-lg uppercase text-sm cursor-pointer"
              >
                Adicionar ao carrinho
              </button>

              {status && (
                <p
                  className={`text-xs sm:text-sm font-semibold rounded-lg px-4 py-2.5 ${
                    status.success
                      ? 'text-emerald-700 bg-emerald-50 border border-emerald-200'
                      : 'text-red-700 bg-red-50 border border-red-200'
                  }`}
                >
                  {status.message}
                </p>
              )}

              <p className="text-xs text-zinc-500">
                Limite de {MAX_TOTAL_TICKETS} ingressos por CPF ({totalCpfTickets}/{MAX_TOTAL_TICKETS} utilizados
                {purchasedTicketsCount > 0 ? ` · ${purchasedTicketsCount} já comprado(s)` : ''}).
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function ShowPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-zinc-500">Carregando show...</div>}>
      <ShowDetailsContent />
    </Suspense>
  );
}