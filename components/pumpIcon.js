/** Inline air-pump marker art. Status color is `currentColor` on the wrapper. */

export const PUMP_SVG = `<svg viewBox="0 0 48 58" aria-hidden="true" focusable="false">
  <ellipse cx="21" cy="55" rx="10" ry="2.1" fill="#0b1f3a" opacity="0.22"/>
  <path d="M32.5 32.5c8 .6 11.2-7.2 7-11.2" fill="none" stroke="#142033" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M38.8 20.6h6.2" stroke="#142033" stroke-width="2.7" stroke-linecap="round"/>
  <path d="M44.2 18.2v4.8" stroke="#142033" stroke-width="2.3" stroke-linecap="round"/>
  <rect x="6.5" y="18" width="27" height="32" rx="5.5" fill="currentColor" stroke="#fff" stroke-width="2.2"/>
  <rect x="10" y="19.2" width="20" height="4.2" rx="1.4" fill="#fff" opacity="0.2"/>
  <circle cx="20" cy="17.2" r="9.3" fill="#fff" stroke="currentColor" stroke-width="2.4"/>
  <path d="M20 10.4v1.7M13.6 13.2l1.3 1.2M26.4 13.2l-1.3 1.2" stroke="#0b1f3a" stroke-width="1" stroke-linecap="round" opacity="0.4"/>
  <path d="M20 17.2 25.4 12.6" stroke="#c8102e" stroke-width="1.8" stroke-linecap="round"/>
  <circle cx="20" cy="17.2" r="1.55" fill="#0b1f3a"/>
  <rect x="11.2" y="30" width="17.6" height="9.2" rx="2" fill="#fff"/>
  <path d="M13.6 33.2h12.6M13.6 36.2h8.2" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" opacity="0.55"/>
  <rect x="10.2" y="47.6" width="5.4" height="2.7" rx="0.8" fill="#0b1f3a"/>
  <rect x="24.2" y="47.6" width="5.4" height="2.7" rx="0.8" fill="#0b1f3a"/>
</svg>`;

const GAUGE_SVG = `<svg class="mini-gauge" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
  <circle cx="12" cy="12" r="9" fill="#fff"/>
  <path d="M12 5.4a6.6 6.6 0 0 1 5.8 3.6" fill="none" stroke="#c8102e" stroke-width="1.7" stroke-linecap="round"/>
  <path d="M12 12 16.5 8.3" stroke="#c8102e" stroke-width="1.6" stroke-linecap="round"/>
  <circle cx="12" cy="12" r="1.35" fill="#0b1f3a"/>
</svg>`;

export function safeColor(color) {
  return /^#[0-9a-fA-F]{6}$/.test(color || "") ? color : "#8A93A0";
}

export function pumpMarkerHtml(color) {
  return `<span class="pump-pin" style="color:${safeColor(color)}">${PUMP_SVG}</span>`;
}

export function clusterMarkerHtml(count) {
  const tier = count >= 1000 ? "xl" : count >= 100 ? "lg" : count >= 10 ? "md" : "sm";
  const label = Number(count).toLocaleString("en-US");
  return `<span class="pump-cluster-badge tier-${tier}">${GAUGE_SVG}<span class="gauge-count">${label}</span></span>`;
}

export function clusterPixelSize(count) {
  if (count >= 1000) return 62;
  if (count >= 100) return 54;
  if (count >= 10) return 48;
  return 44;
}

export function PumpMark({ color }) {
  return (
    <span
      className="pump-mark"
      style={{ color: safeColor(color) }}
      dangerouslySetInnerHTML={{ __html: PUMP_SVG }}
    />
  );
}
