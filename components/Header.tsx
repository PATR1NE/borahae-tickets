"use client";

import { useState } from "react";
import Link from "next/link";
import { ShoppingBag, Ticket, User, LogOut, Menu, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);

  const { totalItems } = useCart();
  const { user, isAuthenticated, logout } = useAuth();

  const handleLinkClick = () => {
    setIsOpen(false);
  };

  const handleLogout = () => {
    logout();
    setIsOpen(false);
  };

  return (
    <header className="w-full bg-black text-white border-b border-zinc-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <div className="flex items-center">
          <Link
            href="/"
            className="text-xl sm:text-2xl font-black tracking-wider uppercase text-white hover:opacity-90 transition"
          >
            Borahae<span className="text-[#D31A38]">Tickets</span>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-6">
          <Link
            href="/#proximos-shows"
            className="bg-[#D31A38] hover:bg-red-700 text-white font-semibold px-4 py-2 rounded-lg transition-colors duration-200 flex items-center gap-2 text-sm shadow-md shadow-red-600/20"
          >
            <Ticket size={18} />
            <span>Shows</span>
          </Link>

          <Link
            href="/pedidos"
            className="hover:text-zinc-300 font-medium px-2 py-1 rounded-md transition-colors text-sm"
          >
            Pedidos
          </Link>

          <Link
            href="/cart"
            className="hover:text-zinc-300 font-medium px-2 py-1 rounded-md transition-colors text-sm flex items-center gap-1.5"
          >
            <ShoppingBag size={18} />
            <span>Carrinho ({totalItems})</span>
          </Link>

          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-300 font-medium px-2">
                Olá, {user.name.split(" ")[0]}
              </span>
              <button
                type="button"
                onClick={logout}
                className="border border-zinc-700 hover:bg-zinc-900 text-white font-medium px-3.5 py-2 rounded-lg transition-colors text-sm flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut size={16} />
                <span>Sair</span>
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="border border-zinc-700 hover:bg-zinc-900 text-white font-medium px-4 py-2 rounded-lg transition-colors text-sm flex items-center gap-1.5"
            >
              <User size={18} />
              <span>Entrar</span>
            </Link>
          )}
        </nav>

        <div className="flex md:hidden items-center gap-3">
          <Link
            href="/cart"
            aria-label="Carrinho de compras"
            className="text-white p-2 relative hover:text-zinc-300"
          >
            <ShoppingBag size={22} />
            <span className="absolute top-1 right-1 bg-[#D31A38] text-white text-[10px] min-w-4 h-4 px-1 rounded-full flex items-center justify-center font-bold">
              {totalItems}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Abrir menu de navegação"
            className="text-white p-2 rounded-lg hover:bg-zinc-900 transition-colors focus:outline-none"
          >
            {isOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden bg-black border-b border-zinc-800 px-4 pt-2 pb-6 space-y-3 transition-all">
          <Link
            href="/#proximos-shows"
            onClick={handleLinkClick}
            className="w-full bg-[#D31A38] hover:bg-red-700 text-white font-semibold px-4 py-3 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm shadow-md"
          >
            <Ticket size={18} />
            <span>Shows</span>
          </Link>

          <Link
            href="/pedidos"
            onClick={handleLinkClick}
            className="block text-zinc-300 hover:text-white font-medium px-3 py-2 rounded-md hover:bg-zinc-950 transition-colors text-base"
          >
            Pedidos
          </Link>

          <Link
            href="/cart"
            onClick={handleLinkClick}
            className="flex items-center justify-between text-zinc-300 hover:text-white font-medium px-3 py-2 rounded-md hover:bg-zinc-950 transition-colors text-base"
          >
            <span className="flex items-center gap-2">
              <ShoppingBag size={18} />
              Carrinho
            </span>
            <span className="bg-[#D31A38] text-white text-xs px-2 py-0.5 rounded-full font-bold">
              {totalItems} {totalItems === 1 ? "item" : "itens"}
            </span>
          </Link>

          {isAuthenticated && user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="w-full border border-zinc-700 hover:bg-zinc-900 text-white font-medium px-4 py-3 rounded-lg transition-colors text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <LogOut size={18} />
              <span>Sair ({user.name.split(" ")[0]})</span>
            </button>
          ) : (
            <Link
              href="/login"
              onClick={handleLinkClick}
              className="w-full border border-zinc-700 hover:bg-zinc-900 text-white font-medium px-4 py-3 rounded-lg transition-colors text-sm flex items-center justify-center gap-2"
            >
              <User size={18} />
              <span>Entrar</span>
            </Link>
          )}
        </div>
      )}
    </header>
  );
}