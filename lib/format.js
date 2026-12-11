const DAY_ORDER = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DAY_SHORT = {
  Monday: "Mon",
  Tuesday: "Tue",
  Wednesday: "Wed",
  Thursday: "Thu",
  Friday: "Fri",
  Saturday: "Sat",
  Sunday: "Sun",
};

export function hoursSummary(hours) {
  if (!hours || typeof hours !== "object") return "";
  const groups = [];
  for (const day of DAY_ORDER) {
    const ranges = hours[day];
    if (!ranges || !ranges.length) continue;
    const text = ranges.join(", ");
    const prev = groups[groups.length - 1];
    if (prev && prev.text === text && DAY_ORDER.indexOf(day) === DAY_ORDER.indexOf(prev.days.at(-1)) + 1) {
      prev.days.push(day);
    } else {
      groups.push({ days: [day], text });
    }
  }
  if (!groups.length) return "";
  return groups
    .map((group) => {
      const start = DAY_SHORT[group.days[0]];
      const end = DAY_SHORT[group.days.at(-1)];
      const span = group.days.length > 1 ? `${start}–${end}` : start;
      return `${span} ${group.text}`;
    })
    .join(" · ");
}

export function thumbUrl(url) {
  if (!url) return "";
  return url.replace(/=w\d+-h\d+/, "=w480-h300");
}

export function telHref(phone) {
  return `tel:${String(phone).replace(/[^\d+]/g, "")}`;
}

export function directionsUrl(loc) {
  return `https://www.google.com/maps/dir/?api=1&destination=${loc.lat},${loc.lng}`;
}

export function kindLabel(kind) {
  if (kind === "gas") return "Gas station";
  if (kind === "tire") return "Tire shop";
  return "Auto shop";
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function formatChecked(value) {
  const text = String(value || "").trim();
  const match = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return text;
  const month = MONTHS[Number(match[2]) - 1];
  if (!month) return text;
  return `${month} ${Number(match[3])}, ${match[1]}`;
}

export function displayName(name) {
  return String(name || "").split("|")[0].replace(/\s+/g, " ").trim();
}

export function plural(count, singular, pluralWord) {
  const n = Number(count) || 0;
  return `${n.toLocaleString("en-US")} ${n === 1 ? singular : pluralWord}`;
}

export function countLabel(count, noun) {
  return `${count.toLocaleString("en-US")} ${noun}${count === 1 ? "" : "s"}`;
}
