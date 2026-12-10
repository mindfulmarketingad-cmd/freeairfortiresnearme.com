import { readFileSync, writeFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import pngToIco from "png-to-ico";

const svg = readFileSync(new URL("../public/favicon.svg", import.meta.url));

function png(size) {
  const renderer = new Resvg(svg, { fitTo: { mode: "width", value: size } });
  return renderer.render().asPng();
}

const sizes = [16, 32, 48];
writeFileSync(new URL("../public/favicon.ico", import.meta.url), await pngToIco(sizes.map(png)));
writeFileSync(new URL("../public/apple-touch-icon.png", import.meta.url), png(180));
writeFileSync(new URL("../public/icon-192.png", import.meta.url), png(192));
writeFileSync(new URL("../public/icon-512.png", import.meta.url), png(512));
console.log("icons written");
