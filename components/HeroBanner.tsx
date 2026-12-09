'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SHOWS } from '@/data/shows';
import { GeometricIllustration } from './GeometricIllustration';

export default function HeroBanner() {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Rotação automática a cada 5 segundos
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SHOWS.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev === 0 ? SHOWS.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % SHOWS.length);
  };

  const slide = SHOWS[currentSlide];

  return (
    <div className="relative w-full bg-[#121212] text-white rounded-2xl p-8 md:p-12 min-h-[360px] flex flex-col justify-between overflow-hidden">
      <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-8">
        {/* Informações do Show (Esquerda) */}
        <div className="md:col-span-8 z-10">
          <span className="text-red-600 font-bold tracking-widest text-xs uppercase mb-2 block">
            {slide.category}
          </span>
          <h2 className="text-4xl md:text-6xl font-black tracking-tight mb-4 uppercase">
            {slide.title}
          </h2>
          <p className="text-zinc-300 text-sm md:text-base max-w-xl mb-6">
            {slide.description}
          </p>
          <p className="text-xs md:text-sm font-semibold text-white mb-6">
            { `${slide.date} · ${slide.location}` }
          </p>
          <Link
            href={`/shows/${slide.id}`}
            className="inline-block bg-[#D31A38] hover:bg-red-700 text-white text-xs font-bold px-6 py-3 rounded-md uppercase tracking-wide transition-colors"
          >
            COMPRAR INGRESSO
          </Link>
        </div>

        {/* Ilustração/Arte do Show (Direita) */}
        <div className="md:col-span-4 flex justify-center items-center z-10">
          <GeometricIllustration type={slide.illustrationType} />
        </div>
      </div>

      {/* Rodapé do Banner: Indicadores + Botões de Navegação */}
      <div className="flex items-center justify-between mt-8 pt-4 z-10">
        {/* Barras Indicadoras (Esquerda) */}
        <div className="flex items-center gap-2">
          {SHOWS.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              aria-label={`Ir para o slide ${index + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${currentSlide === index ? 'w-8 bg-[#D31A38]' : 'w-4 bg-zinc-600'
                }`}
            />
          ))}
        </div>

        {/* Setas de Controle (Direita) */}
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrev}
            aria-label="Slide anterior"
            className="w-9 h-9 rounded-full border border-zinc-500 flex items-center justify-center text-white hover:border-white transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={handleNext}
            aria-label="Próximo slide"
            className="w-9 h-9 rounded-full border border-zinc-500 flex items-center justify-center text-white hover:border-white transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}