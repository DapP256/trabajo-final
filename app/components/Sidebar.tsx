"use client";

import React from "react";
import useAuthContext from "@/app/contexts/auth/useAuthContext";
import { useRouter } from "next/navigation";

function SideBar() {
  const router = useRouter();
  const { handleLogout } = useAuthContext();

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
  };

  return (
    <aside className="sidebar-container w-64 min-h-screen bg-white border-r border-slate-100 p-4 flex flex-col">
      <div className="sidebar-header mb-6">
        <h3 className="sidebar-title text-sm font-semibold text-slate-700">Cuenta</h3>
      </div>

      <nav className="sidebar-nav flex flex-col gap-1">
        {items.map((it) => (
          <button
            key={it.label}
            onClick={() => handleClick(it)}
            className="sidebar-item text-left rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
          >
            {it.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer mt-auto pt-4 text-xs text-slate-400">
        <div>© {new Date().getFullYear()} Manito</div>
      </div>
    </aside>
  );
}

export default SideBar;
