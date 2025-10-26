"use client";

import React, { useEffect, useMemo, useState } from "react";
import useAuthContext from "@/app/contexts/auth/useAuthContext";

export default function CuentaSettingsPage() {
  const { user } = useAuthContext();

  const initial = {
    metodo: "Transferencia bancaria",
    titular: user?.name ?? "",
    documento: "",
    emailContacto: user?.email ?? "",

    banco: "",
    tipoCuenta: "Caja de ahorro",
    cbu: "",
    aliasCbu: "",

    aliasMp: "",
    cvuMp: "",
    emailMp: "",

    tarjetaNumero: "",
    tarjetaVencimiento: "",
    tarjetaCvv: "",
  } as CuentaForm;

  const [form, setForm] = useState<CuentaForm>(initial);

  // Saved payment methods
  const [items, setItems] = useState<CuentaItem[]>(() => {
    try {
      if (typeof window === 'undefined') return [];
      const raw = localStorage.getItem('cuentaItems');
      return raw ? JSON.parse(raw) as CuentaItem[] : [];
    } catch {
      return [];
    }
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  function setField<K extends keyof CuentaForm>(k: K, v: CuentaForm[K]) {
    setForm((s) => ({ ...s, [k]: v }));
  }

  const errors = useMemo(() => validate(form), [form]);
  const isValid = useMemo(() => Object.values(errors).every((e) => !e), [errors]);

  const persistItems = (next: CuentaItem[]) => {
    setItems(next);
    try {
      localStorage.setItem('cuentaItems', JSON.stringify(next));
    } catch {}
  };

  const guardar = () => {
    if (!isValid) return;

    const item: CuentaItem = {
      id: editingId ?? cryptoRandomId(),
      metodo: form.metodo,
      titular: form.titular,
      documento: form.documento,
      emailContacto: form.emailContacto,
      banco: form.banco,
      tipoCuenta: form.tipoCuenta,
      cbu: form.cbu,
      aliasCbu: form.aliasCbu,
      aliasMp: form.aliasMp,
      cvuMp: form.cvuMp,
      emailMp: form.emailMp,
      tarjetaNumero: form.tarjetaNumero,
      tarjetaVencimiento: form.tarjetaVencimiento,
      tarjetaCvv: form.tarjetaCvv,
    };

    const next = upsertItem(items, item);
    persistItems(next);
    setEditingId(null);
    alert("Método guardado");
  };

  const editItem = (id: string) => {
    const it = items.find((x) => x.id === id);
    if (!it) return;
    setForm({
      metodo: it.metodo,
      titular: it.titular ?? "",
      documento: it.documento ?? "",
      emailContacto: it.emailContacto ?? "",
      banco: it.banco ?? "",
      tipoCuenta: it.tipoCuenta ?? "Caja de ahorro",
      cbu: it.cbu ?? "",
      aliasCbu: it.aliasCbu ?? "",
      aliasMp: it.aliasMp ?? "",
      cvuMp: it.cvuMp ?? "",
      emailMp: it.emailMp ?? "",
      tarjetaNumero: it.tarjetaNumero ?? "",
      tarjetaVencimiento: it.tarjetaVencimiento ?? "",
      tarjetaCvv: it.tarjetaCvv ?? "",
    });
    setEditingId(id);
  };

  const deleteItem = (id: string) => {
    if (!confirm("Eliminar método de pago?")) return;
    const next = removeItem(items, id);
    persistItems(next);
    if (editingId === id) {
      setEditingId(null);
      setForm(initial);
    }
  };

  const clearForm = () => {
    setEditingId(null);
    setForm(initial);
  };

  useEffect(() => {
    const empty: CuentaForm = {
      metodo: "Transferencia bancaria",
      titular: "",
      documento: "",
      emailContacto: "",
      banco: "",
      tipoCuenta: "Caja de ahorro",
      cbu: "",
      aliasCbu: "",
      aliasMp: "",
      cvuMp: "",
      emailMp: "",
      tarjetaNumero: "",
      tarjetaVencimiento: "",
      tarjetaCvv: "",
    };
    const e1 = validate(empty);
    console.assert(Object.values(e1).some(Boolean), "Debe haber errores si el form está vacío");

    console.assert(isCBU("2850590940090418135201"), "CBU válido de ejemplo debe pasar");
    console.assert(!isCBU("123"), "CBU corto no debe pasar");

    const mpEmpty: CuentaForm = { ...empty, metodo: "Mercado Pago" };
    const e2 = validate(mpEmpty);
    console.assert(!!e2.aliasMp && !!e2.cvuMp && !!e2.emailMp, "MP vacío debe marcar alias/cvu/email como requeridos o inválidos");

    const cleaned = onlyDigits("a12b34c56d78e90f12g34h56", 22);
    console.assert(/^\d+$/.test(cleaned) && cleaned.length <= 22, "onlyDigits debe devolver sólo números y respetar longitud");

    console.assert(!isEmail("abc@def"), "Email sin TLD debe ser inválido");

    const mpOK: CuentaForm = {
      metodo: "Mercado Pago",
      titular: "Persona Test",
      documento: "20-11111111-3",
      emailContacto: "contacto@test.com",
      banco: "",
      tipoCuenta: "Caja de ahorro",
      cbu: "",
      aliasCbu: "",
      aliasMp: "alias.mp",
      cvuMp: "0000003100000000001234",
      emailMp: "mp@test.com",
      tarjetaNumero: "",
      tarjetaVencimiento: "",
      tarjetaCvv: "",
    };
    const e3 = validate(mpOK);
    console.assert(Object.values(e3).every((x) => !x), "Mercado Pago válido no debe tener errores");

    const cardEmpty: CuentaForm = { ...empty, metodo: "Tarjeta de crédito" };
    const e4 = validate(cardEmpty);
    console.assert(!!e4.tarjetaNumero && !!e4.tarjetaVencimiento && !!e4.tarjetaCvv, "Tarjeta vacía debe marcar número/vencimiento/CVV");

    const nextYear = new Date().getFullYear() + 1;
    const mm = String(new Date().getMonth() + 1).padStart(2, "0");
    const yy = String(nextYear).slice(-2);
    const cardOK: CuentaForm = {
      ...empty,
      metodo: "Tarjeta de crédito",
      titular: "Persona Test",
      documento: "20-11111111-3",
      emailContacto: "contacto@test.com",
      tarjetaNumero: "4111111111111111",
      tarjetaVencimiento: `${mm}/${yy}`,
      tarjetaCvv: "123",
    };
    const e5 = validate(cardOK);
    console.assert(Object.values(e5).every((x) => !x), "Tarjeta válida no debe tener errores");

    const pastYY = String(new Date().getFullYear() - 1).slice(-2);
    const e6 = validate({ ...empty, metodo: "Tarjeta de crédito", tarjetaNumero: "4111111111111111", tarjetaVencimiento: `01/${pastYY}`, tarjetaCvv: "123" });
    console.assert(!!e6.tarjetaVencimiento, "Vencimiento pasado debe ser inválido");

    const e7 = validate({ ...empty, metodo: "Tarjeta de crédito", tarjetaNumero: "4111111111111111", tarjetaVencimiento: `${mm}/${yy}`, tarjetaCvv: "12" });
    console.assert(!!e7.tarjetaCvv, "CVV de 2 dígitos debe ser inválido");

    const e8 = validate({ ...empty, metodo: "Tarjeta de crédito", tarjetaNumero: "4111111111111112", tarjetaVencimiento: `${mm}/${yy}`, tarjetaCvv: "123" });
    console.assert(!!e8.tarjetaNumero, "Tarjeta con Luhn inválido debe fallar");
  }, []);

  const metodoTransf = form.metodo === "Transferencia bancaria";
  const metodoMP = form.metodo === "Mercado Pago";
  const metodoCard = form.metodo === "Tarjeta de crédito";

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-emerald-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <main className="flex-1">
          <section className="bg-white/80 backdrop-blur-xl border border-emerald-100 rounded-2xl p-4 md:p-6 shadow-sm">
            <h2 className="text-base font-semibold text-gray-900 mb-4">Datos bancarios</h2>

            {/* Saved methods list */}
            {items.length > 0 && (
              <div className="mb-4">
                <h3 className="text-sm font-medium text-slate-700 mb-2">Métodos guardados</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  {items.map((it) => (
                    <div key={it.id} className="rounded-2xl border border-emerald-50 bg-white p-3 flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium text-slate-800">{it.metodo}</div>
                        <div className="text-xs text-slate-500">{maskIdentificador(it)}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => editItem(it.id)} className="text-sm text-emerald-700 hover:underline">Editar</button>
                        <button onClick={() => deleteItem(it.id)} className="text-sm text-rose-600 hover:underline">Eliminar</button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mb-4">
                  <button onClick={clearForm} className="rounded-lg border px-3 py-1 text-sm">Nuevo método</button>
                </div>
              </div>
            )}

            <div className="mb-4">
              <span className="text-sm text-gray-700">
                Método de cobro <span className="text-rose-600">*</span>
              </span>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <MethodCard
                  selected={form.metodo === "Transferencia bancaria"}
                  title="Transferencia bancaria"
                  subtitle="CBU/alias de banco"
                  onSelect={() => setField("metodo", "Transferencia bancaria")}
                />
                <MethodCard
                  selected={form.metodo === "Mercado Pago"}
                  title="Mercado Pago"
                  subtitle="Alias y CVU"
                  onSelect={() => setField("metodo", "Mercado Pago")}
                />
                <MethodCard
                  selected={form.metodo === "Tarjeta de crédito"}
                  title="Tarjeta de crédito"
                  subtitle="Número · Vencimiento · CVV"
                  onSelect={() => setField("metodo", "Tarjeta de crédito")}
                />
              </div>
              {errors.metodo ? <p className="text-xs text-rose-600 mt-1">{errors.metodo}</p> : null}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Titular de la cuenta" required error={errors.titular}>
                <input type="text" className={cnInput(!!errors.titular)} value={form.titular} onChange={(e) => setField("titular", e.target.value)} />
              </Field>

              <Field label="CUIL/CUIT o DNI" required error={errors.documento}>
                <input type="text" className={cnInput(!!errors.documento)} value={form.documento} onChange={(e) => setField("documento", e.target.value)} placeholder="Ej: 20-12345678-3" />
              </Field>

              <Field label="Email de contacto" required helper="Se utilizará para notificaciones de cobro" error={errors.emailContacto}>
                <input type="email" className={cnInput(!!errors.emailContacto)} value={form.emailContacto} onChange={(e) => setField("emailContacto", e.target.value)} />
              </Field>

              {metodoTransf && (
                <>
                  <Field label="Banco" required error={errors.banco}>
                    <input type="text" className={cnInput(!!errors.banco)} value={form.banco} onChange={(e) => setField("banco", e.target.value)} placeholder="Ej: Banco Nación" />
                  </Field>

                  <Field label="Tipo de cuenta" required error={errors.tipoCuenta}>
                    <select className={cnInput(!!errors.tipoCuenta)} value={form.tipoCuenta} onChange={(e) => setField("tipoCuenta", e.target.value as any)}>
                      {TIPOS_CUENTA.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <Field label="CBU (22 dígitos)" required error={errors.cbu}>
                    <input inputMode="numeric" className={cnInput(!!errors.cbu)} value={form.cbu} onChange={(e) => setField("cbu", onlyDigits(e.target.value, 22))} placeholder="Ej: 2850590940090418135201" />
                  </Field>

                  <Field label="Alias CBU" required error={errors.aliasCbu}>
                    <input type="text" className={cnInput(!!errors.aliasCbu)} value={form.aliasCbu} onChange={(e) => setField("aliasCbu", e.target.value)} placeholder="Ej: mi.alias.cbu" />
                  </Field>
                </>
              )}

              {metodoMP && (
                <>
                  <Field label="Alias Mercado Pago" required error={errors.aliasMp}>
                    <input type="text" className={cnInput(!!errors.aliasMp)} value={form.aliasMp} onChange={(e) => setField("aliasMp", e.target.value)} placeholder="Ej: dani.perez.mp" />
                  </Field>

                  <Field label="CVU (22 dígitos)" required error={errors.cvuMp}>
                    <input inputMode="numeric" className={cnInput(!!errors.cvuMp)} value={form.cvuMp} onChange={(e) => setField("cvuMp", onlyDigits(e.target.value, 22))} placeholder="Ej: 0000003100000000001234" />
                  </Field>

                  <Field label="Email de Mercado Pago" required error={errors.emailMp}>
                    <input type="email" className={cnInput(!!errors.emailMp)} value={form.emailMp} onChange={(e) => setField("emailMp", e.target.value)} />
                  </Field>
                </>
              )}

              {metodoCard && (
                <>
                  <Field label="Número de tarjeta" required error={errors.tarjetaNumero}>
                    <input inputMode="numeric" className={cnInput(!!errors.tarjetaNumero)} value={form.tarjetaNumero} onChange={(e) => setField("tarjetaNumero", e.target.value.replace(/\D/g, ""))} placeholder="Ej: 4111111111111111" />
                  </Field>

                  <Field label="Vencimiento (MM/AA)" required error={errors.tarjetaVencimiento}>
                    <input inputMode="numeric" className={cnInput(!!errors.tarjetaVencimiento)} value={form.tarjetaVencimiento} onChange={(e) => setField("tarjetaVencimiento", formatExpiry(e.target.value))} placeholder="Ej: 07/28" />
                  </Field>

                  <Field label="CVV" required error={errors.tarjetaCvv}>
                    <input inputMode="numeric" className={cnInput(!!errors.tarjetaCvv)} value={form.tarjetaCvv} onChange={(e) => setField("tarjetaCvv", e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="Ej: 123" />
                  </Field>
                </>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button onClick={guardar} disabled={!isValid} className={`rounded-xl px-4 py-2 text-white ${isValid ? "bg-emerald-600 hover:bg-emerald-700" : "bg-emerald-300 cursor-not-allowed"}`}>
                Guardar
              </button>
            </div>
          </section>

          <footer className="text-xs text-gray-400 mt-6">© {new Date().getFullYear()} Manito · CABA/AMBA</footer>
        </main>
      </div>
    </div>
  );
}

// --- Tipos & helpers ---

type CuentaItem = {
  id: string;
  metodo: Metodo;
  titular?: string;
  documento?: string;
  emailContacto?: string;
  banco?: string;
  tipoCuenta?: TipoCuenta;
  cbu?: string;
  aliasCbu?: string;
  aliasMp?: string;
  cvuMp?: string;
  emailMp?: string;
  tarjetaNumero?: string;
  tarjetaVencimiento?: string;
  tarjetaCvv?: string;
};

function cryptoRandomId() {
  // Fallback simple si crypto.randomUUID no está
  // @ts-ignore
  if (typeof crypto !== "undefined" && (crypto as any).randomUUID) return (crypto as any).randomUUID();
  return "id-" + Math.random().toString(36).slice(2, 10);
}

function upsertItem(arr: CuentaItem[], item: CuentaItem): CuentaItem[] {
  const i = arr.findIndex((x) => x.id === item.id);
  if (i === -1) return [...arr, item];
  const copy = arr.slice();
  copy[i] = item;
  return copy;
}

function removeItem(arr: CuentaItem[], id: string): CuentaItem[] {
  return arr.filter((x) => x.id !== id);
}

function last4(v: string) {
  const d = v.replace(/\D/g, "");
  return d.slice(-4);
}

function maskIdentificador(it: CuentaItem): string {
  if (it.metodo === "Transferencia bancaria") {
    return it.aliasCbu || (it.cbu ? `CBU · •••• ${last4(it.cbu)}` : "—");
  }
  if (it.metodo === "Mercado Pago") {
    return it.aliasMp || (it.cvuMp ? `CVU · •••• ${last4(it.cvuMp)}` : "—");
  }
  if (it.metodo === "Tarjeta de crédito") {
    return it.tarjetaNumero ? `•••• ${last4(it.tarjetaNumero)}` : "—";
  }
  return "—";
}


// --- Tipos & helpers ---
const METODOS = ["Transferencia bancaria", "Mercado Pago", "Tarjeta de crédito"] as const;
const TIPOS_CUENTA = ["Caja de ahorro", "Cuenta corriente"] as const;

export type Metodo = (typeof METODOS)[number];
export type TipoCuenta = (typeof TIPOS_CUENTA)[number];

export type CuentaForm = {
  metodo: Metodo;
  titular: string;
  documento: string;
  emailContacto: string;

  banco: string;
  tipoCuenta: TipoCuenta;
  cbu: string;
  aliasCbu: string;

  aliasMp: string;
  cvuMp: string;
  emailMp: string;

  tarjetaNumero: string;
  tarjetaVencimiento: string; // MM/AA
  tarjetaCvv: string; // 3-4 dígitos
};

function validate(f: CuentaForm) {
  const out: Record<keyof CuentaForm | "metodo" | "tipoCuenta", string> = {
    metodo: !f.metodo ? "Requerido" : "",
    titular: !f.titular ? "Requerido" : "",
    documento: !f.documento ? "Requerido" : "",
    emailContacto: !isEmail(f.emailContacto) ? "Email inválido" : "",

    banco: "",
    tipoCuenta: "",
    cbu: "",
    aliasCbu: "",

    aliasMp: "",
    cvuMp: "",
    emailMp: "",

    tarjetaNumero: "",
    tarjetaVencimiento: "",
    tarjetaCvv: "",
  };

  if (f.metodo === "Transferencia bancaria") {
    out.banco = !f.banco ? "Requerido" : "";
    out.tipoCuenta = !f.tipoCuenta ? "Requerido" : "";
    out.cbu = !isCBU(f.cbu) ? "CBU debe tener 22 dígitos" : "";
    out.aliasCbu = !f.aliasCbu ? "Requerido" : "";
  } else if (f.metodo === "Mercado Pago") {
    out.aliasMp = !f.aliasMp ? "Requerido" : "";
    out.cvuMp = !isCBU(f.cvuMp) ? "CVU debe tener 22 dígitos" : "";
    out.emailMp = !isEmail(f.emailMp) ? "Email inválido" : "";
  } else if (f.metodo === "Tarjeta de crédito") {
    out.tarjetaNumero = !isCardNumber(f.tarjetaNumero) ? "Número inválido" : "";
    out.tarjetaVencimiento = !isExpiryValid(f.tarjetaVencimiento) ? "Vencimiento inválido (MM/AA)" : "";
    out.tarjetaCvv = !isCVV(f.tarjetaCvv) ? "CVV inválido" : "";
  }

  return out as any;
}

function isEmail(v: string) {
  return /\S+@\S+\./.test(v) && /\S+@\S+\.\S+/.test(v);
}

function isCBU(v: string) {
  return /^\d{22}$/.test(v);
}

function onlyDigits(v: string, max: number) {
  return v.replace(/\D/g, "").slice(0, max);
}

function cnInput(hasError: boolean) {
  return `w-full rounded-xl border px-3 py-2 bg-white ${hasError ? "border-rose-400 focus:outline-none" : "border-gray-300 focus:outline-none"}`;
}

function Field({
  label,
  required,
  error,
  helper,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string | false;
  helper?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm text-gray-700">
        {label} {required && <span className="text-rose-600">*</span>}
      </span>
      <div className="mt-1">{children}</div>
      {helper && <p className="text-xs text-gray-500 mt-1">{helper}</p>}
      {error ? <p className="text-xs text-rose-600 mt-1">{error}</p> : null}
    </label>
  );
}

function MethodCard({
  selected,
  title,
  subtitle,
  onSelect,
}: {
  selected: boolean;
  title: string;
  subtitle: string;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`relative text-left p-4 rounded-2xl border w-full transition ${selected ? "border-emerald-600 ring-2 ring-emerald-200 bg-emerald-50" : "border-gray-200 hover:border-emerald-300 hover:bg-gray-50"}`}
      aria-pressed={selected}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="font-medium text-gray-900">{title}</div>
          <div className="text-sm text-gray-600">{subtitle}</div>
        </div>
        <span className={`mt-1 inline-flex h-5 w-5 items-center justify-center rounded-full border ${selected ? "bg-emerald-600 border-emerald-600 text-white" : "border-gray-300 text-transparent"}`}>
          ��
        </span>
      </div>
    </button>
  );
}

// --- Helpers tarjeta ---
function luhnCheck(num: string) {
  const arr = num.replace(/\D/g, "").split("").reverse().map(Number);
  let sum = 0;
  for (let i = 0; i < arr.length; i++) {
    let n = arr[i];
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

function isCardNumber(v: string) {
  const digits = v.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;
  return luhnCheck(digits);
}

function formatExpiry(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 4);
  if (d.length <= 2) return d;
  return `${d.slice(0, 2)}/${d.slice(2)}`;
}

function isExpiryValid(v: string) {
  if (!/^\d{2}\/\d{2}$/.test(v)) return false;
  const [mmStr, yyStr] = v.split("/");
  const mm = Number(mmStr);
  if (mm < 1 || mm > 12) return false;
  const now = new Date();
  const yy = Number(yyStr);
  const year = 2000 + yy;
  const exp = new Date(year, mm, 0, 23, 59, 59);
  return exp >= new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function isCVV(v: string) {
  return /^\d{3,4}$/.test(v);
}
