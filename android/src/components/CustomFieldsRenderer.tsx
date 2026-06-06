import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Settings2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

export interface CustomFieldDef {
  id: string;
  applies_to: "flight" | "job" | "drone";
  name: string;
  field_key: string;
  field_type:
    | "text"
    | "longtext"
    | "number"
    | "select"
    | "multiselect"
    | "boolean"
    | "date"
    | "time";
  options: string[] | null;
  unit: string | null;
  placeholder: string | null;
  help_text: string | null;
  required: boolean;
  position: number;
}

interface Props {
  appliesTo: "flight" | "job" | "drone";
  value: Record<string, unknown>;
  onChange: (value: Record<string, unknown>) => void;
}

export default function CustomFieldsRenderer({
  appliesTo,
  value,
  onChange,
}: Props) {
  const [defs, setDefs] = useState<CustomFieldDef[] | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data } = await supabase()
        .from("custom_field_definitions")
        .select("*")
        .eq("applies_to", appliesTo)
        .eq("archived", false)
        .order("position", { ascending: true });
      if (mounted) setDefs((data || []) as CustomFieldDef[]);
    })();
    return () => {
      mounted = false;
    };
  }, [appliesTo]);

  function update(key: string, v: unknown) {
    onChange({ ...value, [key]: v });
  }

  if (defs === null) return <div className="text-sm text-steel-500">Loading custom fields…</div>;

  if (defs.length === 0) {
    return (
      <Link
        to="/settings/fields"
        className="block p-4 rounded-lg bg-ink-800/40 border border-dashed border-ink-700/50 text-sm text-steel-400 hover:border-ember-500/40 hover:text-steel-200 transition"
      >
        <div className="flex items-center gap-2">
          <Settings2 className="w-4 h-4 text-ember-400" />
          <span>Add custom fields tailored to your work →</span>
        </div>
      </Link>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-steel-400">
          Your custom fields
        </h3>
        <Link
          to="/settings/fields"
          className="text-xs text-ember-400 hover:text-ember-300 inline-flex items-center gap-1"
        >
          <Settings2 className="w-3 h-3" />
          Manage
        </Link>
      </div>

      {defs.map((def) => (
        <Field
          key={def.id}
          def={def}
          value={value[def.field_key]}
          onChange={(v) => update(def.field_key, v)}
        />
      ))}
    </div>
  );
}

function Field({
  def,
  value,
  onChange,
}: {
  def: CustomFieldDef;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  const label = (
    <span className="block text-sm font-medium text-steel-300 mb-1.5">
      {def.name}
      {def.required && <span className="text-ember-400 ml-0.5">*</span>}
      {def.unit && (
        <span className="ml-1 text-xs font-mono text-steel-500">({def.unit})</span>
      )}
    </span>
  );

  switch (def.field_type) {
    case "text":
      return (
        <label className="block">
          {label}
          <input
            type="text"
            required={def.required}
            value={(value as string) || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={def.placeholder || ""}
            className="ip-input"
          />
          {def.help_text && <Help text={def.help_text} />}
        </label>
      );

    case "longtext":
      return (
        <label className="block">
          {label}
          <textarea
            rows={3}
            required={def.required}
            value={(value as string) || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={def.placeholder || ""}
            className="ip-input resize-y"
          />
          {def.help_text && <Help text={def.help_text} />}
        </label>
      );

    case "number":
      return (
        <label className="block">
          {label}
          <input
            type="number"
            inputMode="decimal"
            required={def.required}
            value={(value as number | string) ?? ""}
            onChange={(e) =>
              onChange(e.target.value === "" ? null : parseFloat(e.target.value))
            }
            placeholder={def.placeholder || ""}
            className="ip-input"
          />
          {def.help_text && <Help text={def.help_text} />}
        </label>
      );

    case "select":
      return (
        <label className="block">
          {label}
          <select
            required={def.required}
            value={(value as string) || ""}
            onChange={(e) => onChange(e.target.value)}
            className="ip-input appearance-none"
          >
            <option value="">Select…</option>
            {(def.options || []).map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          {def.help_text && <Help text={def.help_text} />}
        </label>
      );

    case "multiselect":
      return (
        <fieldset>
          {label}
          <div className="flex flex-wrap gap-2">
            {(def.options || []).map((opt) => {
              const selected =
                Array.isArray(value) && (value as string[]).includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    const arr = (Array.isArray(value) ? (value as string[]) : []).slice();
                    const idx = arr.indexOf(opt);
                    if (idx >= 0) arr.splice(idx, 1);
                    else arr.push(opt);
                    onChange(arr);
                  }}
                  className={`px-3 py-1.5 rounded-md text-sm border transition ${
                    selected
                      ? "bg-ember-500/15 border-ember-500/50 text-ember-300"
                      : "bg-ink-800 border-ink-700 text-steel-300 hover:border-ember-500/30"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {def.help_text && <Help text={def.help_text} />}
        </fieldset>
      );

    case "boolean":
      return (
        <label className="flex items-start gap-3 p-3 rounded-lg bg-ink-800/40 border border-ink-700/50 cursor-pointer hover:border-ember-500/30 transition">
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => onChange(e.target.checked)}
            className="w-5 h-5 mt-0.5 rounded accent-ember-500"
          />
          <span className="flex-1">
            <span className="block text-sm font-medium text-steel-200">
              {def.name}
              {def.required && <span className="text-ember-400 ml-0.5">*</span>}
            </span>
            {def.help_text && (
              <span className="block text-xs text-steel-500 mt-0.5">
                {def.help_text}
              </span>
            )}
          </span>
        </label>
      );

    case "date":
      return (
        <label className="block">
          {label}
          <input
            type="date"
            required={def.required}
            value={(value as string) || ""}
            onChange={(e) => onChange(e.target.value)}
            className="ip-input"
          />
          {def.help_text && <Help text={def.help_text} />}
        </label>
      );

    case "time":
      return (
        <label className="block">
          {label}
          <input
            type="time"
            required={def.required}
            value={(value as string) || ""}
            onChange={(e) => onChange(e.target.value)}
            className="ip-input"
          />
          {def.help_text && <Help text={def.help_text} />}
        </label>
      );

    default:
      return null;
  }
}

function Help({ text }: { text: string }) {
  return <p className="text-xs text-steel-500 mt-1.5">{text}</p>;
}
