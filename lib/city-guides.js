import { displayAddress, displayName, sentenceJoin } from "./format";
import { isOpen24h } from "./directory";

/**
 * Hand-written local guidance for city pages that are close to page one in search.
 * Counts and store lists are computed from the listings at build time, so the text
 * stays true when the data changes. Only facts the directory or a cited guide
 * supports belong here.
 */

function addressList(list) {
  return list.map((loc) => displayAddress(loc.address)).filter(Boolean);
}

function joinList(items) {
  if (items.length <= 1) return items.join("");
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items.at(-1)}`;
}

const cityGuides = [
  {
    state: "texas",
    city: "el-paso",
    updated: "2026-12-12",
    title: (city) => `Free Air for Tires in El Paso, TX: ${city.locations.length} Places to Fill Up (2026)`,
    description: (city) => {
      const dt = city.locations.filter((loc) => loc.chain === "discount-tire").length;
      return sentenceJoin([
        `Where to get air for your tires in El Paso: ${city.locations.length} places, including ${dt} Discount Tire stores that check and fill pressure for free`,
        "24-hour stops on Horizon Blvd and what to expect at the pump",
      ]);
    },
    build(city) {
      const discount = city.locations.filter((loc) => loc.chain === "discount-tire");
      const firestone = city.locations.filter((loc) => loc.chain === "firestone");
      const late = city.locations.filter((loc) => isOpen24h(loc) && !/mobile/i.test(loc.name));
      const lateNames = [...new Set(late.map((loc) => displayName(loc.name)))];
      const tireShops = city.locations.filter((loc) => loc.airStatus === "tire").length;

      const sections = [
        {
          h: "Where to get free air in El Paso",
          p: [
            discount.length
              ? `The surest free option is Discount Tire. The company publishes free air pressure checks and top-offs at its stores, including for tires bought elsewhere, and this page lists ${discount.length} El Paso stores: ${joinList(addressList(discount))}. Staff do the check during store hours, so plan around opening times rather than a late-night stop.`
              : "",
            `Beyond the chain, ${tireShops} of the ${city.locations.length} places here are tire shops. Most tire shops will check and top off pressure while you wait, but that is a courtesy, not a published policy, so ask before they start.`,
            firestone.length
              ? `The ${firestone.length} Firestone Complete Auto Care locations are listed as tire shops. Firestone does not publish a chain-wide free-air policy that we could find, so treat them like any other shop and ask.`
              : "",
          ].filter(Boolean),
        },
        {
          h: "Air after hours",
          p: [
            lateNames.length
              ? `For a fill-up at night, the places here whose hours read Open 24 hours are ${joinList(lateNames)}. The travel centers sit together on Horizon Blvd. None of them has a published free-air policy in this directory, and truck-stop air can be a paid machine, so expect to ask the cashier.`
              : "None of the El Paso listings here shows 24-hour hours right now. Use the map to widen the search.",
            "Texas has no statewide free-air law like California’s or Connecticut’s, so a station here may charge for air. If the machine wants money, ask inside. Some stores will switch it on for a customer.",
          ],
        },
        {
          h: "Filling up in El Paso",
          p: [
            "Use the pressure on your driver’s door placard, not the number on the tire sidewall. Check when the tires are cold, before the first drive of the day, because a reading taken after a long drive runs high. Pressure falls as the air cools, so a correct afternoon fill can read a few PSI low on a cold morning.",
          ],
        },
      ];

      const faqs = [
        {
          q: "Where can I get free air for my tires in El Paso?",
          a: discount.length
            ? `Discount Tire publishes free pressure checks and top-offs during store hours, and this directory lists ${discount.length} El Paso stores. Many local tire shops will also fill tires while you wait if you ask.`
            : "Tire shops will often fill tires while you wait. Ask before they start.",
        },
        {
          q: "Is there tire air open 24 hours in El Paso?",
          a: lateNames.length
            ? `The listings here with 24-hour hours are ${joinList(lateNames)}. Their air is not confirmed free, and a travel-center machine may take payment.`
            : "None of the El Paso listings here currently shows 24-hour hours.",
        },
        {
          q: "Do Texas gas stations have to give free air?",
          a: "No. The two statewide free-air rules we can cite are in California and Connecticut. In Texas it is up to the station or the chain.",
        },
      ];

      return { sections, faqs };
    },
  },
];

export function getCityGuide(stateSlug, citySlug) {
  return cityGuides.find((guide) => guide.state === stateSlug && guide.city === citySlug) || null;
}

export function cityGuideDates() {
  return cityGuides.map((guide) => ({ path: `/states/${guide.state}/${guide.city}/`, updated: guide.updated }));
}
