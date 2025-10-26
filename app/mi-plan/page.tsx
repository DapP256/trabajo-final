"use client";

import React from "react";
import useAuthContext from "@/app/contexts/auth/useAuthContext";

export default function MiPlanPage() {
  const { user } = useAuthContext();

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-semibold mb-2">Mi plan</h1>
        <p className="text-sm text-slate-600 mb-6">Cuenta: {user?.name ?? user?.email}</p>

        <div className="rounded-2xl border border-emerald-100 bg-white p-6 mb-6">
          <h2 className="text-lg font-medium">Plan actual</h2>
          <p className="text-sm text-slate-600 mt-1">Profesional · Plan contratado</p>
          <div className="mt-4 flex items-center gap-4">
            <div className="rounded-full bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 text-xs font-medium">Plan Profesional</div>
            <div className="text-sm text-slate-700">Facturación mensual · ARS 14.900</div>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-6">
          <h2 className="text-lg font-medium mb-3">Cambiar plan</h2>
          <p className="text-sm text-slate-600 mb-4">Seleccioná un nuevo plan para ver detalles y proceder al cambio.</p>

          {/* Embed the plan selector component */}
          <EmpresaElegirPlan currentPlanId="profesional" />
        </div>
      </div>
    </div>
  );
}

function EmpresaElegirPlan({ currentPlanId = 'profesional', initialPeriod = 'monthly', plans = defaultPlans(), onSelectPlan }: any) {
  const { user } = useAuthContext();
  const [period, setPeriod] = React.useState(initialPeriod);
  const [selected, setSelected] = React.useState<any | null>(null);

  const currency = (n: number) => n.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
  const priceFor = (p: any, prd: string) => (prd === 'monthly' ? p.priceMonthly : Math.round(p.priceMonthly * 10));

  const confirmSelect = () => {
    if (!selected) return;
    onSelectPlan?.({ planId: selected.id, period });
    alert(`Plan seleccionado: ${selected.name} (${period === 'monthly' ? 'Mensual' : 'Anual (prepago)'})`);
    setSelected(null);
  };

  const features = React.useMemo(() => featureMatrix(), []);

  return (
    <div>
      {/* Period toggle */}
      <div className="flex items-center gap-2 bg-white/80 border border-emerald-100 rounded-xl p-1 mb-4 inline-block">
        <button onClick={() => setPeriod('monthly')} className={`px-3 py-1.5 text-sm rounded-lg ${period === 'monthly' ? 'bg-emerald-600 text-white' : 'text-gray-700 hover:bg-gray-50'}`}>
          Mensual
        </button>
        <button onClick={() => setPeriod('yearly')} className={`px-3 py-1.5 text-sm rounded-lg ${period === 'yearly' ? 'bg-emerald-600 text-white' : 'text-gray-700 hover:bg-gray-50'}`}>
          Anual <span className="text-xs opacity-70">(12× al precio de 10)</span>
        </button>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {plans.map((p: any) => (
          <article key={p.id} className={`rounded-2xl border ${p.recommended ? 'border-emerald-300' : 'border-emerald-100'} bg-white/80 backdrop-blur-xl shadow-sm p-5 flex flex-col`}>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {p.name}{' '}
                  {p.id === currentPlanId && (
                    <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 align-middle">Actual</span>
                  )}
                </h3>
                <p className="text-sm text-gray-500">{p.tagline}</p>
              </div>
              {p.recommended && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">Recomendado</span>
              )}
            </div>

            <div className="mt-4">
              <div className="text-3xl font-semibold text-gray-900">
                {currency(priceFor(p, period))}
                <span className="text-base text-gray-500 font-normal">/{period === 'monthly' ? 'mes' : 'año'}</span>
              </div>
              {period === 'yearly' && (
                <p className="text-xs text-gray-500">Equivale a {currency(Math.round(priceFor(p, 'yearly') / 12))} / mes</p>
              )}
            </div>

            <ul className="mt-4 space-y-2 text-sm text-gray-700 flex-1">
              {p.highlights.map((h: any, idx: number) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-0.5">✓</span>
                  <span>{h}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5">
              {p.id === currentPlanId ? (
                <button disabled className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-sm text-gray-500 cursor-not-allowed">Tu plan actual</button>
              ) : (
                <button onClick={() => setSelected(p)} className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 text-sm">Elegir {p.name}</button>
              )}
            </div>
          </article>
        ))}
      </section>

      <section className="mt-6 bg-white/80 backdrop-blur-xl border border-emerald-100 rounded-2xl p-4 md:p-6 shadow-sm">
        <h2 className="text-base font-semibold text-gray-900 mb-3">Comparar planes</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-gray-600">
                <th className="py-2 pr-3">Funcionalidad</th>
                {plans.map((p: any) => (
                  <th key={p.id} className="py-2 pr-3">{p.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {features.map((f: any) => (
                <tr key={f.name} className="border-t border-gray-100">
                  <td className="py-2 pr-3 text-gray-700">{f.name}</td>
                  {plans.map((p: any) => (
                    <td key={p.id} className="py-2 pr-3">{f.byPlan[p.id]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-500 mt-3">• Sin reposición de publicaciones en todos los planes.</p>
      </section>

      <footer className="text-xs text-gray-400 mt-6">© {new Date().getFullYear()} Manito · Empresa</footer>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={() => setSelected(null)} aria-hidden="true"></div>
          <div role="dialog" aria-modal="true" className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900">Confirmar plan</h3>
            <p className="text-sm text-gray-600 mt-2">Vas a cambiar al plan <strong>{selected.name}</strong> con facturación <strong>{period === 'monthly' ? 'mensual' : 'anual (prepago)'}</strong>.</p>
            <p className="text-sm text-gray-600 mt-1">Precio: <strong>{currency(priceFor(selected, period))}</strong> / {period === 'monthly' ? 'mes' : 'año'}.</p>
            <div className="mt-6 flex flex-col sm:flex-row sm:justify-end gap-2">
              <button onClick={() => setSelected(null)} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 hover:bg-gray-50">Cancelar</button>
              <button onClick={confirmSelect} className="rounded-lg bg-emerald-600 px-3 py-2 text-sm text-white hover:bg-emerald-700">Confirmar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function defaultPlans() {
  return [
    { id: 'esencial', name: 'Esencial', tagline: 'Para locales con pocas publicaciones activas', priceMonthly: 9900, highlights: ['Comisión 8%', 'Hasta 5 publicaciones activas', 'Liberación en 2 días hábiles', 'Analítica básica', 'Soporte por chat'] },
    { id: 'profesional', name: 'Profesional', tagline: 'Más capacidad y SLA de soporte', priceMonthly: 14900, recommended: true, highlights: ['Comisión 5%', 'Hasta 20 publicaciones activas', 'Liberación en 1 día hábil', 'Analítica intermedia', 'Soporte chat (SLA < 4 h)'] },
    { id: 'enterprise', name: 'Enterprise', tagline: 'Ilimitado, BI y soporte prioritario', priceMonthly: 19900, highlights: ['Comisión 3%', 'Publicaciones ilimitadas', 'Liberación inmediata', 'Analítica avanzada/BI', 'Soporte prioritario', 'Integraciones (API/Webhooks), SSO opcional, roles avanzados y auditoría, prioridad de matching, cobertura ≤ 2 h'] }
  ];
}

function featureMatrix() {
  const dash = <span className="text-gray-400">—</span>;
  const mk = (name: any, esencial: any, profesional: any, enterprise: any) => ({ name, byPlan: { esencial, profesional, enterprise } });
  return [
    mk('Precio mensual (ARS)', '$9.900/mes', '$14.900/mes', '$19.900/mes'),
    mk('Comisión por servicio', '8%', '5%', '3%'),
    mk('Publicaciones activas', '5', '20', 'Ilimitadas'),
    mk('Liberación de pagos', '2 días hábiles', '1 día hábil', 'Inmediata'),
    mk('Analítica', 'Básica', 'Intermedia', 'Avanzada/BI'),
    mk('Soporte', 'Chat', 'Chat (SLA < 4 h)', 'Prioritario'),
    mk('Extras', dash, dash, 'Integraciones (API/Webhooks), SSO opcional, roles avanzados y auditoría, prioridad de matching, cobertura ≤ 2 h')
  ];
}
