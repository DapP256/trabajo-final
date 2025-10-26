"use client";

import React, { useEffect, useMemo, useState } from "react";

export default function AgregarDocumentacionPage() {
  // ======= Estado =======
  const [form, setForm] = useState<FormState>({
    dniFrenteNumero: "",
    dniFrenteFile: null,
    dniDorsoFile: null,

    libretaVto: "",
    libretaFile: null,

    alimentosVto: "",
    alimentosFile: null,

    cuilNumero: "",
    cuilFile: null,

    domicilioFile: null,
  });

  const errs = useMemo(() => validate(form), [form]);
  const isValid = useMemo(() => Object.values(errs).every((e) => !e), [errs]);

  // ======= Handlers =======
  function set<K extends keyof FormState>(k: K, v: FormState[K]) {
    setForm((s) => ({ ...s, [k]: v }));
  }

  function onGuardar() {
    if (!isValid) return;
    console.info("[Doc] Guardado", form);
    alert("Documentación enviada correctamente (demo)");
  }

  function onCancelar() {
    // Demo: limpiar
    setForm({
      dniFrenteNumero: "",
      dniFrenteFile: null,
      dniDorsoFile: null,
      libretaVto: "",
      libretaFile: null,
      alimentosVto: "",
      alimentosFile: null,
      cuilNumero: "",
      cuilFile: null,
      domicilioFile: null,
    });
  }

  // ======= Test cases mínimos =======
  useEffect(() => {
    // formatDMY moldea a dd/mm/aaaa
    console.assert(formatDMY("1") === "1", "formatDMY 1");
    console.assert(formatDMY("1234") === "12/34", "formatDMY 1234");
    console.assert(formatDMY("12062025") === "12/06/2025", "formatDMY 12062025");

    // isDMY true/false
    console.assert(isDMY("01/01/2025") === true, "isDMY válido");
    console.assert(isDMY("32/01/2025") === false, "isDMY día inválido");
    console.assert(isDMY("01/13/2025") === false, "isDMY mes inválido");

    // validate: todo vacío debe marcar requeridos visibles
    const empty: FormState = {
      dniFrenteNumero: "",
      dniFrenteFile: null,
      dniDorsoFile: null,
      libretaVto: "",
      libretaFile: null,
      alimentosVto: "",
      alimentosFile: null,
      cuilNumero: "",
      cuilFile: null,
      domicilioFile: null,
    };
    const ve = validate(empty);
    console.assert(ve.dniFrenteNumero && ve.dniFrenteFile && ve.dniDorsoFile && ve.libretaVto && ve.libretaFile && ve.alimentosVto && ve.alimentosFile && ve.cuilNumero && ve.cuilFile !== undefined, "validate vacío");
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-emerald-100 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Encabezado */}
        <div className="flex items-center gap-3 mb-4">
          <button aria-label="Volver" className="h-8 w-8 rounded-full bg-emerald-600 text-white grid place-items-center">‹</button>
          <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">Agregar documentación</h1>
          <span className="text-sm text-gray-500">Hola, Usuario</span>
        </div>

        {/* Card principal */}
        <section className="rounded-2xl border border-emerald-100 bg-white/80 backdrop-blur-xl shadow-sm p-4 md:p-6">
          <div className="text-sm text-gray-600 mb-4">
            Subí o actualizá tus documentos
            <br />
            <span className="text-gray-500">Formatos permitidos: JPG, PNG o PDF. Tamaño máx: 10 MB por archivo.</span>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {/* DNI frente */}
            <Row
              title="DNI (frente)"
              hint="Foto legible"
              required
              right={
                <UploadBox file={form.dniFrenteFile} onFile={(f) => set("dniFrenteFile", f)} required error={errs.dniFrenteFile} />
              }
            >
              <Field label="Número / ID" required error={errs.dniFrenteNumero}>
                <input type="text" className={cnInput(!!errs.dniFrenteNumero)} value={form.dniFrenteNumero} onChange={(e) => set("dniFrenteNumero", e.target.value)} placeholder="Ej: 12345678" />
              </Field>
            </Row>

            {/* DNI dorso */}
            <Row title="DNI (dorso)" hint="Foto legible" required right={<UploadBox file={form.dniDorsoFile} onFile={(f) => set("dniDorsoFile", f)} required error={errs.dniDorsoFile} />} />

            {/* Libreta sanitaria */}
            <Row
              title="Libreta sanitaria"
              hint="Foto o PDF. Requiere fecha de vencimiento."
              required
              right={<UploadBox file={form.libretaFile} onFile={(f) => set("libretaFile", f)} required error={errs.libretaFile} />}
            >
              <Field label="Fecha de vencimiento" required error={errs.libretaVto}>
                <input type="text" inputMode="numeric" placeholder="dd/mm/aaaa" className={cnInput(!!errs.libretaVto)} value={form.libretaVto} onChange={(e) => set("libretaVto", formatDMY(e.target.value))} />
              </Field>
            </Row>

            {/* Cert. Manipulación */}
            <Row
              title="Cert. Manipulación de Alimentos"
              hint="Foto o PDF. Requiere fecha de vencimiento."
              required
              right={<UploadBox file={form.alimentosFile} onFile={(f) => set("alimentosFile", f)} required error={errs.alimentosFile} />}
            >
              <Field label="Fecha de vencimiento" required error={errs.alimentosVto}>
                <input type="text" inputMode="numeric" placeholder="dd/mm/aaaa" className={cnInput(!!errs.alimentosVto)} value={form.alimentosVto} onChange={(e) => set("alimentosVto", formatDMY(e.target.value))} />
              </Field>
            </Row>

            {/* CUIL/CUIT */}
            <Row
              title="CUIL/CUIT (Constancia)"
              hint="PDF o imagen clara"
              required
              right={<UploadBox file={form.cuilFile} onFile={(f) => set("cuilFile", f)} required error={errs.cuilFile} />}
            >
              <Field label="Número / ID" required error={errs.cuilNumero}>
                <input type="text" className={cnInput(!!errs.cuilNumero)} value={form.cuilNumero} onChange={(e) => set("cuilNumero", e.target.value)} placeholder="Ej: 20-12345678-3" />
              </Field>
            </Row>

            {/* Constancia de domicilio */}
            <Row title="Constancia de domicilio" hint="PDF o imagen clara" right={<UploadBox file={form.domicilioFile} onFile={(f) => set("domicilioFile", f)} error={errs.domicilioFile} />} />
          </div>

          {/* Acciones */}
          <div className="mt-6 flex justify-end gap-3">
            <button onClick={onCancelar} className="px-4 py-2 rounded-xl border border-gray-300 hover:bg-gray-50">Cancelar</button>
            <button onClick={onGuardar} disabled={!isValid} className={`px-4 py-2 rounded-xl text-white ${isValid ? "bg-emerald-600 hover:bg-emerald-700" : "bg-emerald-300 cursor-not-allowed"}`}>
              Guardar
            </button>
          </div>
        </section>

        <footer className="text-xs text-gray-400 mt-6">© {new Date().getFullYear()} Manito · CABA/AMBA</footer>
      </div>
    </div>
  );
}

// ===== Types =====
export type FormState = {
  dniFrenteNumero: string;
  dniFrenteFile: File | null;
  dniDorsoFile: File | null;
  libretaVto: string;
  libretaFile: File | null;
  alimentosVto: string;
  alimentosFile: File | null;
  cuilNumero: string;
  cuilFile: File | null;
  domicilioFile: File | null;
};

// ===== Validate =====
function validate(f: FormState) {
  const out = {
    dniFrenteNumero: f.dniFrenteNumero ? "" : "Requerido",
    dniFrenteFile: f.dniFrenteFile ? "" : "Requerido",
    dniDorsoFile: f.dniDorsoFile ? "" : "Requerido",
    libretaVto: isDMY(f.libretaVto) ? "" : "Requerido",
    libretaFile: f.libretaFile ? "" : "Requerido",
    alimentosVto: isDMY(f.alimentosVto) ? "" : "Requerido",
    alimentosFile: f.alimentosFile ? "" : "Requerido",
    cuilNumero: f.cuilNumero ? "" : "Requerido",
    cuilFile: f.cuilFile ? "" : "Requerido",
    domicilioFile: "",
  } as Record<string, string>;
  return out;
}

// ===== UI helpers =====
function cnInput(err: boolean) {
  return `w-full rounded-xl border px-3 py-2 bg-white ${err ? "border-rose-400 focus:outline-none" : "border-gray-300 focus:outline-none"}`;
}

function Field({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm text-gray-700">{label} {required && <span className="text-rose-600">*</span>}</span>
      <div className="mt-1">{children}</div>
      {error ? <p className="text-xs text-rose-600 mt-1">{error}</p> : null}
    </label>
  );
}

function Row({ title, hint, required, right, children }: { title: string; hint?: string; required?: boolean; right?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 md:gap-8 items-start">
      <div>
        <div className="mb-2">
          <div className="text-sm font-medium text-gray-900 flex items-center gap-2">
            {title} {required && <span className="text-rose-600 text-xs">*</span>}
          </div>
          {hint && <div className="text-xs text-gray-500">{hint}</div>}
        </div>
        <div className="space-y-3">{children}</div>
      </div>
      <div>{right}</div>
    </div>
  );
}

function UploadBox({
  file,
  onFile,
  required,
  error,
  accept = ["image/jpeg", "image/png", "application/pdf"],
  maxSizeMB = 10,
}: {
  file: File | null;
  onFile: (f: File | null) => void;
  required?: boolean;
  error?: string;
  accept?: string[];
  maxSizeMB?: number;
}) {
  const [dragOver, setDragOver] = useState(false);
  const [progress, setProgress] = useState(0);
  const [localError, setLocalError] = useState<string>(""
) ;
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  function validateAndSet(f: File | null) {
    if (!f) {
      onFile(null);
      setLocalError("");
      setProgress(0);
      setPreviewUrl(null);
      return;
    }
    if (!accept.includes(f.type)) {
      setLocalError("Tipo inválido (JPG/PNG/PDF)");
      onFile(null);
      setProgress(0);
      setPreviewUrl(null);
      return;
    }
    if (f.size > maxSizeMB * 1024 * 1024) {
      setLocalError(`Excede ${maxSizeMB} MB`);
      onFile(null);
      setProgress(0);
      setPreviewUrl(null);
      return;
    }
    setLocalError("");
    onFile(f);
    // Preview si es imagen
    if (f.type.startsWith("image/")) {
      const url = URL.createObjectURL(f);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
    // Simular progreso local
    setProgress(0);
    const id = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(id);
          return 100;
        }
        return p + 12;
      });
    }, 120);
  }

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    const f = e.dataTransfer.files?.[0] ?? null;
    validateAndSet(f);
  };

  const bg = dragOver ? "bg-emerald-50" : "";
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={onDrop}
      className={`w-[260px] h-[160px] rounded-xl border-2 border-dashed grid place-items-center p-3 ${error || localError ? "border-rose-400" : "border-gray-300"} ${bg}`}
    >
      <div className="text-center">
        <div className="text-xs text-gray-500 mb-2">Arrastrá y soltá el archivo aquí</div>
        <label className="inline-flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-50 cursor-pointer">
          <input
            type="file"
            accept={accept.join(",")}
            className="hidden"
            onChange={(e) => validateAndSet(e.target.files?.[0] ?? null)}
          />
          Agregar archivo
        </label>
        {/* Preview / nombre */}
        {file ? (
          <div className="mt-2 text-xs text-gray-600 truncate max-w-[220px]">
            {previewUrl ? (
              <img src={previewUrl} alt="preview" className="mx-auto mt-1 h-14 w-auto rounded" />
            ) : (
              <span className="inline-flex items-center gap-1">📄 {file.name}</span>
            )}
          </div>
        ) : null}
        {/* Progreso */}
        {file ? (
          <div className="mt-2 w-full max-w-[220px] h-2 bg-gray-200 rounded">
            <div className="h-2 bg-emerald-500 rounded" style={{ width: `${progress}%` }} />
          </div>
        ) : null}
        {(required && error) || localError ? (
          <div className="text-[11px] text-rose-600 mt-1">{localError || "Requerido"}</div>
        ) : null}
      </div>
    </div>
  );
}

// ===== Fechas dd/mm/aaaa =====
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
function isDMY(v: string) {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(v)) return false;
  const [dd, mm, yyyy] = v.split("/").map(Number);
  const dt = new Date(yyyy, mm - 1, dd);
  return dt.getFullYear() === yyyy && dt.getMonth() === mm - 1 && dt.getDate() === dd;
}
