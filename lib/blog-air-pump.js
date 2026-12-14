import { directoryYear } from "./directory";

/** Year is read at build time and rolls forward on the first build each January. */
const year = directoryYear();

export const airPumpPost = {
  slug: "how-to-use-air-pump-at-gas-station",
  title: `How to Use an Air Pump at a Gas Station (${year})`,
  seoTitle: `How to Use an Air Pump at a Gas Station (${year})`,
  description:
    "How to use an air pump at a gas station: use the door-jamb PSI, fill in short bursts, and know when the air is free.",
  kicker: "At the pump",
  published: "2026-12-14",
  updated: "2026-12-14",
  readMinutes: 8,
  image: "/blog/how-to-use-air-pump.png",
  imageAlt: "Illustration of a tire air chuck and a door-jamb pressure sticker",
  video: {
    id: "2CUsjtqaqJI",
    title: "How to Check & Fill Your Tyre Pressure at a Petrol Station",
    channel: "InsightDecoded",
    channelUrl: "https://www.youtube.com/@InsightDecoded12",
    watchUrl: "https://www.youtube.com/watch?v=2CUsjtqaqJI",
  },
  answer:
    "Park so the hose reaches every tire, set the pressure from the sticker on the driver’s door jamb, and press the air chuck straight onto the valve until a gauge matches that number.",
  intro: [
    "That is how to use an air pump at a gas station, whether the machine takes coins, a card, an app, or runs for free. Do one tire at a time, recheck the pressure, and put the caps back on.",
    "If you still need a station, start with the [[/|free air finder]] or open the [[/map/|map]]. The [[/states/|state list]] is there when you would rather browse.",
  ],
  sections: [
    {
      h: "The steps",
      ordered: true,
      list: [
        "Find the recommended PSI on the sticker on the driver’s door edge or door jamb. That is the number to use. The number on the tire sidewall is the most air that tire is built to hold, not the pressure your car wants. The [[/guides/correct-tire-pressure/|correct tire pressure]] guide walks through the placard.",
        "Check the pressure when the tires are cold. [[https://www.nhtsa.gov/vehicle-safety/tires|NHTSA]] means the car has been parked for at least three hours, or driven less than about a mile. A tire you just drove reads higher because the air inside warmed up.",
        "Park so the hose can reach all four tires without you standing in a drive lane. Turn the hazard lights on if cars are moving around you.",
        "Start the machine. Some take coins, a card, or a phone app. If it asks for money, ask the clerk to switch on free air. In [[/states/california/|California]], a public station has to give free air and a gauge to customers who buy fuel. In [[/states/connecticut/|Connecticut]], a licensed fuel retailer has to offer a free public compressor while the station is open. The details are in the [[/guides/california-free-air-law/|California law]] and [[/guides/connecticut-free-air-law/|Connecticut law]] guides. [[/chains/quiktrip/|QuikTrip]] lists free air on many store pages, and [[/chains/discount-tire/|Discount Tire]] will check and top off pressure during store hours.",
        "On a digital machine, set your target PSI with the plus and minus buttons before you fill. Use the door-sticker number. A default on the screen is not your car’s number.",
        "Unscrew the valve cap and put it somewhere you will not lose it. A pocket is safer than the roof of the car.",
        "Press the chuck straight onto the valve stem so it seals. A short hiss that stops means it seated. A hiss that keeps going means air is leaking past the chuck, not going into the tire.",
        "Add air in short bursts, then read the gauge again. On a machine that beeps when it hits the set pressure, hold the chuck steady until it stops, then check with a pocket gauge if you have one. Station gauges can be sticky.",
        "If the tire is over the number, let a little air out. Press the small pin in the center of the valve for a moment, then measure again. Do not hold it down and guess.",
        "Repeat on every tire. Front and rear can call for different pressures, so read both lines on the sticker. If the hose reaches the spare, check that too. NHTSA includes the spare in the monthly check.",
        "Put every valve cap back on. Caps keep grit out of the valve.",
      ],
      cta: {
        title: "Find free air near you",
        text: "The map lists places that showed up for free tire air, with the address and hours on each stop.",
        href: "/map/",
        label: "Find free air near you",
      },
    },
    {
      h: "Watch someone use the machine",
      p: [
        "This is a station air machine in use. The person in the video sets a number on the screen. Treat that number as their example, not yours. Your door sticker still wins.",
      ],
      video: true,
    },
    {
      h: "When something goes wrong",
      p: ["Most problems are the chuck, the gauge, or a machine that already timed out."],
      list: [
        "Hissing that does not stop: pull the chuck off and press it on again, straight, not at an angle. If it still hisses, the valve core may be loose or the tire is leaking faster than the pump can fill. Stop and get the tire looked at.",
        "The machine will not show a pressure: try a different tire. If none of them wake the gauge up, the machine’s gauge is probably dead. Use a pocket gauge, or move to another pump. [[/chains/les-schwab/|Les Schwab]] will check the pressure and add air during store hours if a station machine is down.",
        "The valve feels stuck: do not pry it. Try the next tire. If every cap comes off but the chuck will not seal, ask the clerk. A bent stem is a shop job, not a roadside one.",
        "The pump dies halfway through: many paid machines shut off after a few minutes. Start it again, or ask for free air if you are in California and you bought fuel, or in Connecticut while the station is open.",
      ],
    },
    {
      h: "Stay out of the way",
      list: [
        "Keep your feet off the hose and do not drive over it.",
        "Stay out of the lane where cars pull up to the pumps.",
        "Stop filling if the sidewall is bulging, cut, or will not hold the air you just added.",
        "Do not bleed a hot tire down to the cold number on the sticker. It will be low once it cools. NHTSA wants the cold reading.",
      ],
    },
    {
      h: "How often to check",
      p: [
        "NHTSA says to check every tire, including the spare, at least once a month, and again before a long trip. Tires lose air slowly even when they are not punctured, and cold weather drops the reading further. A monthly gauge check catches that before the dashboard light does.",
        "The warning light is a backstop. On cars sold in the United States it is required to come on when a tire is significantly under the placard pressure, which is already low. Fill to the sticker. Do not wait for the lamp.",
      ],
    },
    {
      h: "If the tire-pressure light stays on",
      p: [
        "After you add air, drive a short distance. On many cars the light goes out on its own once the sensors see the new pressure.",
        "If it stays on, the reset steps are in that car’s owner’s manual. Some use a button, some use a menu on the dash, and they are not the same from one model to the next. Filling the tires does not fix a bad sensor. If the light returns right away and a gauge says the pressures are right, a shop can read the sensors.",
      ],
    },
  ],
  faqs: [
    {
      q: "How do you use an air pump at a gas station?",
      a: "Park so the hose reaches all four tires, set the pressure from the driver’s door-jamb sticker, press the chuck straight onto the valve, and add air in short bursts until a gauge matches that number. Then do the other tires and replace the caps.",
    },
    {
      q: "Do I have to pay for air at a gas station?",
      a: "Often, yes. Outside California and Connecticut a station can run a coin, card, or app machine. In California, customers who buy fuel are owed free air during operating hours. In Connecticut, the compressor is for free public use while the station is open. Ask the clerk if a machine still wants money.",
    },
    {
      q: "What PSI should I set on the machine?",
      a: "Use the cold pressure on the driver’s door-jamb sticker or in the owner’s manual. Do not use the maximum PSI molded into the tire sidewall, and do not use a default number already on the machine.",
    },
    {
      q: "Why does the hose hiss when I connect it?",
      a: "A short hiss that stops means the chuck just sealed. A hiss that continues means the chuck is crooked or not pressed on hard enough, so air is escaping. Pull it off and seat it straight.",
    },
    {
      q: "Why is my TPMS light still on after I add air?",
      a: "Many cars need a short drive before the light turns off. If it stays on, follow the reset in the owner’s manual. If a gauge says the pressures are already correct, a sensor may need to be checked.",
    },
  ],
  sources: [
    { label: "NHTSA: Tires and tire pressure", url: "https://www.nhtsa.gov/vehicle-safety/tires" },
    { label: "California Business and Professions Code § 13651", url: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=BPC&sectionNum=13651" },
    { label: "Connecticut General Statutes § 14-325a", url: "https://www.cga.ct.gov/current/PUB/chap_250.htm" },
  ],
  related: [
    { href: "/", label: "Free air finder" },
    { href: "/map/", label: "Find free air near you on the map" },
    { href: "/states/", label: "Browse free air by state" },
    { href: "/states/california/", label: "Free air in California" },
    { href: "/states/connecticut/", label: "Free air in Connecticut" },
    { href: "/chains/discount-tire/", label: "Discount Tire free pressure checks" },
    { href: "/chains/quiktrip/", label: "QuikTrip free air" },
    { href: "/guides/how-to-use-an-air-pump/", label: "How to use a tire air pump" },
  ],
};
