
import React from "react";
import {
  Trophy,
  ShieldCheck,
  ArrowUp,
} from "lucide-react";

import config from "../utils/tournamentConfig";

export default function Footer({ setPage }) {
  const navigate = (page) => {
    setPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-[#092D21] text-white">

      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-12">

        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-3">

              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/10 text-amber-400">
                <Trophy size={26} />
              </div>

              <div>
                <h2 className="text-lg font-black">
                  {config.title}{" "}
                  <span className="text-amber-400">
                    {config.subtitle}
                  </span>
                </h2>

                <p className="mt-1 text-xs text-white/60">
                  {config.sportNameBN}
                </p>
              </div>

            </div>

            <p className="mt-5 max-w-sm text-sm leading-7 text-white/65">
              অনলাইনে খেলোয়াড় নিবন্ধন, আবেদনের অবস্থা
              যাচাই এবং জার্সির তথ্য জমা দেওয়ার প্ল্যাটফর্ম।
            </p>
          </div>

          {/* Quick Links */}
          <div>

            <h3 className="mb-5 text-base font-bold text-amber-400">
              প্রয়োজনীয় লিংক
            </h3>

            <div className="flex flex-col items-start gap-4 text-sm text-white/75">

              <button
                onClick={() => navigate("home")}
                className="transition hover:text-amber-400"
              >
                হোম
              </button>

              <button
                onClick={() => navigate("register")}
                className="transition hover:text-amber-400"
              >
                খেলোয়াড় নিবন্ধন
              </button>

              <button
                onClick={() => navigate("status")}
                className="transition hover:text-amber-400"
              >
                আবেদনের অবস্থা
              </button>

              <button
                onClick={() => navigate("admin")}
                className="transition hover:text-amber-400"
              >
                অ্যাডমিন প্যানেল
              </button>

            </div>
          </div>

          {/* Information */}
          <div>

            <h3 className="mb-5 text-base font-bold text-amber-400">
              নিবন্ধন সংক্রান্ত তথ্য
            </h3>

            <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4">

              <ShieldCheck
                size={24}
                className="shrink-0 text-amber-400"
              />

              <p className="text-sm leading-7 text-white/70">
                তোমার আবেদন অ্যাডমিন কর্তৃক যাচাই করা হবে।
                রেজিস্ট্রেশন আইডি সংরক্ষণ করো।
              </p>

            </div>

          </div>

        </div>

        {/* Copyright */}
        <div className="mt-10 flex flex-col items-center justify-between gap-5 border-t border-white/10 pt-6 sm:flex-row">

          <p className="text-center text-xs leading-6 text-white/50">
            © {new Date().getFullYear()} Tournament Registration.
            All rights reserved.
          </p>

          <button
            type="button"
            aria-label="Back to top"
            onClick={() =>
              window.scrollTo({
                top: 0,
                behavior: "smooth",
              })
            }
            className="grid h-10 w-10 place-items-center rounded-xl border border-white/20 text-white transition hover:bg-amber-400 hover:text-[#092D21]"
          >
            <ArrowUp size={20} />
          </button>

        </div>

      </div>

    </footer>
  );
}
