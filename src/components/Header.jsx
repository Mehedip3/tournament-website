
import React, { useState } from "react";
import { Trophy, Menu, X, ShieldCheck } from "lucide-react";
import config from "../utils/tournamentConfig";

export default function Header({ page, setPage }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = (target) => {
    setPage(target);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const links = [
    { name: "হোম", target: "home" },
    { name: "রেজিস্ট্রেশন", target: "register" },
    { name: "আবেদনের অবস্থা", target: "status" },
    { name: "টিম মালিক", target: "owner" },
    { name: "ফি যাচাই", target: "owner-status" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-green-950/10 bg-white/95 shadow-sm backdrop-blur-xl">

      <div className="mx-auto flex min-h-18 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">

        {/* Brand */}
        <button
          type="button"
          onClick={() => navigate("home")}
          className="flex min-w-0 items-center gap-3 text-left"
        >
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#E8F2DF] text-[#18583E] sm:h-12 sm:w-12">
            <Trophy size={25} />
          </div>

          <div className="min-w-0">
            <div className="text-xs font-black tracking-tight text-[#092D21] sm:text-lg">

              {config.title}{" "}

              <span className="text-[#C79A27]">
                {config.subtitle}
              </span>

            </div>

            <p className="mt-1 text-[10px] tracking-wider text-gray-500 sm:text-xs">
              {config.sportNameBN}
            </p>
          </div>
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-7 lg:flex">

          {links.map((link) => (
            <button
              key={link.target}
              type="button"
              onClick={() => navigate(link.target)}
              aria-current={page === link.target ? "page" : undefined}
              className={`whitespace-nowrap text-sm font-semibold transition hover:text-[#C79A27] ${
                page === link.target
                  ? "text-[#C79A27]"
                  : "text-[#163D2D]"
              }`}
            >
              {link.name}
            </button>
          ))}

          <button
            type="button"
            onClick={() => navigate("admin")}
            className="flex items-center gap-2 rounded-lg border border-[#D4E3D8] px-4 py-2.5 text-sm font-semibold text-[#163D2D] transition hover:bg-[#092D21] hover:text-white"
          >
            <ShieldCheck size={17} />
            অ্যাডমিন
          </button>

        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((value) => !value)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-green-950/10 bg-[#F2F6EF] text-[#092D21] lg:hidden"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <nav
          id="mobile-navigation"
          className="absolute inset-x-0 top-full border-t border-gray-100 bg-white p-4 shadow-xl lg:hidden"
        >

          <div className="flex flex-col gap-2">

            {links.map((link) => (
              <button
                key={link.target}
                type="button"
                onClick={() => navigate(link.target)}
                className={`rounded-xl px-4 py-3.5 text-left text-sm font-semibold transition ${
                  page === link.target
                    ? "bg-[#E8F2DF] text-[#18583E]"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                {link.name}
              </button>
            ))}

            <button
              type="button"
              onClick={() => navigate("admin")}
              className="mt-2 flex items-center gap-3 rounded-xl bg-[#092D21] px-4 py-3.5 text-sm font-semibold text-white"
            >
              <ShieldCheck size={18} />
              অ্যাডমিন
            </button>

          </div>

        </nav>
      )}

    </header>
  );
}
