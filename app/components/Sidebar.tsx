"use client";

"use client";

import React, { useState } from "react";
import useAuthContext from "@/app/contexts/auth/useAuthContext";
import { useRouter } from "next/navigation";

function SideBar() {
  const router = useRouter();
  const { handleLogout } = useAuthContext();
  const [open, setOpen] = useState(false);

  const items: { label: string; path?: string; action?: () => void }[] = [
    { label: "Datos Personales", path: "/datos-personales" },
    { label: "Documentacion", path: "/documentacion" },
    { label: "Mi plan", path: "/mi-plan" },
    { label: "Medios de Pago", path: "/medios-de-pago" },
    { label: "Avisos", path: "/avisos" },
    { label: "Cerrar sesion", action: () => { handleLogout?.(); } },
  ];

  const handleClick = (item: typeof items[number]) => {
    if (item.action) return item.action();
    if (item.path) router.push(item.path);
    setOpen(false);
  };

  return (
    <>
      {/* Mobile toggle button */}
      <button
        aria-label="Open menu"
        onClick={() => setOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 h-10 w-10 rounded-md bg-white border border-slate-200 shadow-sm grid place-items-center text-slate-700"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 transition-opacity ${open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'} lg:hidden`}
        onClick={() => setOpen(false)}
      >
        <div className="absolute inset-0 bg-black/30" />
      </div>

      {/* Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform bg-white border-r border-slate-100 p-4 flex flex-col transition-transform duration-200 ease-in-out
          ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:block lg:w-64`}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-sm font-semibold text-slate-700">Cuenta</h3>
          <button className="lg:hidden p-1 rounded-md hover:bg-slate-100" onClick={() => setOpen(false)} aria-label="Cerrar">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <nav className="flex flex-col gap-1">
          {items.map((it) => (
            <button
              key={it.label}
              onClick={() => handleClick(it)}
              className="text-left rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
            >
              {it.label}
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-4 text-xs text-slate-400">
          <div>© {new Date().getFullYear()} Manito</div>
        </div>
      </aside>
    </>
  );
}

export default SideBar;
