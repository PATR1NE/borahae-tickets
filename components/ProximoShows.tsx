import Link from 'next/link';
import { SHOWS } from '@/data/shows';
import { GeometricIllustration } from './GeometricIllustration';
import { formatCurrency } from '@/utils/formatters';

export default function ProximoShows() {
  return (
    <section id="proximos-shows" className="mt-12 mb-16">
      {/* Título da Seção */}
      <div className="mb-6">
        <h2 className="text-2xl md:text-3xl font-black tracking-tight text-zinc-900">
          Próximos shows
        </h2>
        <p className="text-xs md:text-sm text-zinc-500 mt-1">
          Protótipo: artistas, datas e valores fictícios.
        </p>
      </div>

      {/* Grid de Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {SHOWS.map((show) => (
          <div
            key={show.id}
            className="bg-white rounded-xl border border-zinc-200 overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
          >
            {/* Bloco Superior (Card Escuro com a Arte) */}
            <div className="bg-[#121212] p-6 h-64 flex items-center justify-center relative overflow-hidden">
              <GeometricIllustration type={show.illustrationType} />
            </div>

            {/* Informações do Show */}
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <span className="text-[#D31A38] font-bold text-[10px] md:text-xs tracking-widest uppercase block mb-1">
                  {show.category}
                </span>
                <h3 className="text-xl font-extrabold text-zinc-900 mb-2">
                  {show.title}
                </h3>
                <p className="text-xs md:text-sm font-semibold text-zinc-800 mb-1">
                  {show.date}
                </p>
                <p className="text-xs text-zinc-500 mb-4">
                  {show.location}
                </p>
              </div>

              <div>
                <p className="text-xs text-zinc-700 font-medium mb-4">
                  {`A partir de ${formatCurrency(show.price)} (meia)`}
                </p>

                <Link
                  href={`/shows/${show.id}`}
                  className="w-full bg-[#121212] hover:bg-black text-white text-xs font-bold py-3 rounded-md uppercase tracking-wide block text-center transition-colors"
                >
                  Ver Setores
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}