"use client";

import React, { useEffect, useMemo, useState } from "react";
import useAuthContext from "@/app/contexts/auth/useAuthContext";

type Empresa = {
  fantasia: string;
  razon: string;
  cuit: string;
  email: string;
  telefono: string;
  direccion: string;
  ciudad: string;
  cp: string;
};

const defaultEmpresa: Empresa = {
  fantasia: "Parrilla Don Julio",
  razon: "Parrilla Don Julio S.A.",
  cuit: "30-12345678-9",
  email: "admin@donjulio.com",
  telefono: "11 5555-5555",
  direccion: "Calle Ejemplo 123",
  ciudad: "CABA",
  cp: "C1000",
};

type Props = {
  initial?: Empresa;
  onSave?: (empresa: Empresa) => void;
  onChangePassword?: (current: string, next: string) => void;
};

export default function EmpresaPerfilSettings({ initial = defaultEmpresa, onSave, onChangePassword }: Props) {
  const { user } = useAuthContext();
  const [form, setForm] = useState<Empresa>(initial);
  const [saving, setSaving] = useState(false);

  const required = (s?: string) => !!(s && String(s).trim().length);

  const profileErrors = useMemo(() => {
    const e: Partial<Record<keyof Empresa, string>> = {};
    if (!required(form.fantasia)) e.fantasia = "Requerido";
    if (!required(form.razon)) e.razon = "Requerido";
    if (!/^\d{2}-\d{8}-\d$/.test(form.cuit)) e.cuit = "Formato CUIT inválido";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) e.email = "Email inválido";
    if (!required(form.telefono)) e.telefono = "Requerido";
    if (!required(form.direccion)) e.direccion = "Requerido";
    if (!required(form.ciudad)) e.ciudad = "Requerido";
    if (!required(form.cp)) e.cp = "Requerido";
    return e;
  }, [form]);

  const canSave = useMemo(() => Object.keys(profileErrors).length === 0 && !saving, [profileErrors, saving]);

  const handleSave = async () => {
    if (!canSave) return;
    setSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 400));
      onSave?.(form);
      alert("Datos de empresa guardados");
    } finally {
      setSaving(false);
    }
  };

  // Seguridad
  const [showCurr, setShowCurr] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showNew2, setShowNew2] = useState(false);
  const [curr, setCurr] = useState("");
  const [pwd1, setPwd1] = useState("");
  const [pwd2, setPwd2] = useState("");

  const pwdErrors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!curr) e.curr = "Requerido";
    if (!pwd1) e.pwd1 = "Requerido";
    if (pwd1 && !/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(pwd1)) e.pwd1 = "Mínimo 8 caracteres, 1 letra y 1 número";
    if (!pwd2) e.pwd2 = "Requerido";
    if (pwd1 && pwd2 && pwd1 !== pwd2) e.pwd2 = "Las contraseñas no coinciden";
    return e;
  }, [curr, pwd1, pwd2]);

  const canUpdatePwd = useMemo(() => Object.keys(pwdErrors).length === 0, [pwdErrors]);

  const updatePwd = async () => {
    if (!canUpdatePwd) return;
    await new Promise((r) => setTimeout(r, 300));
    onChangePassword?.(curr, pwd1);
    alert("Contraseña actualizada");
    setCurr("");
    setPwd1("");
    setPwd2("");
  };

  useEffect(() => {
    console.assert(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(defaultEmpresa.email), "email por defecto válido");
    console.assert(/^\d{2}-\d{8}-\d$/.test(defaultEmpresa.cuit), "CUIT por defecto válido");
    const weak = "short1";
    console.assert(!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(weak), "contraseña débil rechazada");
    const strong = "Abcdefg1";
    console.assert(/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(strong), "contraseña fuerte aceptada");
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 via-white to-emerald-100 px-4 py-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <section className="rounded-2xl border border-emerald-100 bg-white/80 p-4 shadow-sm backdrop-blur">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Datos de empresa</h2>
            <button
              onClick={handleSave}
              disabled={!canSave}
              className={`rounded-xl px-4 py-2 text-white ${canSave ? "bg-emerald-600 hover:bg-emerald-700" : "bg-emerald-300 cursor-not-allowed"}`}
            >
              {saving ? "Guardando…" : "Guardar"}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <Field label="Nombre de fantasía" required error={profileErrors.fantasia}>
              <input
                type="text"
                className={cnInput(!!profileErrors.fantasia)}
                value={form.fantasia}
                onChange={(e) => setForm({ ...form, fantasia: e.target.value })}
              />
            </Field>

            <Field label="Razón social" required error={profileErrors.razon}>
              <input
                type="text"
                className={cnInput(!!profileErrors.razon)}
                value={form.razon}
                onChange={(e) => setForm({ ...form, razon: e.target.value })}
              />
            </Field>

            <Field label="CUIT" required hint="Formato: 00-00000000-0" error={profileErrors.cuit}>
              <input
                type="text"
                inputMode="numeric"
                placeholder="00-00000000-0"
                className={cnInput(!!profileErrors.cuit)}
                value={form.cuit}
                onChange={(e) => setForm({ ...form, cuit: e.target.value })}
              />
            </Field>

            <Field label="Correo electrónico" required error={profileErrors.email}>
              <input
                type="email"
                className={cnInput(!!profileErrors.email)}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Field>

            <Field label="Número de contacto" required error={profileErrors.telefono}>
              <input
                type="text"
                className={cnInput(!!profileErrors.telefono)}
                value={form.telefono}
                onChange={(e) => setForm({ ...form, telefono: e.target.value })}
              />
            </Field>

            <Field label="Dirección" required error={profileErrors.direccion}>
              <input
                type="text"
                className={cnInput(!!profileErrors.direccion)}
                value={form.direccion}
                onChange={(e) => setForm({ ...form, direccion: e.target.value })}
              />
            </Field>

            <Field label="Ciudad" required error={profileErrors.ciudad}>
              <input
                type="text"
                className={cnInput(!!profileErrors.ciudad)}
                value={form.ciudad}
                onChange={(e) => setForm({ ...form, ciudad: e.target.value })}
              />
            </Field>

            <Field label="CP" required error={profileErrors.cp}>
              <input
                type="text"
                className={cnInput(!!profileErrors.cp)}
                value={form.cp}
                onChange={(e) => setForm({ ...form, cp: e.target.value })}
              />
            </Field>
          </div>

          <div className="mt-4">
            <button
              type="button"
              className="rounded-xl border border-rose-300 bg-white px-3 py-2 text-rose-700 hover:bg-rose-50"
              onClick={() => confirm("¿Eliminar cuenta? Esta acción no se puede deshacer.") && alert("Cuenta eliminada (mock)")}
            >
              Eliminar cuenta
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-emerald-100 bg-white/80 p-4 shadow-sm backdrop-blur">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Seguridad</h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <Field label="Contraseña actual" required error={pwdErrors.curr}>
              <div className="relative">
                <input
                  type={showCurr ? "text" : "password"}
                  className={cnInput(!!pwdErrors.curr) + " pr-16"}
                  value={curr}
                  onChange={(e) => setCurr(e.target.value)}
                />
                <button type="button" onClick={() => setShowCurr((v) => !v)} className="absolute inset-y-0 right-2 my-auto rounded-lg border px-2 text-xs">
                  {showCurr ? "Ocultar" : "Mostrar"}
                </button>
              </div>
            </Field>

            <Field label="Nueva contraseña" required hint="Mínimo 8 caracteres, 1 letra y 1 número" error={pwdErrors.pwd1}>
              <div className="relative">
                <input
                  type={showNew ? "text" : "password"}
                  className={cnInput(!!pwdErrors.pwd1) + " pr-16"}
                  value={pwd1}
                  onChange={(e) => setPwd1(e.target.value)}
                  placeholder="Mínimo 8 caracteres, 1 letra y 1 número"
                />
                <button type="button" onClick={() => setShowNew((v) => !v)} className="absolute inset-y-0 right-2 my-auto rounded-lg border px-2 text-xs">
                  {showNew ? "Ocultar" : "Mostrar"}
                </button>
              </div>
            </Field>

            <Field label="Confirmar nueva contraseña" required error={pwdErrors.pwd2}>
              <div className="relative">
                <input
                  type={showNew2 ? "text" : "password"}
                  className={cnInput(!!pwdErrors.pwd2) + " pr-16"}
                  value={pwd2}
                  onChange={(e) => setPwd2(e.target.value)}
                  placeholder="Repetí la nueva contraseña"
                />
                <button type="button" onClick={() => setShowNew2((v) => !v)} className="absolute inset-y-0 right-2 my-auto rounded-lg border px-2 text-xs">
                  {showNew2 ? "Ocultar" : "Mostrar"}
                </button>
              </div>
            </Field>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              onClick={updatePwd}
              disabled={!canUpdatePwd}
              className={`rounded-xl px-4 py-2 text-white ${canUpdatePwd ? "bg-emerald-600 hover:bg-emerald-700" : "bg-emerald-300 cursor-not-allowed"}`}
            >
              Actualizar contraseña
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function Field({ label, required, hint, error, children }: { label: string; required?: boolean; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="flex items-baseline justify-between">
        <span className="text-sm text-gray-700">{label} {required && <span className="text-rose-600">*</span>}</span>
        {hint && <span className="text-[11px] text-gray-400">{hint}</span>}
      </div>
      <div className="mt-1">{children}</div>
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </label>
  );
}

function cnInput(hasError?: boolean) {
  return `w-full rounded-xl border px-3 py-2 bg-white ${hasError ? 'border-rose-400' : 'border-gray-300'}`;
}
