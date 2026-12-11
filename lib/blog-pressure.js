/** "Is X PSI too much?" posts. Each opens with the direct answer, then explains it in depth. */

const SOURCES = [
  { label: "NHTSA: Tires and tire pressure", url: "https://www.nhtsa.gov/vehicle-safety/tires" },
  { label: "U.S. Department of Energy: Keeping your car in shape (fueleconomy.gov)", url: "https://www.fueleconomy.gov/feg/maintain.jsp" },
  { label: "49 CFR 571.138: Tire pressure monitoring systems", url: "https://www.ecfr.gov/current/title-49/subtitle-B/chapter-V/part-571/subpart-B/section-571.138" },
  { label: "49 CFR 571.110: Tire selection and rims, including the tire placard", url: "https://www.ecfr.gov/current/title-49/subtitle-B/chapter-V/part-571/subpart-B/section-571.110" },
];

const SERIES = [
  { href: "/blog/is-30-psi-too-much-for-my-tires/", label: "Is 30 PSI too much for my tires?" },
  { href: "/blog/is-40-psi-too-much-for-my-tires/", label: "Is 40 PSI too much for my tires?" },
  { href: "/blog/is-50-psi-too-much-for-my-tires/", label: "Is 50 PSI too much for my tires?" },
  { href: "/blog/what-does-psi-stand-for/", label: "What does PSI stand for?" },
  { href: "/blog/the-psi-in-my-tire-gets-lower-over-time/", label: "The PSI in my tire gets lower over time" },
];

function related(slug) {
  return [
    ...SERIES.filter((item) => !item.href.includes(slug)),
    { href: "/guides/correct-tire-pressure/", label: "The correct tire pressure" },
    { href: "/guides/how-to-use-an-air-pump/", label: "How to use a tire air pump" },
    { href: "/map/", label: "Free air for tires near me: the map" },
  ];
}

const TYPICAL_TABLE = {
  caption: "Typical recommended cold pressures by vehicle type (always confirm on your own placard)",
  head: ["Vehicle or tire", "Typical cold PSI", "Max on sidewall"],
  rows: [
    ["Compact and midsize car", "30–35", "44 or 51"],
    ["Minivan or crossover", "33–38", "44 or 51"],
    ["SUV or half-ton pickup", "35–44", "44–51"],
    ["Heavy-duty pickup (LT tires)", "50–80, often rear", "65–80"],
    ["Temporary spare (donut)", "60", "60"],
    ["Trailer tire (ST)", "50–80", "50–80"],
  ],
};

const OVER_UNDER = [
  "Too much air shrinks the contact patch, the part of the tread touching the road. The tread crowns slightly in the middle, so the center wears faster than the shoulders. Grip drops, especially on wet roads, and braking distances can grow. The ride gets harsher, and a stiff tire is more likely to be damaged by a pothole or curb.",
  "Too little air does the opposite. The tire flexes more with every rotation, which builds heat, wears the outer edges of the tread, makes the steering feel vague, and wastes fuel. The U.S. Department of Energy estimates that gas mileage falls by about 0.2 percent for every 1 PSI drop in the average pressure of all four tires. Badly under-inflated tires can overheat and fail.",
  "The pressure on your vehicle’s placard is the balance point the manufacturer chose for load, handling, braking, comfort, and tread life. Being a pound or two off either way is not an emergency. Being 5 to 10 PSI off is worth fixing today.",
];

export const pressurePosts = [
  {
    slug: "is-30-psi-too-much-for-my-tires",
    title: "Is 30 PSI Too Much For My Tires?",
    seoTitle: "Is 30 PSI Too Much For My Tires? What the Placard Says",
    description:
      "No. 30 PSI is not too much for car tires. It is at the low end of normal for most cars and too low for many SUVs and trucks. Here is how to tell what your tires need.",
    kicker: "Tire pressure questions",
    published: "2026-12-11",
    updated: "2026-12-11",
    readMinutes: 8,
    answer:
      "No, 30 PSI is not too much for your tires: it is at the low end of the 30 to 35 PSI that most passenger cars call for, and for many SUVs, minivans, and pickups it is actually too low.",
    intro: [
      "Thirty PSI is far below the maximum pressure printed on nearly every passenger tire, so it will never over-inflate a car tire. The real question is whether 30 PSI is enough. That depends on one number: the cold inflation pressure on your vehicle’s tire placard. If your placard says 30, you are exactly right. If it says 35 or 40, you are 5 to 10 PSI low. The rest of this article walks through how to find your number, why 30 PSI is right for some vehicles and wrong for others, and what to do in each case.",
    ],
    sections: [
      {
        h: "The short answer, by vehicle",
        list: [
          "Small and midsize cars: 30 PSI is usually fine or a few PSI low. Many sedans and hatchbacks call for 30 to 35 PSI cold.",
          "Minivans and crossovers: 30 PSI is often a little low. Many call for 33 to 38 PSI.",
          "SUVs and half-ton pickups: 30 PSI is usually low. Many call for 35 to 44 PSI.",
          "Heavy-duty pickups with LT tires: 30 PSI is far too low, especially in the rear when loaded.",
          "Temporary spare tires: 30 PSI is about half of the usual 60 PSI. A donut spare at 30 PSI is dangerously soft.",
        ],
        after: [
          "In no common case is 30 PSI too much for a car, truck, or SUV tire when the tire is cold.",
        ],
      },
      {
        h: "Where to find the right PSI for your tires",
        p: [
          "Federal rules require every passenger vehicle to carry a tire information placard. On most vehicles it is a sticker on the edge of the driver’s door or on the door jamb. Some put it inside the fuel door or the glove box. It lists the recommended cold pressure for the front tires, the rear tires, and the spare. The owner’s manual has the same numbers.",
          "Do not use the number molded into the tire sidewall. That is the maximum pressure the tire is built to hold, commonly 44 or 51 PSI on a passenger tire, not the pressure your car needs. NHTSA tells drivers to go by the vehicle placard.",
        ],
        table: TYPICAL_TABLE,
      },
      {
        h: "Why 30 PSI is right for some cars",
        p: [
          "Lighter cars put less weight on each tire, so they need less air to hold the tire’s shape and keep the tread flat on the road. Manufacturers also tune pressure for ride comfort and handling. A compact car that calls for 30 PSI has been tested at that pressure for braking, cornering, and tread wear.",
          "Some performance cars list different pressures front and rear, with one end near 30 PSI and the other higher. Always read both lines of the placard rather than assuming all four tires take the same number.",
        ],
      },
      {
        h: "Why 30 PSI is too low for many SUVs and trucks",
        p: [
          "Heavier vehicles carry more weight on each tire. To support that load without the sidewalls flexing too much, they need more air. A pickup or SUV that calls for 38 or 40 PSI is 8 to 10 PSI under-inflated at 30 PSI. That is enough to build extra heat at highway speed, wear the outer edges of the tread, and cut fuel economy.",
          "Light-truck (LT) tires on three-quarter-ton and one-ton pickups often call for 50 to 80 PSI, especially in the rear when towing or hauling. At 30 PSI those tires cannot carry their rated load safely.",
        ],
      },
      {
        h: "Cold 30 vs. hot 30",
        p: [
          "The placard number is a cold pressure, meaning the car has been parked for at least three hours or driven less than a mile. Driving warms the tires and raises the reading, often by 2 to 4 PSI. If your gauge says 30 PSI right after a long drive, the cold pressure is probably closer to 26 or 27 PSI.",
          "Weather matters too. A common rule of thumb is about 1 PSI of change for every 10 degrees Fahrenheit. Tires set to 33 PSI on a warm afternoon can read 30 PSI on a cold morning without losing any air. That is a big reason pressures drop in the fall and winter.",
        ],
      },
      {
        h: "Will my tire pressure light come on at 30 PSI?",
        p: [
          "Probably not, even if 30 PSI is low for your vehicle. Federal Motor Vehicle Safety Standard 138 requires the tire pressure warning to come on when a tire is 25 percent or more below the placard cold pressure. On a car that calls for 35 PSI, that threshold is about 26 PSI. On a truck that calls for 40 PSI, it is 30 PSI.",
          "So a dark warning light does not mean 30 PSI is correct. It only means you are not yet 25 percent low. Use a gauge.",
        ],
      },
      {
        h: "What happens if your tires are a little low or a little high",
        p: OVER_UNDER,
      },
      {
        h: "What to do if your tires are at 30 PSI",
        list: [
          "Check the placard on the driver’s door jamb and note the front and rear cold pressures.",
          "If the placard says 30, you are done. Recheck monthly.",
          "If the placard is higher, add air to match it. Do this with cold tires if you can.",
          "If you filled up after driving, set the pressure 2 to 3 PSI above the placard and recheck when the tires are cold.",
          "If one tire keeps dropping to 30 PSI while the others stay put, it has a slow leak. Have it inspected.",
        ],
      },
      {
        h: "30 PSI on bikes, motorcycles, and other tires",
        p: [
          "PSI advice changes completely outside of cars. A few comparisons:",
        ],
        list: [
          "Road bicycles usually run 80 to 120 PSI, so 30 PSI is very low.",
          "Mountain bikes commonly run around 20 to 35 PSI, so 30 PSI is normal.",
          "Motorcycles often call for roughly 28 to 42 PSI, depending on the bike and load. Check the owner’s manual.",
          "Lawn tractors and wheelbarrows often run 10 to 20 PSI, so 30 PSI can be too much. Check the sidewall maximum.",
        ],
      },
      {
        h: "The bottom line",
        p: [
          "30 PSI is not too much for any normal car, SUV, or truck tire. It is the right pressure only if your vehicle’s placard says 30. For most cars it is at the low end of normal, and for many SUVs and pickups it is too low. Find the cold pressure on your door jamb, check your tires with a gauge when they are cold, and fill to that number.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is 30 PSI too low for my tires?",
        a: "It depends on your vehicle. If your placard says 30 PSI, it is correct. If it says 35 PSI or more, 30 PSI is low and you should add air. Many SUVs and pickups call for 35 to 44 PSI.",
      },
      {
        q: "Is 30 PSI OK for winter?",
        a: "Use the same placard pressure year-round, measured cold. Cold weather lowers the reading by about 1 PSI for every 10 degrees Fahrenheit, so check more often in winter and top up to the placard number.",
      },
      {
        q: "Is it safe to drive on 30 PSI?",
        a: "For most cars, yes, it is safe to drive to an air pump. If your vehicle calls for much more, such as 40 PSI or an LT tire at 60 PSI, add air soon and avoid heavy loads until you do.",
      },
      {
        q: "What PSI should my tires be?",
        a: "The cold pressure on the tire placard on your driver’s door jamb or in the owner’s manual. Do not use the maximum pressure printed on the tire sidewall.",
      },
      {
        q: "Is 30 PSI too much for a spare tire?",
        a: "No. Most temporary donut spares call for 60 PSI, so 30 PSI is too low. Check the spare’s sidewall or your placard for its pressure.",
      },
    ],
    sources: SOURCES,
    related: related("is-30-psi"),
  },
  {
    slug: "is-40-psi-too-much-for-my-tires",
    title: "Is 40 PSI Too Much For My Tires?",
    seoTitle: "Is 40 PSI Too Much For My Tires? Cars vs. SUVs and Trucks",
    description:
      "For most cars, yes: 40 PSI cold is 5 to 10 PSI over the usual 30 to 35 PSI. For many SUVs and pickups it is correct. Here is how to tell which applies to you.",
    kicker: "Tire pressure questions",
    published: "2026-12-11",
    updated: "2026-12-11",
    readMinutes: 8,
    answer:
      "For most passenger cars, yes, 40 PSI is too much when the tires are cold, because most cars call for 30 to 35 PSI; for many SUVs, minivans, and pickups, though, 40 PSI is the correct pressure, and it is below the maximum printed on nearly every passenger tire.",
    intro: [
      "So 40 PSI will not burst a normal car tire, but it can over-inflate one. Whether 40 PSI is right comes down to your vehicle’s tire placard and to whether the tires are hot or cold when you measure. A reading of 40 PSI right after a highway drive can be perfectly normal for a car that calls for 36 PSI cold. The sections below explain how to tell the difference and what to do about it.",
    ],
    sections: [
      {
        h: "The short answer, by vehicle",
        list: [
          "Small and midsize cars: 40 PSI cold is usually too much. Most call for 30 to 35 PSI.",
          "Minivans and crossovers: 40 PSI is often a little high. Many call for 33 to 38 PSI.",
          "SUVs and half-ton pickups: 40 PSI is often correct. Many call for 35 to 44 PSI.",
          "Heavy-duty pickups with LT tires: 40 PSI can be too low, especially in the rear when loaded.",
          "Temporary spares: 40 PSI is too low. Most donut spares call for 60 PSI.",
        ],
      },
      {
        h: "Is 40 PSI over the tire’s limit?",
        p: [
          "No. The maximum pressure molded into a passenger tire’s sidewall is usually 44 or 51 PSI, and extra-load (XL) tires are often rated around 50 or 51 PSI. At 40 PSI you are below that limit. The tire is not at risk of bursting from 40 PSI.",
          "But the sidewall maximum is not a target. It is the most air the tire can safely hold to carry its maximum load. Your vehicle’s recommended pressure, on the placard, is almost always lower. NHTSA is explicit that drivers should use the placard, not the sidewall.",
        ],
        table: TYPICAL_TABLE,
      },
      {
        h: "Hot 40 vs. cold 40",
        p: [
          "Tire pressure recommendations are cold pressures. Cold means the car has been parked for at least three hours or driven less than a mile. Driving heats the air inside the tires and raises the pressure, often by 2 to 4 PSI, and more on a hot day or after sustained highway driving.",
          "That means a tire set correctly to 36 PSI cold can easily read 39 or 40 PSI after a drive. That rise is expected and already accounted for in the manufacturer’s numbers. Do not let air out of hot tires to bring them down to the placard number. They will be under-inflated once they cool.",
          "If your tires read 40 PSI after sitting overnight and your placard says 33, they are over-inflated and you should let some air out.",
        ],
      },
      {
        h: "Why some vehicles call for 40 PSI",
        p: [
          "Heavier vehicles put more weight on each tire, and more air is what lets a tire carry more load without the sidewalls flexing excessively. SUVs, pickups, and some minivans are designed around pressures in the high 30s or low 40s for that reason.",
          "Some fuel-efficient cars and hybrids also call for higher-than-average pressures, sometimes in the mid-to-high 30s, to reduce rolling resistance. Your placard tells you exactly what your vehicle was engineered for.",
        ],
      },
      {
        h: "What happens if a car that calls for 33 PSI runs at 40",
        p: [
          "Seven PSI over the placard is enough to notice. The tread crowns slightly in the middle, so less rubber touches the road. That reduces grip, especially in rain, and can lengthen stopping distances. The center of the tread wears faster than the edges. The ride gets firmer and noisier, and a stiffer tire takes more damage from potholes.",
          "Some drivers over-inflate on purpose to chase better gas mileage. The fuel savings are small, and they come at the cost of grip and braking. Inflating to the placard number already gets you most of the efficiency benefit.",
        ],
      },
      {
        h: "Over-inflation vs. under-inflation",
        p: OVER_UNDER,
      },
      {
        h: "How to bring 40 PSI down to the right number",
        list: [
          "Wait until the tires are cold, or measure first thing in the morning.",
          "Find the cold pressure on the placard on your driver’s door jamb.",
          "Remove the valve cap and press the small pin in the center of the valve stem for a second or two. You will hear air escape.",
          "Measure with a tire gauge, then repeat in short bursts until you reach the placard number.",
          "Do all four tires, replace the caps, and check the spare.",
        ],
        after: [
          "Many air-pump gauges let you set a target pressure and will bleed off extra air automatically. A handheld gauge is still worth carrying, because station gauges are not always accurate.",
        ],
      },
      {
        h: "40 PSI on bikes, motorcycles, and trailers",
        list: [
          "Road bicycles usually run 80 to 120 PSI, so 40 PSI is low.",
          "Hybrid and gravel bikes often run around 40 to 70 PSI, so 40 PSI can be normal at the low end.",
          "Mountain bikes commonly run 20 to 35 PSI, so 40 PSI is high.",
          "Many motorcycles call for roughly 28 to 42 PSI. 40 PSI is a common rear pressure on some bikes.",
          "Trailer tires (ST) are often inflated to their sidewall maximum, commonly 50 to 80 PSI, so 40 PSI is often low.",
        ],
      },
      {
        h: "The bottom line",
        p: [
          "40 PSI is below the limit of almost every passenger tire, so it is not dangerous in the sense of bursting. Measured cold, it is too much for most cars, which call for 30 to 35 PSI, and correct for many SUVs and pickups. Measured hot, 40 PSI can be normal for a car that calls for the mid-30s. Check your door-jamb placard, measure cold, and fill or bleed to that number.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is 40 PSI too high for a car?",
        a: "For most cars, yes, when measured cold. Most passenger cars call for 30 to 35 PSI. Check the placard on your driver’s door jamb for your exact number.",
      },
      {
        q: "Is 40 PSI OK for an SUV or truck?",
        a: "Often, yes. Many SUVs and half-ton pickups call for 35 to 44 PSI. Heavy-duty pickups with LT tires may need more. Your placard has the exact figure.",
      },
      {
        q: "My tires read 40 PSI after driving. Should I let air out?",
        a: "No. Tires heat up while driving and read 2 to 4 PSI higher. Check them again when they are cold, after at least three hours parked, before adjusting.",
      },
      {
        q: "Will 40 PSI damage my tires?",
        a: "No. It is below the sidewall maximum of nearly all passenger tires. If your vehicle calls for less, running 40 PSI wears the tread center faster and reduces grip, so bring it down to the placard number.",
      },
      {
        q: "Does 40 PSI improve gas mileage?",
        a: "Slightly, compared with the placard pressure, but at the cost of grip and braking. Keeping tires at the recommended pressure gets most of the efficiency benefit safely.",
      },
    ],
    sources: SOURCES,
    related: related("is-40-psi"),
  },
  {
    slug: "is-50-psi-too-much-for-my-tires",
    title: "Is 50 PSI Too Much For My Tires?",
    seoTitle: "Is 50 PSI Too Much For My Tires? When It Is and Isn’t",
    description:
      "Yes, for almost every car: 50 PSI cold is 15 to 20 PSI over the usual recommendation and at or above many tires’ maximum. It is normal for some LT, trailer, and spare tires.",
    kicker: "Tire pressure questions",
    published: "2026-12-11",
    updated: "2026-12-11",
    readMinutes: 8,
    answer:
      "Yes, 50 PSI is too much for almost every passenger car, SUV, and half-ton pickup tire when measured cold, because those vehicles usually call for 30 to 44 PSI and many of their tires are rated for a maximum of 44 to 51 PSI; it is only normal for certain light-truck, trailer, and temporary spare tires.",
    intro: [
      "If you just filled a car tire to 50 PSI, let air out until it matches the cold pressure on your door-jamb placard. A tire at 50 PSI is unlikely to burst on the spot if its sidewall maximum is 50 or 51 PSI, but it is badly over-inflated for the vehicle, and on a tire rated for 44 PSI it is over the limit. This article explains how to read your tire’s limit, why 50 PSI is a problem for normal cars, the cases where 50 PSI is correct, and how to fix an over-filled tire.",
    ],
    sections: [
      {
        h: "The short answer, by tire type",
        list: [
          "Passenger cars: 50 PSI is far too much. Most call for 30 to 35 PSI cold.",
          "Minivans, crossovers, and SUVs: 50 PSI is too much. Most call for 33 to 44 PSI.",
          "Half-ton pickups on passenger (P-metric) tires: 50 PSI is usually too much.",
          "Heavy-duty pickups on light-truck (LT) tires: 50 PSI can be correct or even low, especially in the rear when loaded. Many LT tires are rated to 65 or 80 PSI.",
          "Trailer tires (ST): 50 PSI is common. Many trailer tires are run at their sidewall maximum, often 50 to 80 PSI.",
          "Temporary spare (donut): 50 PSI is a little low. Most call for 60 PSI.",
        ],
      },
      {
        h: "Read the maximum on your tire’s sidewall",
        p: [
          "Every tire has its maximum inflation pressure molded into the sidewall, usually near the rim in small print that reads something like “Max. Press. 51 PSI (350 kPa).” On passenger tires that number is commonly 44 or 51 PSI. Extra-load (XL) passenger tires are often rated around 50 or 51 PSI. LT tires go much higher.",
          "If your tire says 44 PSI maximum, 50 PSI is over its limit. Let air out now. If it says 51 PSI, 50 PSI is just under the limit, but still far above what your vehicle needs.",
          "The sidewall maximum is the most air the tire can hold to carry its maximum load. It is not a recommended pressure for your car. NHTSA tells drivers to inflate to the vehicle placard, not the sidewall.",
        ],
        table: TYPICAL_TABLE,
      },
      {
        h: "Why 50 PSI is a problem on a normal car",
        p: [
          "A car that calls for 33 PSI running at 50 PSI is about 50 percent over-inflated. The tread bulges in the middle, so only a narrow strip down the center touches the road. That cuts grip sharply, especially on wet pavement, and can lengthen braking distances. The car can feel skittish over bumps and in corners.",
          "The center of the tread wears out quickly. The ride turns harsh and loud. A rock-hard tire also absorbs impacts poorly, so a pothole is more likely to damage the tire, the wheel, or the suspension.",
        ],
      },
      {
        h: "Can 50 PSI make a tire burst?",
        p: [
          "On a healthy passenger tire rated for 51 PSI, 50 PSI by itself is unlikely to cause a blowout. Tires have a safety margin above their stated maximum. The danger is less about an instant burst and more about losing grip, damage from impacts, and pressure climbing even higher as the tire heats up on the highway.",
          "That heat rise matters. A tire filled to 50 PSI cold can climb several PSI more after sustained driving, pushing it past its rated maximum. On an older tire, a tire with sidewall damage, or a tire rated for 44 PSI, that is a real risk. Do not drive long distances on a passenger tire at 50 PSI.",
        ],
      },
      {
        h: "When 50 PSI is the right pressure",
        p: [
          "Some vehicles and tires are designed for 50 PSI or more:",
        ],
        list: [
          "Three-quarter-ton and one-ton pickups and vans on LT tires often call for 50 to 80 PSI, with higher pressures in the rear for towing or hauling. The placard and owner’s manual list the exact numbers, sometimes with separate loaded and unloaded figures.",
          "Trailer tires (ST) are commonly inflated to the maximum on their sidewall, often in the 50 to 80 PSI range, because trailers carry heavy loads with no steering or braking feel to tune for.",
          "Temporary spares usually call for 60 PSI. 50 PSI is a little low for most of them.",
          "Hybrid and gravel bicycles often run 40 to 70 PSI, so 50 PSI is normal there.",
        ],
        after: [
          "If your vehicle falls into one of these groups, your placard will show a number in this range. If your placard says 35, 50 PSI is wrong for you, no matter what the tire can hold.",
        ],
      },
      {
        h: "Hot 50 vs. cold 50",
        p: [
          "Tires heat up as you drive and the pressure rises, often 2 to 4 PSI and sometimes more in summer heat or on long highway runs. Even so, a passenger car set to 35 PSI cold should not reach 50 PSI hot. If you see 50 PSI on a car tire, it was over-filled, the gauge is wrong, or something unusual is heating the tire, such as a dragging brake.",
          "On a heavy-duty truck that calls for 45 PSI cold, a hot reading near 50 PSI can be normal. Always compare cold readings to the placard.",
        ],
      },
      {
        h: "Over-inflation vs. under-inflation",
        p: OVER_UNDER,
      },
      {
        h: "How to fix a tire you over-filled to 50 PSI",
        list: [
          "Find the cold pressure on the placard on your driver’s door jamb.",
          "Remove the valve cap. Press the small pin in the center of the valve stem with a fingernail or the back of a gauge. Air will hiss out.",
          "Let air out in bursts of a few seconds, then measure with a tire gauge.",
          "Repeat until you reach the placard number. If the tires are warm from driving, stop 2 to 3 PSI above it and recheck when cold.",
          "Replace the valve cap and check the other tires.",
        ],
        after: [
          "If you are at an air machine that lets you set a target pressure, enter the placard number and it will bleed off the excess. Double-check with your own gauge, because pump gauges are not always calibrated.",
        ],
      },
      {
        h: "The bottom line",
        p: [
          "50 PSI is too much for almost every car, SUV, and half-ton pickup tire, and it is over the limit on tires rated for 44 PSI. It is normal only for some light-truck, trailer, and spare tires whose placards or sidewalls call for it. Check the cold pressure on your door-jamb placard, check the maximum on your tire, and bring any passenger tire at 50 PSI down to the placard number before a long drive.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is 50 PSI too much for car tires?",
        a: "Yes. Most cars call for 30 to 35 PSI cold. 50 PSI is far over that, and on tires rated for 44 PSI it is over the tire’s maximum. Let air out to the number on your door-jamb placard.",
      },
      {
        q: "My tire says max 51 PSI. Can I fill it to 50?",
        a: "You can without exceeding the tire’s limit, but you should not. The sidewall maximum is not your vehicle’s recommended pressure. Fill to the placard number, which is almost always much lower.",
      },
      {
        q: "Will a tire explode at 50 PSI?",
        a: "A healthy tire rated for 50 or 51 PSI is unlikely to burst at 50 PSI cold. The bigger risks are lost grip, impact damage, and pressure climbing past the limit as the tire heats on the highway.",
      },
      {
        q: "Is 50 PSI OK for truck tires?",
        a: "For heavy-duty pickups on LT tires, often yes, and sometimes it is too low. For half-ton pickups and SUVs on passenger tires, usually not. The placard on your door jamb gives the right number.",
      },
      {
        q: "What PSI should a spare tire be?",
        a: "Most temporary donut spares call for 60 PSI. Full-size spares use the same pressure as the other tires. Check the spare’s sidewall and your placard.",
      },
    ],
    sources: SOURCES,
    related: related("is-50-psi"),
  },
];
