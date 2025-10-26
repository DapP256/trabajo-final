"use client";

import React, { useMemo } from "react";

// Nota: para esta vista en el canvas, mockeamos el hook de auth para evitar dependencias externas.
// En tu app real, reemplazá este mock por: `import useAuthContext from "@/app/contexts/auth/useAuthContext";`
function useAuthContextMock() {
  return { user: { name: "Acme S.A." } } as { user: { name?: string } | null };
}

export default function NegociosDashboardView() {
  // Mocks para la vista
  const mesActual = "Septiembre 2025";
  const totalPagado = 378000; // ARS

  const publicacionesActivas = 7;
  const limitePublicaciones = 20;

  const ttaPromedio = 1.8; // horas
  const noShow = 3.2; // %

  const avisos = [
    { rol: "Mozo/a", sede: "Sucursal Centro", estado: "Activo", postulantes: 12, creado: "9/9/2025" },
    { rol: "Cocina", sede: "Sucursal Norte", estado: "Activo", postulantes: 7, creado: "11/9/2025" },
    { rol: "Cajero/a", sede: "Sucursal Centro", estado: "Pausado", postulantes: 3, creado: "6/9/2025" },
    { rol: "Delivery", sede: "Sucursal Oeste", estado: "Activo", postulantes: 6, creado: "13/9/2025" },
  ];

  const proximosTurnos = [
    {
      rol: "Mozo/a",
      sede: "Sucursal Centro",
      fecha: "21/9/2025",
      hora: "18:00–23:00",
      asignado: "M. López",
      estado: "Confirmado",
    },
    {
      rol: "Cocina",
      sede: "Sucursal Norte",
      fecha: "21/9/2025",
      hora: "12:00–16:00",
      asignado: "S. Gómez",
      estado: "Pendiente",
    },
    {
      rol: "Cajero/a",
      sede: "Sucursal Oeste",
      fecha: "22/9/2025",
      hora: "09:00–13:00",
      asignado: null,
      estado: "Sin cubrir",
    },
  ];

  const currency = useMemo(
    () => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }),
    []
  );

  const { user } = useAuthContextMock();

  return (
    <div className="min-h-screen w-full bg-white text-slate-900">
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* KPIs Superiores (sin buscador / sin fill rate / sin acciones rápidas) */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Publicaciones activas */}
          <KpiCard title="Publicaciones activas">
            <div className="text-2xl font-semibold">{publicacionesActivas}</div>
            <div className="text-xs text-slate-500">Límite {limitePublicaciones}</div>
          </KpiCard>

          {/* TTA promedio */}
          <KpiCard title="TTA (h)" subtitle="Tiempo medio de cobertura">
            <div className="text-2xl font-semibold">{ttaPromedio}</div>
          </KpiCard>

          {/* No-show */}
          <KpiCard title="No-show" subtitle="Incidencias reportadas">
            <div className="text-2xl font-semibold">{noShow}%</div>
          </KpiCard>

          {/* Finanzas (solo mes y total pagado) */}
          <div className="rounded-2xl border border-emerald-100 bg-white p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-slate-700">Finanzas</h3>
                <p className="text-xs text-slate-500">{mesActual}</p>
              </div>
            </div>
            <div className="mt-4">
              <p className="text-xs text-slate-500 mb-1">Total pagado</p>
              <p className="text-2xl font-semibold">{currency.format(totalPagado)}</p>
            </div>
          </div>
        </section>

        {/* Contenido inferior */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Avisos */}
          <div className="lg:col-span-2 rounded-2xl border border-emerald-100 bg-white p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-gray-900">Avisos</h3>
              <div className="text-sm text-slate-500">Publicaciones activas: {publicacionesActivas}</div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-600">
                    <th className="py-2 pr-3">Rol</th>
                    <th className="py-2 pr-3">Sede</th>
                    <th className="py-2 pr-3">Estado</th>
                    <th className="py-2 pr-3">Postulantes</th>
                    <th className="py-2 pr-3">Creado</th>
                    <th className="py-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {avisos.map((a, idx) => (
                    <tr key={idx} className="border-t border-gray-100">
                      <td className="py-2 pr-3 font-medium text-gray-900">{a.rol}</td>
                      <td className="py-2 pr-3">{a.sede}</td>
                      <td className="py-2 pr-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs ${a.estado === 'Activo' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                          {a.estado}
                        </span>
                      </td>
                      <td className="py-2 pr-3">{a.postulantes}</td>
                      <td className="py-2 pr-3">{a.creado}</td>
                      <td className="py-2 text-right">
                        <button className="rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-gray-700 hover:bg-gray-50">Ver</button>
                      </td>
                    </tr>
                  ))}
                  {avisos.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-6 text-center text-gray-500">No hay avisos publicados.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Próximos turnos */}
          <div className="space-y-4">
            <div className="rounded-2xl border border-emerald-100 bg-white p-4">
              <h3 className="text-base font-semibold text-gray-900 mb-3">Próximos turnos</h3>
              <div className="divide-y divide-gray-100 max-h-72 overflow-y-auto pr-1">
                {proximosTurnos.map((t, i) => (
                  <div key={i} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{t.rol} · <span className="text-gray-600">{t.sede}</span></p>
                      <p className="text-xs text-gray-600">{t.fecha} · {t.hora}</p>
                      <p className="text-xs text-gray-500">Asignado: {t.asignado ?? '—'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {t.estado === "Confirmado" ? (
                        <span className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-sm">{t.estado}</span>
                      ) : t.estado === "Pendiente" ? (
                        <span className="px-2 py-0.5 rounded-full text-xs bg-amber-100 text-amber-800">Pendiente</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-xs bg-gray-200 text-gray-700">{t.estado}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-white p-4">
              <h3 className="text-base font-semibold text-gray-900 mb-2">Finanzas resumidas</h3>
              <div className="text-2xl font-semibold">{currency.format(totalPagado)}</div>
              <p className="text-xs text-slate-500 mt-1">Mes: {mesActual}</p>
            </div>
          </div>
        </section>

        <footer className="text-xs text-gray-400 mt-6">© {new Date().getFullYear()} Manito · CABA/AMBA</footer>
      </main>
    </div>
  );
}

function KpiCard({ title, children, subtitle }: any) {
  return (
    <div className="bg-white/80 backdrop-blur-xl border border-emerald-100 rounded-2xl p-4 md:p-5 shadow-sm">
      <p className="text-xs text-gray-600 mb-1">{title}</p>
      <div className="text-2xl font-semibold text-gray-900">{children}</div>
      {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
    </div>
  );
}
