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