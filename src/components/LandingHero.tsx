"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import Image from "next/image";

export default function LandingHero() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-sky-200 via-white to-white dark:from-gray-950 dark:via-gray-950 dark:to-gray-900">
      {/* Atmosphere layer */}
      <div className="pointer-events-none absolute inset-0 [background-image:radial-gradient(1000px_500px_at_50%_-10%,rgba(56,189,248,0.35),transparent),radial-gradient(800px_400px_at_70%_20%,rgba(59,130,246,0.25),transparent)]" />

      {/* Top navigation */}
      <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white grid place-items-center font-semibold">R</div>
          <span className="text-lg font-semibold tracking-tight">Raksha360</span>
        </div>
        <nav className="hidden gap-8 text-sm text-gray-600 dark:text-gray-300 md:flex">
          <a className="hover:text-gray-900 dark:hover:text-white transition" href="#features">Products</a>
          <a className="hover:text-gray-900 dark:hover:text-white transition" href="#employers">For Agencies</a>
          <a className="hover:text-gray-900 dark:hover:text-white transition" href="#resources">Resources</a>
        </nav>
        <div className="flex items-center gap-3" />
      </header>

      {/* Hero content */}
      <main className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-6 pt-16 text-center md:pt-28">
        <span className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/60 px-3 py-1 text-xs font-medium text-gray-700 backdrop-blur-sm ring-1 ring-inset ring-black/10 dark:bg-white/10 dark:text-gray-200 dark:ring-white/10">
          <Sparkles className="h-3.5 w-3.5" /> AI for resilient cities
        </span>
        <h1 className="max-w-3xl text-balance text-5xl font-serif tracking-tight text-gray-900 dark:text-white md:text-7xl">
          Own your citys safety
        </h1>
        <p className="mt-6 max-w-3xl text-pretty text-base leading-7 text-gray-600 dark:text-gray-300 md:text-lg">
          Real-time disaster intelligence, ambulance dispatch and evacuation planningall in one place. Built for smart-city command centers.
        </p>

        {/* CTA group */}
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row" />

        {/* Ask bar */}
        <div className="mt-12 w-full max-w-3xl rounded-2xl bg-white/60 p-2 backdrop-blur-md ring-1 ring-inset ring-black/10 dark:bg-white/10 dark:ring-white/10">
          <div className="flex items-center gap-3 rounded-xl bg-white/70 px-4 py-3 text-left text-sm text-gray-600 shadow-sm dark:bg-white/5 dark:text-gray-300">
            <span className="flex-1">Where are our ambulance delays today?</span>
            <button className="grid h-8 w-8 place-items-center rounded-full bg-gray-900 text-white shadow dark:bg-orange-500">
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-3 text-center text-xs text-gray-500 dark:text-gray-400">Track everything. Ask anything.</p>
        </div>

        {/* Logos row */}
        <div className="mt-14 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 opacity-80">
          <Image src="/vercel.svg" alt="press" width={80} height={18} />
          <Image src="/next.svg" alt="press" width={80} height={18} />
          <Image src="/globe.svg" alt="press" width={18} height={18} />
          <Image src="/window.svg" alt="press" width={18} height={18} />
        </div>
      </main>

      {/* Bottom gradient vignette */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-white to-transparent dark:from-gray-900" />
    </div>
  );
}


