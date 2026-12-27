"use client";

import { useState } from "react";

/** A whole number a visitor can try out. Text that is not a valid number is kept on screen and reported, never rounded or guessed. */
export default function NumberField({ id, label, value, min, max, step, hint, onChange }: { id: string; label: string; value: number; min: number; max: number; step: number; hint: string; onChange: (n: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft !== null && (draft === "" ? Number.isNaN(value) : Number(draft) === value) ? draft : Number.isNaN(value) ? "" : String(value);
  const bad = !(Number.isInteger(value) && value >= min && value <= max);
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        step={step}
        value={shown}
        aria-invalid={bad || undefined}
        aria-describedby={`${id}-hint`}
        onChange={(e) => {
          setDraft(e.target.value);
          onChange(e.target.value === "" ? NaN : Number(e.target.value));
        }}
        className="min-h-11 w-full rounded-lg border-[1.5px] border-[#b9d3bd] bg-white px-3 py-2 tabular-nums aria-[invalid=true]:border-red-600 aria-[invalid=true]:bg-red-50"
      />
      <p id={`${id}-hint`} className={`mt-0.5 text-xs ${bad ? "font-bold text-red-800" : "text-muted"}`}>
        {hint}
      </p>
    </div>
  );
}
