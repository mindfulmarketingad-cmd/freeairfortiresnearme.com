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

const CP1252_TO_BYTE = new Map([
  [0x20ac, 0x80], [0x201a, 0x82], [0x0192, 0x83], [0x201e, 0x84], [0x2026, 0x85],
  [0x2020, 0x86], [0x2021, 0x87], [0x02c6, 0x88], [0x2030, 0x89], [0x0160, 0x8a],
  [0x2039, 0x8b], [0x0152, 0x8c], [0x017d, 0x8e], [0x2018, 0x91], [0x2019, 0x92],
  [0x201c, 0x93], [0x201d, 0x94], [0x2022, 0x95], [0x2013, 0x96], [0x2014, 0x97],
  [0x02dc, 0x98], [0x2122, 0x99], [0x0161, 0x9a], [0x203a, 0x9b], [0x0153, 0x9c],
  [0x017e, 0x9e], [0x0178, 0x9f],
]);

function windowsByte(codePoint) {
  if (codePoint <= 0xff) return codePoint;
  return CP1252_TO_BYTE.get(codePoint) ?? null;
}

/** Repair UTF-8 that was misread as Windows-1252, such as â€™ or Ã©. Valid punctuation is left alone. */
export function repairText(value) {
  const text = String(value ?? "");
  if (!/[ÃÂâ]/.test(text)) return text;
  const chars = [...text];
  let out = "";
  for (let i = 0; i < chars.length; i += 1) {
    const code = chars[i].codePointAt(0);
    if (code !== 0xc3 && code !== 0xc2 && code !== 0xe2) {
      out += chars[i];
      continue;
    }
    const bytes = [];
    let end = i;
    let decoded = null;
    for (let j = i; j < chars.length && bytes.length < 8; j += 1) {
      const byte = windowsByte(chars[j].codePointAt(0));
      if (byte == null) break;
      bytes.push(byte);
      if (bytes.length >= 2) {
        try {
          decoded = new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bytes));
          end = j + 1;
        } catch {
          // The sequence is still incomplete.
        }
      }
    }
    if (decoded != null && end > i + 1) {
      out += decoded;
      i = end - 1;
    } else {
      out += chars[i];
    }
  }
  return out;
}

const PROMO_TAIL = /^(?:24\s*\/\s*7\b.*|.*\bemergency service\b.*|.*\bwe come to you\b.*|.*\binspection\b.*|.*\bemission\b.*|sales,\s*service,\s*rental,\s*repairs|.*\bjunk car\b.*|premier mobile tire shop|affordable used and new tires|car service center\b.*)$/i;
const PAREN_ASIDE = /^\((?:next to [^)]+|speak [^)]+|mobile repair only|auto repair(?:\s*&\s*maintenance)?|auto service|honda\s*\/\s*acura\s*\/\s*toyota)\)$/i;

export function displayName(name) {
  let text = repairText(name).split("|")[0];
  text = text.replace(/\p{Extended_Pictographic}/gu, "").replace(/\p{Regional_Indicator}/gu, "").replace(/[\uFE0F\u200D]/g, "");
  text = text.replace(/\s+/g, " ").trim();
  let previous = "";
  while (text && text !== previous) {
    previous = text;
    text = text.replace(/\s*\([^)]*\)\s*$/, (match) => (PAREN_ASIDE.test(match.trim()) ? "" : match)).trim();
    const pieces = text.split(/\s+[-–—]\s+|\s+;\s+/);
    if (pieces.length > 1 && PROMO_TAIL.test(pieces.at(-1).trim())) {
      text = pieces.slice(0, -1).join(" - ").trim();
    }
    text = text.replace(/\s+24\s*hour\s+emergency\b.*$/i, "").replace(/[!]+$/g, "").replace(/\s+/g, " ").trim();
  }
  return text;
}

export function displayAddress(address) {
  return repairText(address).replace(/\s+/g, " ").trim();
}

export function sentenceJoin(parts) {
  const bits = parts.map((part) => String(part || "").replace(/\s+/g, " ").trim()).filter(Boolean);
  let out = "";
  for (const bit of bits) {
    if (!out) out = bit;
    else out += /[.!?]$/.test(out) ? ` ${bit}` : `. ${bit}`;
  }
  if (out && !/[.!?]$/.test(out)) out += ".";
  return out.replace(/\.{2,}/g, ".");
}

export function plural(count, singular, pluralWord) {
  const n = Number(count) || 0;
  return `${n.toLocaleString("en-US")} ${n === 1 ? singular : pluralWord}`;
}

export function countLabel(count, noun) {
  return `${count.toLocaleString("en-US")} ${noun}${count === 1 ? "" : "s"}`;
}
