import { displayAddress, displayName, sentenceJoin } from "./format";
import { isOpen24h } from "./directory";
import { nearestFree } from "./catalog";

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
    state: "delaware",
    city: "wilmington",
    updated: "2026-12-13",
    links: [
      { href: "/chains/discount-tire/", label: "Discount Tire and America’s Tire free air policy" },
      { href: "/guides/free-tire-pressure-check/", label: "Where to get a free pressure check" },
      { href: "/guides/gas-stations-with-free-air/", label: "Gas stations with free air" },
      { href: "/guides/correct-tire-pressure/", label: "Correct tire pressure" },
    ],
    title: (city) => `Free Air for Tires in Wilmington, DE: ${city.locations.length} Places to Check (2026)`,
    description: (city) => {
      const shops = city.locations.filter((loc) => loc.airStatus === "tire").length;
      return sentenceJoin([
        `Where to get air for your tires in Wilmington, Delaware: ${city.locations.length} places, ${shops} of them tire shops`,
        "What Delaware law says about free air and the nearest store with a published free-air policy",
      ]);
    },
    build(city) {
      const shops = city.locations.filter((loc) => loc.airStatus === "tire");
      const unconfirmed = city.locations.filter((loc) => loc.airStatus === "unconfirmed");
      const documented = city.locations.filter((loc) => ["confirmed", "chain", "law"].includes(loc.airStatus));
      const late = city.locations.filter(isOpen24h);
      const sunday = shops.filter(
        (loc) => !isOpen24h(loc) && Array.isArray(loc.hours?.Sunday) && loc.hours.Sunday.some((range) => !/closed/i.test(range)),
      );
      const [closest] = nearestFree(city, 1);
      const closestText = closest
        ? `${displayName(closest.loc.name)} at ${displayAddress(closest.loc.address)} in ${closest.loc.city}, ${closest.loc.stateCode}, about ${Math.round(closest.miles)} miles from central Wilmington`
        : "";

      const sections = [
        {
          h: "Where to get air in Wilmington",
          p: [
            documented.length
              ? `${documented.length} of the places here have free air documented by the listing or a chain policy.`
              : `None of the ${city.locations.length} Wilmington places in this directory has free air documented by the listing, a chain policy, or a state law yet.`,
            `${shops.length} of them are tire shops: ${joinList([...new Set(shops.map((loc) => displayName(loc.name)))])}. Most tire shops will check and top off pressure while you wait, but that is a courtesy, not a published policy, so ask before they start.`,
            sunday.length
              ? `On Sundays, only ${joinList(sunday.map((loc) => displayName(loc.name)))} ${sunday.length === 1 ? "lists" : "list"} daytime hours, so plan a weekend top-off around them.`
              : "None of the tire shops here lists Sunday hours, so plan a weekend top-off for Saturday.",
            unconfirmed.length
              ? `The ${unconfirmed.length === 1 ? "gas station listing" : `${unconfirmed.length} gas station listings`} here (${joinList(unconfirmed.map((loc) => `${displayName(loc.name)} at ${displayAddress(loc.address)}`))}) ${unconfirmed.length === 1 ? "has" : "have"} no confirmed free-air status. Expect a coin or card machine until someone tells you otherwise.`
              : "",
          ].filter(Boolean),
        },
        {
          h: "Does Delaware require free air?",
          p: [
            "No. The two statewide free-air rules we can cite are in California and Connecticut. In Delaware it is up to the station or the chain, so a pump here may charge.",
            "If the machine wants money and you are buying fuel, ask the cashier. Some stores will switch the air on for a customer.",
          ],
        },
        {
          h: "Nearest published free air",
          p: [
            closest
              ? `The closest place in this directory with a published free-air policy is ${closestText}. America's Tire is the Discount Tire family's name in parts of the country, and the company publishes free pressure checks and top-offs during store hours. That is a long drive for a top-off, so for everyday use a local tire shop is the practical choice.`
              : "No place in this directory with a published free-air policy is close to Wilmington yet.",
          ],
        },
        {
          h: "Filling up in Wilmington",
          p: [
            late.length
              ? `${joinList([...new Set(late.map((loc) => displayName(loc.name)))])} lists 24-hour hours, but it is a truck service, so call before you rely on it for a car tire.`
              : "",
            "Use the pressure on your driver’s door placard, not the number on the tire sidewall. Check when the tires are cold, before the first drive of the day. Pressure drops as the air cools, so a fill on a mild afternoon can read a few PSI low on a cold morning.",
          ].filter(Boolean),
        },
      ];

      const faqs = [
        {
          q: "Where can I get free air for my tires in Wilmington, DE?",
          a: `This directory has no Wilmington place with documented free air yet. Of the ${city.locations.length} places listed, ${shops.length} are tire shops, and most tire shops will top off pressure while you wait if you ask.`,
        },
        {
          q: "Do gas stations in Delaware have to give free air?",
          a: "No. Delaware has no free-air law. California and Connecticut are the two states with statewide rules we can cite.",
        },
        {
          q: "What is the closest store with a free-air policy to Wilmington?",
          a: closest
            ? `In this directory it is ${closestText}.`
            : "None is listed near Wilmington yet.",
        },
      ];

      return { sections, faqs };
    },
  },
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
