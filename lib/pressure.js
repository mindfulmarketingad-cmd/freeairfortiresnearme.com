/** Tire pressure versus temperature, from the ideal gas law at constant volume. */
export const ATM_PSI = 14.7;
const RANKINE = 459.67;

/** Gauge PSI at a new temperature, given gauge PSI at a starting temperature (°F). */
export function pressureAt(psi, fromF, toF) {
  const absolute = (psi + ATM_PSI) * ((toF + RANKINE) / (fromF + RANKINE));
  return absolute - ATM_PSI;
}

/** Gauge PSI to set at the current temperature so the tire reads `target` at `coldF`. */
export function fillFor(target, coldF, nowF) {
  return pressureAt(target, coldF, nowF);
}

export const TOOL_PATH = "/tools/tire-pressure-temperature-calculator/";
export const TOOL_PUBLISHED = "2026-12-13";
