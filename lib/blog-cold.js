/** Cold-weather tire pressure post. Opens with the direct answer, then explains it in depth. */

export const coldPosts = [
  {
    slug: "why-does-tire-pressure-drop-in-cold-weather",
    title: "Why Does Tire Pressure Drop in Cold Weather?",
    seoTitle: "Why Does Tire Pressure Drop in Cold Weather? (And What to Do)",
    description:
      "Air contracts as it cools, so tire pressure falls about 1 PSI for every 10°F drop without any air leaking out. Here is the science, a temperature table, and how to fill tires in winter.",
    kicker: "Winter tire pressure",
    published: "2026-12-11",
    updated: "2026-12-11",
    readMinutes: 7,
    answer:
      "Tire pressure drops in cold weather because the air inside the tire contracts as it cools, so the same amount of air pushes on the tire with less force: a common rule of thumb is about 1 PSI lost for every 10°F drop in temperature, even though no air has leaked out.",
    intro: [
      "That is why the tire-pressure light so often comes on during the first cold morning of the season, and why it can go off again after a few miles of driving. The fix is simple: check the tires cold, fill them to the pressure on your door-jamb placard, and check again after big temperature swings. The rest of this article explains the physics, shows what a cold snap does to typical pressures, and covers the mistakes to avoid when you add air in winter.",
    ],
    sections: [
      {
        h: "The short science: air shrinks when it cools",
        p: [
          "A tire is a fixed amount of air trapped in a space that barely changes size. The pressure of that air depends on how fast its molecules move and how hard they hit the inside of the tire. Cooler air means slower molecules, fewer and softer impacts, and a lower reading on the gauge. Warmer air does the opposite.",
          "Chemists describe this with the ideal gas law: at a fixed volume, the absolute pressure of a gas is proportional to its absolute temperature. The word absolute matters. A tire gauge reads pressure above the surrounding air, which at sea level is about 14.7 PSI, so a tire showing 35 PSI on the gauge actually holds about 49.7 PSI of absolute pressure. Temperature changes act on that larger number, which is how a modest change in weather turns into a few PSI on the gauge.",
        ],
      },
      {
        h: "How much pressure you lose per degree",
        p: [
          "The rule of thumb is about 1 PSI for every 10 degrees Fahrenheit. The table below shows what the ideal gas law predicts for a tire set to common placard pressures on a 70°F day. It is a calculation, not a measurement of any particular tire: real tires stretch slightly and are not always at air temperature, but the numbers land close to the rule of thumb.",
        ],
        table: {
          caption: "Predicted gauge pressure after cooling, for a tire filled on a 70°F day (ideal gas law, sea level)",
          head: ["Set at 70°F", "At 50°F", "At 30°F", "At 10°F"],
          rows: [
            ["30 PSI", "28.3 PSI", "26.6 PSI", "24.9 PSI"],
            ["33 PSI", "31.2 PSI", "29.4 PSI", "27.6 PSI"],
            ["35 PSI", "33.1 PSI", "31.2 PSI", "29.4 PSI"],
            ["40 PSI", "37.9 PSI", "35.9 PSI", "33.8 PSI"],
          ],
        },
        after: [
          "A 60-degree swing, from a mild fall afternoon to a hard winter morning, can take a tire set to 35 PSI down below 30 PSI. That is enough to make the car feel softer, wear the tread edges faster, and use more fuel, and on some vehicles enough to trigger the warning light.",
        ],
      },
      {
        h: "Why the warning light comes on, then goes off",
        p: [
          "Federal rules for tire pressure monitoring systems (49 CFR 571.138) require the low-pressure warning to come on when a tire is 25 percent or more below the vehicle’s recommended cold pressure. A tire set a little low in the fall, then hit by a cold snap, can cross that line overnight.",
          "Once you drive, friction warms the tires and the air inside them, the pressure rises, and the light can go off on its own. That does not mean the problem fixed itself. The tires will be just as low the next cold morning, so add air to the placard figure rather than waiting for the light to settle.",
        ],
      },
      {
        h: "How to fill your tires in winter",
        list: [
          "Check pressure when the tires are cold. NHTSA defines cold as not driven for at least three hours, so first thing in the morning is ideal.",
          "Use the pressure on the placard on the driver’s door jamb or in the owner’s manual, not the maximum printed on the tire’s sidewall. NHTSA’s winter driving advice repeats this point.",
          "If the car sleeps in a heated garage, the tires will read higher indoors than they will once you are outside. Checking after the car has sat outside gives the pressure you will actually drive on.",
          "If you have to fill at a station after driving, the tires are warm. Fill to the placard number anyway, then recheck the next cold morning and top up if needed.",
          "Check again after any big temperature drop, and at least once a month through the winter.",
        ],
        after: [
          "Free air makes this a quick habit. Our map shows gas stations and tire shops that offer free air, and California and Connecticut have laws that require it in many cases.",
        ],
      },
      {
        h: "Mistakes to avoid",
        list: [
          "Do not let air out of hot tires. Pressure rises after driving and in summer heat. It comes back down as the tire cools, and bleeding air while hot leaves the tire low once it cools.",
          "Do not fill to the sidewall number. That figure is the tire’s maximum, not the right pressure for your car.",
          "Do not assume one low tire is the weather. If all four tires dropped by about the same amount after a cold night, that is temperature. If one tire is much lower than the others, look for a leak.",
          "Do not skip the gauge because the light is off. The warning only comes on when a tire is well below its recommended pressure.",
        ],
      },
      {
        h: "Does nitrogen stop cold-weather pressure loss?",
        p: [
          "No. Nitrogen behaves like ordinary air under the ideal gas law, and air is already mostly nitrogen. A tire filled with nitrogen still loses pressure as it cools. Whatever gas is in the tire, the routine is the same: check cold, fill to the placard, and recheck when the weather turns.",
        ],
      },
    ],
    faqs: [
      {
        q: "How much does tire pressure drop in cold weather?",
        a: "About 1 PSI for every 10°F drop in temperature is the common rule of thumb. A tire set to 35 PSI on a 70°F day can read about 31 PSI on a 30°F morning without losing any air.",
      },
      {
        q: "Should I put more air in my tires in winter?",
        a: "Fill to the cold pressure on your door-jamb placard, measured when the tires are cold. You may need to add air more often in winter to stay at that number. Do not go above the placard pressure unless your vehicle’s manual says to.",
      },
      {
        q: "Why does my tire pressure light come on when it is cold and go off after driving?",
        a: "Cold air lowers the pressure enough to trip the warning. Driving warms the tires, the pressure rises, and the light can turn off. The tires are still low when cold, so add air to the placard number.",
      },
      {
        q: "Is it normal to lose air in all four tires when the temperature drops?",
        a: "Yes. An even drop on every tire after a cold night is temperature, not a leak. A single tire that is much lower than the others, or keeps losing air in mild weather, needs to be checked for a leak.",
      },
      {
        q: "Does tire pressure go up in hot weather?",
        a: "Yes, by about the same amount in reverse, and it also rises after driving. Do not let air out of hot tires. Check and adjust when the tires are cold.",
      },
    ],
    sources: [
      { label: "NHTSA: Tires and tire pressure", url: "https://www.nhtsa.gov/vehicle-safety/tires" },
      { label: "NHTSA: Winter driving tips", url: "https://www.nhtsa.gov/winter-driving-tips" },
      { label: "49 CFR 571.138: Tire pressure monitoring systems", url: "https://www.ecfr.gov/current/title-49/subtitle-B/chapter-V/part-571/subpart-B/section-571.138" },
      { label: "U.S. Department of Energy: Keeping your car in shape (fueleconomy.gov)", url: "https://www.fueleconomy.gov/feg/maintain.jsp" },
    ],
    related: [
      { href: "/tools/tire-pressure-temperature-calculator/", label: "Tire pressure temperature calculator" },
      { href: "/guides/correct-tire-pressure/", label: "The correct tire pressure for your car" },
      { href: "/blog/the-psi-in-my-tire-gets-lower-over-time/", label: "The PSI in my tire gets lower over time" },
      { href: "/blog/what-does-psi-stand-for/", label: "What does PSI stand for?" },
      { href: "/blog/is-30-psi-too-much-for-my-tires/", label: "Is 30 PSI too much for my tires?" },
      { href: "/guides/how-to-use-an-air-pump/", label: "How to use a tire air pump" },
      { href: "/map/", label: "Free air for tires near me: the map" },
    ],
  },
];
