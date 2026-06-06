import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  Loader2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import AppHeader from "@/components/AppHeader";
import type { CustomFieldDef } from "@/components/CustomFieldsRenderer";

const FIELD_TYPES: Array<{
  value: CustomFieldDef["field_type"];
  label: string;
  hint: string;
}> = [
  { value: "text", label: "Short text", hint: "Single-line input" },
  { value: "longtext", label: "Long text", hint: "Paragraph / notes" },
  { value: "number", label: "Number", hint: "Numeric, with optional unit" },
  { value: "select", label: "Dropdown", hint: "Pick one option" },
  { value: "multiselect", label: "Multi-select", hint: "Pick many tags" },
  { value: "boolean", label: "Yes / No", hint: "Single checkbox" },
  { value: "date", label: "Date", hint: "Calendar picker" },
  { value: "time", label: "Time", hint: "Clock picker" },
];

export default function CustomFieldsScreen() {
  const [fields, setFields] = useState<CustomFieldDef[]>([]);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase()
        .from("custom_field_definitions")
        .select("*")
        .eq("applies_to", "flight")
        .order("position", { ascending: true });
      setFields((data || []) as CustomFieldDef[]);
    })();
  }, []);

  function toSlug(s: string): string {
    return (
      s
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "")
        .slice(0, 40) || "field"
    );
  }

  async function addField() {
    setError(null);
    setAdding(true);

    const sb = supabase();
    const {
      data: { user },
    } = await sb.auth.getUser();
    if (!user) {
      setError("Sign in expired.");
      setAdding(false);
      return;
    }

    const position = fields.length;
    const baseName = "New field";
    let key = toSlug(baseName);
    if (fields.some((f) => f.field_key === key)) key = `${key}_${Date.now()}`;

    const { data, error: insertError } = await sb
      .from("custom_field_definitions")
      .insert({
        user_id: user.id,
        applies_to: "flight",
        name: baseName,
        field_key: key,
        field_type: "text",
        position,
      })
      .select()
      .single();

    if (insertError || !data) {
      setError(insertError?.message || "Could not add field.");
    } else {
      setFields((f) => [...f, data as CustomFieldDef]);
    }
    setAdding(false);
  }

  async function updateField(id: string, patch: Partial<CustomFieldDef>) {
    setFields((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
    const updatePayload: Partial<CustomFieldDef> = { ...patch };
    if (patch.name) updatePayload.field_key = toSlug(patch.name);
    await supabase()
      .from("custom_field_definitions")
      .update(updatePayload)
      .eq("id", id);
  }

  async function deleteField(id: string) {
    if (!confirm("Delete this field?")) return;
    setFields((prev) => prev.filter((f) => f.id !== id));
    await supabase().from("custom_field_definitions").delete().eq("id", id);
  }

  async function move(id: string, direction: -1 | 1) {
    const idx = fields.findIndex((f) => f.id === id);
    if (idx < 0) return;
    const newIdx = idx + direction;
    if (newIdx < 0 || newIdx >= fields.length) return;

    const reordered = fields.slice();
    [reordered[idx], reordered[newIdx]] = [reordered[newIdx], reordered[idx]];
    reordered.forEach((f, i) => (f.position = i));
    setFields(reordered);

    await Promise.all(
      reordered.map((f, i) =>
        supabase()
          .from("custom_field_definitions")
          .update({ position: i })
          .eq("id", f.id)
      )
    );
  }

  return (
    <>
      <AppHeader title="Custom fields" back="/profile" />
      <main className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-md mx-auto">
          <p className="text-sm text-steel-400 mb-6 leading-relaxed">
            Add fields that show up on every flight log — perfect for capturing
            data the FAA doesn&apos;t require but your business does.
          </p>

          <div className="space-y-3">
            {fields.length === 0 && (
              <div className="p-6 rounded-xl border border-dashed border-ink-700 text-center text-sm text-steel-400">
                No custom fields yet. Add one below.
              </div>
            )}

            {fields.map((field, idx) => (
              <FieldRow
                key={field.id}
                field={field}
                isFirst={idx === 0}
                isLast={idx === fields.length - 1}
                onUpdate={(patch) => updateField(field.id, patch)}
                onDelete={() => deleteField(field.id)}
                onMoveUp={() => move(field.id, -1)}
                onMoveDown={() => move(field.id, 1)}
              />
            ))}

            <button
              type="button"
              onClick={addField}
              disabled={adding}
              className="w-full py-3 rounded-lg border-2 border-dashed border-ink-700 hover:border-ember-500/50 text-steel-300 hover:text-ember-300 transition inline-flex items-center justify-center gap-2"
            >
              {adding ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              Add field
            </button>

            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">
                {error}
              </div>
            )}

            <p className="text-xs text-steel-500 pt-2 leading-relaxed">
              Changes save automatically. Fields apply to all new flight logs.
            </p>
          </div>
        </div>
      </main>
    </>
  );
}

function FieldRow({
  field,
  isFirst,
  isLast,
  onUpdate,
  onDelete,
  onMoveUp,
  onMoveDown,
}: {
  field: CustomFieldDef;
  isFirst: boolean;
  isLast: boolean;
  onUpdate: (patch: Partial<CustomFieldDef>) => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const needsOptions =
    field.field_type === "select" || field.field_type === "multiselect";

  return (
    <div className="rounded-xl bg-ink-800/40 border border-ink-700/50">
      <div className="flex items-center gap-2 p-3">
        <div className="flex flex-col text-steel-500">
          <button
            type="button"
            onClick={onMoveUp}
            disabled={isFirst}
            className="hover:text-ember-400 disabled:opacity-30"
            aria-label="Move up"
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onMoveDown}
            disabled={isLast}
            className="hover:text-ember-400 disabled:opacity-30"
            aria-label="Move down"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>

        <input
          type="text"
          value={field.name}
          onChange={(e) => onUpdate({ name: e.target.value })}
          className="flex-1 px-3 py-2 rounded-md bg-ink-900 border border-ink-700 text-sm text-steel-100"
          maxLength={60}
        />

        <button
          type="button"
          onClick={() => setExpanded((x) => !x)}
          className="px-2 py-2 rounded-md hover:bg-ink-700 text-steel-400"
        >
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={onDelete}
          className="px-2 py-2 rounded-md hover:bg-red-500/20 text-steel-500 hover:text-red-400 transition"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {expanded && (
        <div className="px-3 pb-3 pt-1 space-y-3 border-t border-ink-700/50">
          <div>
            <label className="block text-xs font-medium text-steel-400 mb-1">Type</label>
            <select
              value={field.field_type}
              onChange={(e) =>
                onUpdate({
                  field_type: e.target.value as CustomFieldDef["field_type"],
                })
              }
              className="w-full px-3 py-2 rounded-md bg-ink-900 border border-ink-700 text-sm text-steel-100 appearance-none"
            >
              {FIELD_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label} — {t.hint}
                </option>
              ))}
            </select>
          </div>

          {needsOptions && (
            <div>
              <label className="block text-xs font-medium text-steel-400 mb-1">
                Options (one per line)
              </label>
              <textarea
                rows={4}
                value={(field.options || []).join("\n")}
                onChange={(e) =>
                  onUpdate({
                    options: e.target.value
                      .split("\n")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full px-3 py-2 rounded-md bg-ink-900 border border-ink-700 text-sm text-steel-100 resize-y"
              />
            </div>
          )}

          {field.field_type === "number" && (
            <div>
              <label className="block text-xs font-medium text-steel-400 mb-1">
                Unit (optional)
              </label>
              <input
                type="text"
                value={field.unit || ""}
                onChange={(e) => onUpdate({ unit: e.target.value })}
                placeholder='e.g. "ft", "mph", "°", "$"'
                maxLength={10}
                className="w-full px-3 py-2 rounded-md bg-ink-900 border border-ink-700 text-sm text-steel-100"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-steel-400 mb-1">
              Help text (optional)
            </label>
            <input
              type="text"
              value={field.help_text || ""}
              onChange={(e) => onUpdate({ help_text: e.target.value })}
              maxLength={200}
              className="w-full px-3 py-2 rounded-md bg-ink-900 border border-ink-700 text-sm text-steel-100"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={field.required}
              onChange={(e) => onUpdate({ required: e.target.checked })}
              className="w-4 h-4 rounded accent-ember-500"
            />
            <span className="text-sm text-steel-300">Required field</span>
          </label>
        </div>
      )}
    </div>
  );
}
