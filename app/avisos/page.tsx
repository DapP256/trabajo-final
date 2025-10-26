"use client";

import React, { useEffect, useMemo, useState } from "react";
import useAuthContext from "@/app/contexts/auth/useAuthContext";

type FormState = {
  rol: string;
  sede: string;
  fecha: string; // dd/mm/yyyy
  desde: string; // HH:MM
  hasta: string; // HH:MM
  tarifa: string; // numeric string
  tarifaDinamica: boolean;
  vacantes: number;
  requisitos: string;
  notas: string;
};

const defaultForm: FormState = {
  rol: "",
  sede: "",
  fecha: "",
  desde: "",
  hasta: "",
  tarifa: "",
  tarifaDinamica: false,
  vacantes: 1,
  requisitos: "",
  notas: "",
};

export default function AvisosPage() {
  const { user } = useAuthContext();
  const [items, setItems] = useState<FormState[]>(() => {
    try {
      if (typeof window === "undefined") return [];
      const raw = localStorage.getItem("avisos");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState<FormState>(defaultForm);

  const errs = useMemo(() => validate(form), [form]);
  const isValid = useMemo(() => Object.values(errs).every((e) => !e), [errs]);

  useEffect(() => {
    try {
      localStorage.setItem("avisos", JSON.stringify(items));
    } catch {}
  }, [items]);

  function onChange<K extends keyof FormState>(k: K, v: FormState[K]) {
    setForm((s) => ({ ...s, [k]: v }));
  }

  function openNew() {
    setEditingIndex(null);
    setForm(defaultForm);
    setModalOpen(true);
  }

  function openEdit(i: number) {
    setEditingIndex(i);
    setForm(items[i]);
    setModalOpen(true);
  }

  function onSubmit() {
    if (!isValid) return;
    if (editingIndex === null) {
      setItems((s) => [form, ...s]);
    } else {
      setItems((s) => {
        const copy = s.slice();
        copy[editingIndex] = form;
        return copy;
      });
    }
    setModalOpen(false);
    setForm(defaultForm);
  }

  function onTarifaDinamica() {
    setForm((s) => ({ ...s, tarifaDinamica: !s.tarifaDinamica }));
  }

  function removeAt(i: number) {
    if (!confirm("Eliminar aviso?")) return;
    setItems((s) => s.filter((_, idx) => idx !== i));
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-emerald-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold">Avisos</h1>
            <p className="text-sm text-slate-500">Gestioná tus publicaciones</p>
          </div>
          <div>
            <button onClick={openNew} className="rounded-xl bg-emerald-600 text-white px-3 py-2">Publicar aviso</button>
          </div>
        </div>

        <div className="space-y-4">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-emerald-100 bg-white p-6 text-slate-600">No hay avisos publicados.</div>
          ) : (
            items.map((it, i) => (
              <div key={i} className="rounded-2xl border border-emerald-100 bg-white p-4 flex items-center justify-between">
                <div>
                  <div className="font-medium">{it.rol} · <span className="text-slate-600">{it.sede}</span></div>
                  <div className="text-xs text-slate-500">{it.fecha} · {it.desde}–{it.hasta} · {it.vacantes} vacante(s)</div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => openEdit(i)} className="rounded-md border px-2 py-1 text-sm text-emerald-700">Editar</button>
                  <button onClick={() => removeAt(i)} className="rounded-md border border-rose-200 px-2 py-1 text-sm text-rose-600">Eliminar</button>
                </div>
              </div>
            ))
          )}
        </div>

        <footer className="mt-6 text-xs text-gray-400">© {new Date().getFullYear()} Manito · CABA/AMBA</footer>
      </div>

      {modalOpen && (
        <EditorModal
          editing={editingIndex !== null}
          form={form}
          errs={errs}
          isValid={isValid}
          onChange={onChange}
          onClose={() => setModalOpen(false)}
          onSubmit={onSubmit}
          onTarifaDinamica={onTarifaDinamica}
        />
      )}
    </div>
  );
}

function cnInput(hasError: boolean) {
  return `w-full rounded-xl border px-3 py-2 bg-white ${hasError ? "border-rose-400 focus:outline-none" : "border-gray-300 focus:outline-none"}`;
}

function onlyDigits(v: string) {
  return v.replace(/\D/g, "");
}

function formatDMY(v: string) {
  const d = onlyDigits(v).slice(0, 8);
  const dd = d.slice(0, 2);
  const mm = d.slice(2, 4);
  const yyyy = d.slice(4, 8);
  if (d.length <= 2) return dd;
  if (d.length <= 4) return `${dd}/${mm}`;
  return `${dd}/${mm}/${yyyy}`;
}

function formatTime(v: string) {
  const d = onlyDigits(v).slice(0, 4);
  if (d.length <= 2) return d;
  return `${d.slice(0, 2)}:${d.slice(2, 4)}`;
}

function isDMY(v: string) {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(v)) return false;
  const [dd, mm, yyyy] = v.split("/").map(Number);
  const dt = new Date(yyyy, mm - 1, dd);
  return dt.getFullYear() === yyyy && dt.getMonth() === mm - 1 && dt.getDate() === dd;
}

function isTime(v: string) {
  if (!/^\d{2}:\d{2}$/.test(v)) return false;
  const [hh, mm] = v.split(":").map(Number);
  return hh >= 0 && hh < 24 && mm >= 0 && mm < 60;
}

function validate(f: FormState) {
  const out: Record<string, string> = {
    rol: f.rol ? "" : "Requerido",
    sede: f.sede ? "" : "Requerido",
    fecha: isDMY(f.fecha) ? "" : "Requerido",
    desde: isTime(f.desde) ? "" : "Requerido",
    hasta: isTime(f.hasta) ? "" : "Requerido",
    tarifa: f.tarifaDinamica ? "" : f.tarifa ? "" : "Requerido",
    tarifaDinamica: "",
    vacantes: f.vacantes && f.vacantes > 0 ? "" : "Requerido",
    requisitos: "",
    notas: "",
  };
  return out;
}

function Field({ label, required, error, helper, children }: { label: string; required?: boolean; error?: string | false; helper?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm text-gray-700">{label} {required && <span className="text-rose-600">*</span>}</span>
      {helper && <div className="text-xs text-gray-500">{helper}</div>}
      <div className="mt-1">{children}</div>
      {error ? <p className="text-xs text-rose-600 mt-1">{error}</p> : null}
    </label>
  );
}

function EditorModal({ editing, form, errs, isValid, onChange, onClose, onSubmit, onTarifaDinamica }: {
  editing: boolean;
  form: FormState;
  errs: Record<string, string>;
  isValid: boolean;
  onChange: <K extends keyof FormState>(k: K, v: FormState[K]) => void;
  onClose: () => void;
  onSubmit: () => void;
  onTarifaDinamica: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/30 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-3xl rounded-2xl bg-white shadow-xl border border-gray-200 p-5">
        <div className="flex items-start justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-900">{editing ? "Editar aviso" : "Agregar aviso"}</h2>
          <button onClick={onClose} className="px-3 py-1.5 rounded-xl border border-gray-300 hover:bg-gray-50">Cerrar</button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Columna izquierda */}
          <div className="space-y-4">
            <Field label="Rol" required error={errs.rol}>
              <select className={cnInput(!!errs.rol)} value={form.rol} onChange={(e) => onChange("rol", e.target.value)}>
                <option value="">Seleccioná…</option>
                <option>Mozo/a</option>
                <option>Cajero/a</option>
                <option>Repositor/a</option>
                <option>Cocinero/a</option>
              </select>
            </Field>

            <Field label="Sede" required error={errs.sede}>
              <select className={cnInput(!!errs.sede)} value={form.sede} onChange={(e) => onChange("sede", e.target.value)}>
                <option value="">Seleccioná…</option>
                <option>Palermo</option>
                <option>Belgrano</option>
                <option>Microcentro</option>
              </select>
            </Field>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Field label="Fecha" required error={errs.fecha}>
                <input type="text" inputMode="numeric" placeholder="dd/mm/aaaa" className={cnInput(!!errs.fecha)} value={form.fecha} onChange={(e) => onChange("fecha", formatDMY(e.target.value))} />
              </Field>
              <Field label="Desde" required error={errs.desde}>
                <input type="text" inputMode="numeric" placeholder="--:--" className={cnInput(!!errs.desde)} value={form.desde} onChange={(e) => onChange("desde", formatTime(e.target.value))} />
              </Field>
              <Field label="Hasta" required error={errs.hasta}>
                <input type="text" inputMode="numeric" placeholder="--:--" className={cnInput(!!errs.hasta)} value={form.hasta} onChange={(e) => onChange("hasta", formatTime(e.target.value))} />
              </Field>
            </div>
          </div>

          {/* Columna derecha */}
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-end">
              <Field label="Tarifa (ARS)" error={errs.tarifa}>
                <input type="text" inputMode="numeric" placeholder="Ej: 18000" disabled={form.tarifaDinamica} className={cnInput(!!errs.tarifa) + (form.tarifaDinamica ? " opacity-60" : "")} value={form.tarifa} onChange={(e) => onChange("tarifa", onlyDigits(e.target.value))} />
              </Field>
              <button type="button" onClick={onTarifaDinamica} className={`h-10 rounded-xl px-3 text-sm ${form.tarifaDinamica ? "bg-emerald-600 text-white hover:bg-emerald-700" : "border border-emerald-300 text-emerald-800 bg-white hover:bg-emerald-50"}`}>
                Tarifa dinámica
              </button>
            </div>

            <Field label="Vacantes (mismo rol/sede)" required error={errs.vacantes}>
              <input type="number" min={1} className={cnInput(!!errs.vacantes)} value={form.vacantes} onChange={(e) => onChange("vacantes", Math.max(1, Number(e.target.value || 0)))} />
              <p className="text-xs text-gray-500 mt-1">Sugerencia: agrupar múltiples vacantes iguales en un solo aviso (sigue contando 1).</p>
            </Field>

            <Field label="Dress code / Requisitos">
              <input type="text" placeholder="Camisa negra, zapatos cerrados…" className={cnInput(false)} value={form.requisitos} onChange={(e) => onChange("requisitos", e.target.value)} />
            </Field>

            <Field label="Notas para el turno">
              <textarea placeholder="Punto de encuentro, contacto, indicaciones…" rows={4} className={cnInput(false)} value={form.notas} onChange={(e) => onChange("notas", e.target.value)} />
            </Field>
          </div>
        </div>

        {/* Acciones */}
        <div className="mt-6 flex items-center justify-end gap-2">
          <button onClick={onSubmit} disabled={!isValid} className={`rounded-xl px-4 py-2 text-white ${isValid ? "bg-emerald-600 hover:bg-emerald-700" : "bg-emerald-300 cursor-not-allowed"}`}>
            {editing ? "Guardar cambios" : "Publicar aviso"}
          </button>
        </div>
      </div>
    </div>
  );
}
