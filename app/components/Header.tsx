"use client";

import React from "react";
import useAuthContext from "@/app/contexts/auth/useAuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Header() {
  const { user } = useAuthContext();
  const router = useRouter();

  const imageUrl = "https://cdn.builder.io/api/v1/image/assets%2Fc11cc7e2c07442cf8f69e300d5f9e051%2F279f80dc54c7410480b0fd3965e19ecc?format=webp&width=800";

  return (
    <header className="fixed top-0 left-0 right-0 z-30 bg-white border-b border-emerald-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push('/negocios')} aria-label="Abrir dashboard negocios" className="h-9 w-9 rounded-full bg-emerald-600 text-white grid place-items-center font-bold">M</button>
          <div>
            <div className="text-sm font-semibold text-slate-800">Dashboard · {user?.name ?? "Usuario"}</div>
            <div className="text-xs text-slate-500">Resumen operativo y financiero</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <button
              onClick={() => router.push('/mi-plan')}
              className="flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-amber-700 text-sm hover:opacity-90"
              aria-label="Ver mi plan"
            >
              <img src={imageUrl} alt="Plan" className="h-6" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
