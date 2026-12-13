"use client";

import { useState } from "react";
import { fillFor, pressureAt } from "../lib/pressure";

function toF(value, unit) {
  return unit === "C" ? (value * 9) / 5 + 32 : value;
}

function fmt(value) {
  return Number.isFinite(value) ? value.toFixed(1) : "–";
}

export default function PressureCalculator() {
  const [unit, setUnit] = useState("F");
  const [psi, setPsi] = useState("35");
  const [from, setFrom] = useState("70");
  const [to, setTo] = useState("30");

  const p = parseFloat(psi);
  const t1 = toF(parseFloat(from), unit);
  const t2 = toF(parseFloat(to), unit);
  const valid = Number.isFinite(p) && Number.isFinite(t1) && Number.isFinite(t2) && p > 0 && p < 200 && t1 > -100 && t2 > -100;
  const result = valid ? pressureAt(p, t1, t2) : NaN;
  const change = valid ? result - p : NaN;
  const fill = valid ? fillFor(p, t2, t1) : NaN;
  const sym = unit === "C" ? "°C" : "°F";

  return (
    <form className="calc" onSubmit={(event) => event.preventDefault()} aria-label="Tire pressure temperature calculator">
      <div className="calc-row">
        <label>
          Pressure now (PSI)
          <input type="number" inputMode="decimal" step="0.5" min="1" max="199" value={psi} onChange={(e) => setPsi(e.target.value)} />
        </label>
        <label>
          Temperature now ({sym})
          <input type="number" inputMode="decimal" step="1" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label>
          New temperature ({sym})
          <input type="number" inputMode="decimal" step="1" value={to} onChange={(e) => setTo(e.target.value)} />
        </label>
        <label>
          Units
          <select value={unit} onChange={(e) => setUnit(e.target.value)}>
            <option value="F">Fahrenheit</option>
            <option value="C">Celsius</option>
          </select>
        </label>
      </div>
      <output className="calc-result" aria-live="polite">
        {valid ? (
          <>
            <strong>{fmt(result)} PSI</strong> at {to}
            {sym}, a change of {change >= 0 ? "+" : ""}
            {fmt(change)} PSI with no air added or lost.
            <span className="calc-fill">
              To read {fmt(p)} PSI at {to}
              {sym}, set the tire to about {fmt(fill)} PSI at {from}
              {sym}.
            </span>
          </>
        ) : (
          "Enter a pressure and two temperatures."
        )}
      </output>
    </form>
  );
}
