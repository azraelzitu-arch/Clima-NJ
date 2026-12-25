const SOFT="#A9ADB5",GOLD="#F5D08A",AQUA="#A5E1FF",INK="#E5E7EB";
const PLACES = [
  { name: "East Orange", county: "Essex", lat: 40.77, lon: -74.2 },
  { name: "Newark", county: "Essex", lat: 40.74, lon: -74.17 },
  { name: "Secaucus", county: "Hudson", lat: 40.79, lon: -74.06 },
];
const COUNTIES = { Essex: "NJC013", Hudson: "NJC017" }, ZONE = "America/New_York", LAST = PLACES.length;
const TABS = [...PLACES.map(p => p.name), "Resumen"];

const DAY=864e5;
const isWhite = c => (c >= 71 && c <= 77) || c === 85 || c === 86, isWet = c => c >= 51 && !isWhite(c);
const kindOf = c => (c <= 1 ? "clear" : c === 2 ? "partly" : c === 3 ? "cloud" : c <= 48 ? "fog" : isWhite(c) ? "snow" : c >= 95 ? "storm" : c <= 57 ? "drizzle" : "rain");
const wordOf = c => (c <= 1 ? "Despejado" : c === 2 ? "Algo nublado" : c === 3 ? "Nublado" : c <= 48 ? "Niebla" : [56, 57, 66, 67].includes(c) ? "Lluvia helada" : c <= 57 ? "Llovizna" : c <= 61 ? "Lluvia ligera" : c <= 63 ? "Lluvia" : c <= 67 ? "Lluvia fuerte"
  : c === 71 ? "Nieve ligera" : c <= 73 ? "Nieve" : c <= 75 ? "Nieve fuerte" : c <= 77 ? "Nieve" : c <= 81 ? "Chubascos" : c === 82 ? "Lluvia fuerte" : c <= 86 ? "Nevadas" : "Tormenta");
const SKIES = [["Claro", GOLD, c => c <= 1], ["Parcial", "#CDB98F", c => c === 2], ["Nublado", "#8D929C", c => c === 3 || (c >= 45 && c <= 48)], ["Lluvia", AQUA, isWet], ["Nieve", "#FFFFFF", isWhite]];
const uvWord = v => (v < 3 ? "Bajo" : v < 6 ? "Moderado" : v < 8 ? "Alto" : v < 11 ? "Muy alto" : "Extremo");
const EVENTS = { "Winter Weather Advisory": "Aviso de clima invernal", "Winter Storm Warning": "Alerta de tormenta invernal", "Winter Storm Watch": "Vigilancia de tormenta invernal", "Blizzard Warning": "Alerta de ventisca", "Ice Storm Warning": "Alerta de tormenta de hielo",
  "Wind Advisory": "Aviso de viento", "High Wind Warning": "Alerta de vientos fuertes", "High Wind Watch": "Vigilancia de vientos fuertes", "Flood Watch": "Vigilancia de inundación", "Flood Warning": "Alerta de inundación", "Flood Advisory": "Aviso de inundación",
  "Flash Flood Warning": "Alerta de inundación repentina", "Flash Flood Watch": "Vigilancia de inundación repentina", "Coastal Flood Advisory": "Aviso de inundación costera", "Coastal Flood Warning": "Alerta de inundación costera", "Coastal Flood Watch": "Vigilancia de inundación costera",
  "Heat Advisory": "Aviso de calor", "Extreme Heat Warning": "Alerta de calor extremo", "Extreme Heat Watch": "Vigilancia de calor extremo", "Cold Weather Advisory": "Aviso de frío", "Extreme Cold Warning": "Alerta de frío extremo", "Extreme Cold Watch": "Vigilancia de frío extremo", "Freeze Warning": "Alerta de helada", "Frost Advisory": "Aviso de escarcha",
  "Dense Fog Advisory": "Aviso de niebla densa", "Air Quality Alert": "Alerta de calidad del aire", "Severe Thunderstorm Warning": "Alerta de tormenta severa", "Severe Thunderstorm Watch": "Vigilancia de tormenta severa", "Tornado Warning": "Alerta de tornado", "Tornado Watch": "Vigilancia de tornado",
  "Red Flag Warning": "Alerta de incendios", "Special Weather Statement": "Comunicado especial del tiempo", "Hazardous Weather Outlook": "Perspectiva de tiempo peligroso", "Tropical Storm Warning": "Alerta de tormenta tropical", "Tropical Storm Watch": "Vigilancia de tormenta tropical", "Hurricane Warning": "Alerta de huracán", "Hurricane Watch": "Vigilancia de huracán" };

// Promedio de las tres: media de cada número y, del cielo, el valor del medio
const mean = list => list.reduce((a, b) => a + b, 0) / list.length;
const middle = list => [...list].sort((a, b) => a - b)[list.length >> 1];
const blend = days => Object.fromEntries(Object.keys(days[0]).map(key => {
  const all = days.map(d => d[key]), one = key === "code" || key === "codes" ? middle : mean;
  return [key, Array.isArray(all[0]) ? all[0].map((_, i) => one(all.map(a => a[i]))) : one(all)];
}));

// Qué ponerse, por sensación térmica en °C
const wearOf = (feel, chance, white) => { const [art, words] = feel < 0 ? ["coat", "Abrigo grueso, gorro y guantes"] : feel < 8 ? ["coat", "Abrigo y bufanda"] : feel < 15 ? ["jacket", "Chaqueta"] : feel < 21 ? ["jacket", "Suéter ligero"] : feel < 28 ? ["tee", "Camiseta"] : ["tee", "Ropa fresca y gorra"];
  return { art, words, extra: chance >= 40 ? (white ? "botas" : "paraguas") : "" }; };
const momentsOf = d => [["Mañana", 6], ["Tarde", 12], ["Noche", 18]].map(([name, from]) => {
  const part = key => d[key].slice(from, from + 6), feel = mean(part("feels")), chance = Math.max(...part("chances"));
  return { name, feel, chance, ...wearOf(feel, chance, part("codes").some(isWhite)) };
});

const ART = {
  rain: [["l", "M50 12V50", SOFT, 3], ["p", "M12 40Q14 6 50 6Q86 6 88 40Q78 32 69 40Q59 32 50 40Q41 32 31 40Q22 32 12 40Z", "#D9DCE2"], ["p", "M37 38Q39 12 50 6Q61 12 63 38Q56 34 50 40Q44 34 37 38Z", GOLD], ["p", "M26 98Q26 70 50 70Q74 70 74 98Z", GOLD], ["l", "M50 78V98", "#B98F48", 2],
    ["c", 35, 49, 9, "#8FBF7F"], ["c", 65, 49, 9, "#8FBF7F"], ["p", "M24 63a26 17 0 1 0 52 0a26 17 0 1 0-52 0Z", "#8FBF7F"], ["c", 35, 48, 5.6, "#FFFFFF"], ["c", 65, 48, 5.6, "#FFFFFF"], ["c", 36, 49, 2.8, "#16181C"], ["c", 64, 49, 2.8, "#16181C"], ["l", "M39 66Q50 74 61 66", "#2F4A2B", 2.4], ["c", 31, 65, 3.4, "#E8A48F"], ["c", 69, 65, 3.4, "#E8A48F"]],
  snow: [["p", "M30 96L46 88V96ZM70 96L54 88V96Z", "#E2A24E"], ["p", "M50 18C72 18 80 42 80 66C80 86 68 94 50 94C32 94 20 86 20 66C20 42 28 18 50 18Z", "#5A5F6A"], ["p", "M50 42C64 42 69 56 69 70C69 84 61 90 50 90C39 90 31 84 31 70C31 56 36 42 50 42Z", "#F6F7F9"], ["c", 40, 37, 5.4, "#FFFFFF"], ["c", 60, 37, 5.4, "#FFFFFF"], ["c", 41, 38, 2.7, "#16181C"], ["c", 59, 38, 2.7, "#16181C"], ["p", "M44 42H56L50 50Z", "#F0B45A"],
    ["l", "M27 56Q50 67 73 56", "#C9574B", 8], ["l", "M62 61L66 78", "#C9574B", 8], ["p", "M28 27Q30 5 50 5Q70 5 72 27Q50 19 28 27Z", GOLD], ["l", "M29 27Q50 19 71 27", "#FFFFFF", 6], ["c", 50, 5, 5, "#FFFFFF"]],
  sun: [["l", "M41 88V96M59 88V96", "#E08A4B", 4], ["c", 50, 59, 31, GOLD], ["p", "M18 58Q8 66 15 76Q22 74 24 68ZM82 58Q92 66 85 76Q78 74 76 68Z", "#E4B663"], ["p", "M25 46H75V51Q73 63 62 63Q54 63 52 53H48Q46 63 38 63Q27 63 25 51Z", "#1B1C20"], ["l", "M31 50L35 56M57 50L61 56", "#8D929C", 2], ["p", "M44 65H56L50 73Z", "#E08A4B"], ["p", "M34 32Q36 10 50 10Q64 10 66 32Z", "#EFE3C6"], ["l", "M35 28Q50 32 65 28", "#C9574B", 5], ["p", "M14 34Q50 22 86 34Q50 44 14 34Z", "#EFE3C6"]],
  cloud: [["l", "M40 74V94M60 74V94", "#6A6E78", 6], ["c", 27, 52, 14, "#D9DCE2"], ["c", 40, 37, 16, "#D9DCE2"], ["c", 60, 36, 16, "#D9DCE2"], ["c", 74, 52, 14, "#D9DCE2"], ["c", 62, 68, 15, "#D9DCE2"], ["c", 38, 68, 15, "#D9DCE2"], ["c", 50, 54, 20, "#D9DCE2"], ["p", "M36 50L24 46Q26 56 37 56ZM64 50L76 46Q74 56 63 56Z", "#6A6E78"], ["p", "M36 54a14 17 0 1 0 28 0a14 17 0 1 0-28 0Z", "#6A6E78"], ["c", 50, 37, 8, "#EDEFF2"], ["c", 44, 52, 3.6, "#FFFFFF"], ["c", 56, 52, 3.6, "#FFFFFF"], ["c", 44.6, 52.6, 1.8, "#16181C"], ["c", 55.4, 52.6, 1.8, "#16181C"], ["l", "M46 62Q50 65 54 62", "#EDEFF2", 1.8]],
};
const mascotOf = c => (isWhite(c) ? "snow" : isWet(c) ? "rain" : c <= 2 ? "sun" : "cloud");
const MASCOTS = { snow: "Pingüino con gorro y bufanda", rain: "Ranita con impermeable y paraguas", sun: "Pollito con gafas de sol", cloud: "Ovejita de nube" };
const CLOTHES = { coat: "M8 3L12 5L16 3L21 7L20 14L17.6 13.6V22H6.4V13.6L4 14L3 7Z", jacket: "M8 3L12 6L16 3L21 7L20 16L17.4 15.6V18H6.6V15.6L4 16L3 7Z", tee: "M8 3Q12 7 16 3L22 7L19.6 11.4L17 10V20H7V10L4.4 11.4L2 7Z" };
const SKY = { low: "M5 17.4C3.3 17.4 2 16.1 2 14.4C2 12.9 3.1 11.6 4.6 11.4C5.3 9.6 7 8.4 9 8.4C11.4 8.4 13.3 10.1 13.7 12.4C14.9 12.7 15.8 13.7 15.8 14.9C15.8 16.3 14.7 17.4 13.3 17.4Z", mid: "M5.6 15.6C3.7 15.6 2.2 14.1 2.2 12.2C2.2 10.5 3.5 9 5.2 8.8C6 6.4 7.9 4.6 10.2 4.6C12.9 4.6 15.1 6.8 15.5 9.6C16.9 9.9 17.8 11.2 17.8 12.6C17.8 14.3 16.6 15.6 15 15.6Z", high: "M5.6 12.4C3.7 12.4 2.2 10.9 2.2 9C2.2 7.3 3.5 5.8 5.2 5.6C6 3.6 7.9 2.2 10.2 2.2C12.9 2.2 15.1 4.2 15.5 6.8C16.9 7.1 17.8 8.2 17.8 9.6C17.8 11.2 16.6 12.4 15 12.4Z",
  rain: "M6.4 14.6L5.4 17.8M10.4 14.6L9.4 17.8M14.4 14.6L13.4 17.8", drizzle: "M6 14.8L5.7 15.8M10 16.6L9.7 17.6M14 14.8L13.7 15.8", snow: "M6 15.2L6 15.3M10 15.2L10 15.3M14 15.2L14 15.3M8 17.8L8 17.9M12 17.8L12 17.9", fog: "M4 14.9L14 14.9M6 17.6L16 17.6", storm: "M10.8 13.2L7.6 16.6L9.8 16.6L9 19.4L12.6 15.6L10.2 15.6Z" };

