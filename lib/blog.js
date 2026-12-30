import { airPumpPost } from "./blog-air-pump";
import { leakPosts } from "./blog-leaks";
import { pressurePosts } from "./blog-pressure";
import { coldPosts } from "./blog-cold";
import { affiliatePosts } from "./blog-affiliate";

/** Blog posts. Each post opens with a direct answer, then explains it in depth. */

export const posts = [
  ...affiliatePosts,
  airPumpPost,
  {
    slug: "what-does-psi-stand-for",
    title: "What Does PSI Stand For?",
    seoTitle: "What Does PSI Stand For? Tire Pressure Explained",
    description:
      "PSI stands for pounds per square inch, the unit used to measure tire pressure in the United States. Here is what it means, how it is measured, and the right PSI for your tires.",
    kicker: "Tire pressure basics",
    published: "2026-12-11",
    updated: "2026-12-11",
    readMinutes: 9,
    answer:
      "PSI stands for pounds per square inch, a unit of pressure that measures how many pounds of force are pushing on one square inch of area, and it is the number you read on a tire gauge and set at the air pump.",
    intro: [
      "When your car’s door sticker says 35 PSI, it means the air inside each tire should push outward with 35 pounds of force on every square inch of the tire’s inner surface, measured when the tire is cold. That short answer covers what the letters mean. The rest of this article explains where the unit comes from, what a gauge is actually measuring, how PSI converts to the metric units on many placards, and how to use the number to fill your tires correctly.",
    ],
    sections: [
      {
        h: "PSI, letter by letter",
        p: [
          "Each letter stands for one part of the unit:",
        ],
        list: [
          "P is for pounds. Strictly, this is pound-force: the force that gravity puts on a one-pound mass at the Earth’s surface. It is a measure of push, not weight sitting on a scale.",
          "S is for square. The force is spread over an area, and area is measured in squares.",
          "I is for inch. The square in question is one inch on each side, so one square inch.",
        ],
        after: [
          "Put together, pounds per square inch describes force divided by area, which is the definition of pressure. If you could cut a one-inch-by-one-inch window into the inside wall of a tire inflated to 35 PSI, the air would press on that little window with 35 pounds of force. Across the whole inside of the tire, those square inches add up to thousands of pounds of outward push, which is how a few pounds per square inch of air can hold up a car that weighs two tons.",
          "You will see it written as PSI, psi, or lb/in². All three mean the same thing. People say it out loud as the three letters, “P-S-I,” not as a word.",
        ],
      },
      {
        h: "Why pressure is measured per square inch",
        p: [
          "Pressure is always a force spread over an area. Pushing on a thumbtack and pushing on a book with the same force feel very different, because the tack concentrates the force on a tiny point. Measuring force per unit of area lets you compare pressures fairly no matter how big the surface is.",
          "That is why the same unit works for a bicycle tire, a car tire, a water pipe, and a scuba tank. The size of the container does not matter. What matters is how hard the air or liquid is pushing on each square inch of the walls holding it in.",
          "For tires, that push does real work. The air pressure is what keeps the tire’s shape, holds the sidewalls up under load, and sets how much of the tread touches the road. The rubber and steel belts carry the shape, but the air carries the car.",
        ],
      },
      {
        h: "Where PSI comes from",
        p: [
          "PSI belongs to the imperial and United States customary systems of measurement, the same family as feet, miles, and gallons. It grew out of engineering work in Britain and the United States during the steam age, when boiler pressures had to be measured and regulated so engines did not burst.",
          "The United States still uses PSI for everyday pressure readings, from tire gauges to air compressors to household water pressure. Most of the rest of the world uses the metric kilopascal (kPa) or the bar. Because cars are sold across borders, many tire placards and gauges show both PSI and kPa side by side.",
        ],
      },
      {
        h: "Gauge pressure vs. absolute pressure: PSIG and PSIA",
        p: [
          "There is a detail hiding inside every tire reading. The air around us already has pressure. At sea level, the atmosphere presses on everything with about 14.7 PSI. You do not feel it because it pushes equally from every direction, including from inside your body.",
          "A tire gauge ignores that background pressure and shows only how much higher the tire is than the air outside it. This is called gauge pressure, sometimes written PSIG. A flat tire reads 0 on a gauge even though the air left inside it is still at about 14.7 PSI of absolute pressure.",
          "Absolute pressure, written PSIA, counts from a perfect vacuum instead. To convert, add the atmospheric pressure: a tire at 35 PSIG is at roughly 49.7 PSIA at sea level. Engineers and scientists care about the difference. For filling tires you can forget it, because every tire placard, tire sidewall, and air-pump gauge uses gauge pressure.",
        ],
      },
      {
        h: "PSI conversions: kPa, bar, and more",
        p: [
          "If your door placard, owner’s manual, or air machine shows a metric unit, these conversions are the ones you need. The exact factor is 1 PSI = 6.894757 kPa.",
        ],
        table: {
          caption: "Common tire pressures in PSI, kPa, and bar",
          head: ["PSI", "kPa", "bar"],
          rows: [
            ["26", "179", "1.79"],
            ["28", "193", "1.93"],
            ["30", "207", "2.07"],
            ["32", "221", "2.21"],
            ["33", "228", "2.28"],
            ["35", "241", "2.41"],
            ["36", "248", "2.48"],
            ["38", "262", "2.62"],
            ["40", "276", "2.76"],
            ["44", "303", "3.03"],
            ["50", "345", "3.45"],
            ["60", "414", "4.14"],
            ["80", "552", "5.52"],
          ],
        },
        after: [
          "Quick rules of thumb: multiply PSI by 6.9 to get kPa, and divide PSI by 14.5 to get bar. Going the other way, 1 bar is about 14.5 PSI and 100 kPa is about 14.5 PSI. Standard atmospheric pressure is 14.696 PSI, which is 101.325 kPa or 1.013 bar.",
        ],
      },
      {
        h: "What PSI should your tires be?",
        p: [
          "The right PSI for your tires is the cold inflation pressure your vehicle’s manufacturer lists, not a number on the tire itself. You will find it on the tire information placard, usually a sticker on the driver’s door edge or door jamb. Some vehicles put it inside the fuel door or the glove box. The owner’s manual lists it too.",
          "Most passenger cars call for somewhere around 30 to 35 PSI. Many SUVs, minivans, and light trucks are in the 35 to 45 PSI range, and some heavy-duty trucks run higher in the rear when loaded. The front and rear numbers can be different, so read both lines on the placard.",
          "The number molded into the tire’s sidewall is something else. It is the maximum pressure that tire is built to hold, often 44 or 51 PSI on a passenger tire. Filling to the sidewall number usually over-inflates the tire for your car. The National Highway Traffic Safety Administration (NHTSA) tells drivers to use the vehicle placard, not the sidewall.",
        ],
      },
      {
        h: "Cold PSI vs. hot PSI",
        p: [
          "The placard number is a cold pressure. “Cold” means the car has been parked for at least three hours, or driven less than a mile. Driving heats the tires, and warm air expands, so a tire that reads 35 PSI cold can read 38 or 39 PSI after a highway drive. That rise is normal and already planned for.",
          "Outside temperature changes the reading too. A common rule of thumb is that tire pressure changes by about 1 PSI for every 10 degrees Fahrenheit. That is why tire-pressure warning lights often come on during the first cold morning of fall: the air in the tires did not leak out, it contracted.",
          "Two practical rules follow. First, never let air out of hot tires to bring them down to the placard number, because they will be under-inflated once they cool. Second, if you have to fill up after driving to the station, set the pressure a few PSI above the placard and recheck it when the tires are cold.",
        ],
      },
      {
        h: "What happens when PSI is too low or too high",
        p: [
          "Under-inflated tires flex more as they roll. That flexing builds heat, wears the outer edges of the tread faster, makes steering feel soft, and lengthens stopping distances. Severe under-inflation can overheat a tire to the point of failure. It also wastes fuel: the U.S. Department of Energy estimates that gas mileage drops by about 0.2 percent for every 1 PSI drop in the average pressure of all four tires, and that keeping tires properly inflated can improve mileage by up to 3 percent in some cases.",
          "Over-inflated tires have the opposite problem. The tread bulges slightly in the middle, so less rubber touches the road. That means less grip, especially in rain, faster wear down the center of the tread, and a harsher ride. A tire with too much pressure is also more easily damaged by potholes.",
          "The placard number is the balance point the manufacturer tested for load, handling, braking, comfort, and tire life.",
        ],
      },
      {
        h: "How to check your tire PSI",
        list: [
          "Find the cold pressure on the door-jamb placard. Note the front and rear numbers.",
          "Check the tires before driving, or after the car has sat for three hours.",
          "Unscrew the valve cap and press a tire gauge straight onto the valve stem until the hissing stops.",
          "Read the number. Digital and dial gauges are easier to read than pencil gauges, but all three work.",
          "If the reading is low, add air in short bursts and measure again. If it is high, press the small pin in the center of the valve to let air out, then measure again.",
          "Repeat on all four tires, put the caps back on, and check the spare if your car has one.",
        ],
        after: [
          "NHTSA recommends checking tire pressure at least once a month and before long trips. A tire can lose a pound or two each month just through normal seepage, so a monthly check catches slow drops before they become a problem.",
        ],
      },
      {
        h: "PSI and your tire pressure warning light",
        p: [
          "Every new passenger vehicle sold in the United States since the 2008 model year has a tire pressure monitoring system, or TPMS. Federal Motor Vehicle Safety Standard 138 requires the warning to light up when one or more tires drop 25 percent or more below the placard’s cold pressure.",
          "That threshold is a warning, not a target. On a car that calls for 35 PSI, the light may not come on until a tire is near 26 PSI, which is already well under-inflated. Use a gauge rather than waiting for the light.",
        ],
      },
      {
        h: "PSI outside of tires",
        p: [
          "Because PSI is a general unit of pressure, it shows up in many places besides your car. A few familiar examples help put tire numbers in perspective:",
        ],
        list: [
          "Road bicycle tires often run 80 to 120 PSI because their contact patch is tiny and has to carry a rider on a narrow tire.",
          "Home water pressure is usually somewhere between 40 and 80 PSI.",
          "A regulation NBA basketball is inflated to between 7.5 and 8.5 PSI.",
          "A standard aluminum scuba tank is filled to about 3,000 PSI.",
          "The atmosphere at sea level presses on everything with about 14.7 PSI.",
        ],
        after: [
          "Next to those numbers, a car tire’s 30-something PSI sits in the middle: high enough to carry a vehicle, low enough to give a comfortable ride and a wide patch of grip.",
        ],
      },
      {
        h: "The short version",
        p: [
          "PSI stands for pounds per square inch. It measures how hard the air inside your tire pushes outward on each square inch of the tire. Your tire gauge shows gauge pressure, the amount above the surrounding air. The right number for your car is the cold pressure on the door-jamb placard, not the maximum printed on the tire. Check it monthly with a gauge, fill when the tires are cold, and remember that every 10 degrees of temperature moves the reading about 1 PSI.",
        ],
      },
    ],
    faqs: [
      {
        q: "What does PSI stand for?",
        a: "PSI stands for pounds per square inch. It is a unit of pressure that measures how many pounds of force push on one square inch of area. Tire gauges and air pumps in the United States show tire pressure in PSI.",
      },
      {
        q: "What does PSI mean on a tire?",
        a: "On the tire sidewall, the PSI number is the maximum pressure the tire is designed to hold. It is not the pressure you should fill to. Use the cold inflation pressure on your vehicle’s door-jamb placard or in the owner’s manual.",
      },
      {
        q: "Is 40 PSI too high for tires?",
        a: "It depends on the vehicle. For most passenger cars that call for 30 to 35 PSI, 40 PSI cold is over-inflated. Some SUVs and light trucks do call for 40 PSI or more. Always go by the number on your vehicle’s placard.",
      },
      {
        q: "What is the difference between PSI and PSIG?",
        a: "PSIG means pounds per square inch gauge: pressure measured above the surrounding atmosphere. Tire gauges read PSIG, even when they just say PSI. PSIA, or absolute pressure, adds the roughly 14.7 PSI of atmospheric pressure at sea level.",
      },
      {
        q: "How many kPa is 35 PSI?",
        a: "35 PSI is about 241 kPa, or 2.41 bar. To convert PSI to kPa, multiply by 6.895.",
      },
      {
        q: "Should I check tire PSI hot or cold?",
        a: "Cold. The placard pressure is a cold pressure, measured after the car has been parked for at least three hours or driven less than a mile. Hot tires read a few PSI higher.",
      },
      {
        q: "Where can I fill my tires to the right PSI for free?",
        a: "Many tire shops and some gas station chains offer free air, and California and Connecticut require fuel retailers to provide it. Use the free air map on this site to find a place near you.",
      },
    ],
    sources: [
      { label: "NHTSA: Tires and tire pressure", url: "https://www.nhtsa.gov/vehicle-safety/tires" },
      { label: "U.S. Department of Energy: Keeping your car in shape (fueleconomy.gov)", url: "https://www.fueleconomy.gov/feg/maintain.jsp" },
      { label: "NIST Guide to the SI, Appendix B: conversion factors", url: "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors" },
      { label: "49 CFR 571.138: Tire pressure monitoring systems", url: "https://www.ecfr.gov/current/title-49/subtitle-B/chapter-V/part-571/subpart-B/section-571.138" },
    ],
    related: [
      { href: "/guides/correct-tire-pressure/", label: "The correct tire pressure" },
      { href: "/guides/how-to-use-an-air-pump/", label: "How to use a tire air pump" },
      { href: "/guides/why-some-air-pumps-charge/", label: "Why some tire air pumps charge" },
      { href: "/blog/is-30-psi-too-much-for-my-tires/", label: "Is 30 PSI too much for my tires?" },
      { href: "/blog/is-40-psi-too-much-for-my-tires/", label: "Is 40 PSI too much for my tires?" },
      { href: "/blog/is-50-psi-too-much-for-my-tires/", label: "Is 50 PSI too much for my tires?" },
      { href: "/blog/the-psi-in-my-tire-gets-lower-over-time/", label: "The PSI in my tire gets lower over time" },
      { href: "/map/", label: "Free air for tires near me: the map" },
    ],
  },
  ...pressurePosts,
  ...leakPosts,
  ...coldPosts,
];

export function getPost(slug) {
  return posts.find((post) => post.slug === slug) || null;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function formatPostDate(iso) {
  const [year, month, day] = String(iso).split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}
