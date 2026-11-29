import rivers from "./rivers.json";

/**
 * Where everything sits on the real map, as [longitude, latitude].
 * Cities use the commonly accepted archaeological site. Regions, borders and
 * routes are approximate reconstructions, not surveyed boundaries.
 */
export type LngLat = [number, number];
export type ColorName =
  | "ink" | "earth" | "amber" | "blue" | "green" | "greenDeep" | "teal"
  | "purple" | "purpleDeep" | "red" | "rust" | "magenta" | "pink" | "lime"
  | "sky" | "coral" | "water";
export type Dash = "solid" | "dashed" | "dotted";

export interface Shape {
  color: ColorName;
  /** Marker drawn at a single spot. */
  point?: LngLat;
  marker?: "city" | "major" | "altar" | "peak" | "none";
  polygons?: LngLat[][];
  fill?: number;
  lines?: LngLat[][];
  dash?: Dash;
  /** Label text; omitted entries are labelled along their line. */
  label?: string;
  labelAt?: LngLat;
  /** Lowest zoom at which the label is drawn. */
  minZoom?: number;
  /** Set when scholars disagree or the site is unknown. */
  uncertain?: string;
}

const city = (lng: number, lat: number, label: string, extra: Partial<Shape> = {}): Shape => ({
  color: "ink", point: [lng, lat], marker: "city", label, ...extra,
});
const region = (color: ColorName, label: string, labelAt: LngLat, polygon: LngLat[], extra: Partial<Shape> = {}): Shape => ({
  color, label, labelAt, polygons: [polygon], fill: 0.1, dash: "dashed", ...extra,
});
const waterLabel = (lng: number, lat: number, label: string, minZoom = 0): Shape => ({
  color: "water", point: [lng, lat], marker: "none", label, minZoom,
});
const peak = (lng: number, lat: number, label: string, extra: Partial<Shape> = {}): Shape => ({
  color: "earth", point: [lng, lat], marker: "peak", label, ...extra,
});

// Coast of the Levant from the brook of Egypt (El-Arish) north to Arwad.
const coast: LngLat[] = [
  [33.8, 31.14], [34.22, 31.32], [34.46, 31.56], [34.63, 31.83], [34.75, 32.06],
  [34.88, 32.5], [34.96, 32.83], [35.06, 32.93], [35.2, 33.27], [35.37, 33.56],
  [35.47, 33.9], [35.64, 34.12], [35.82, 34.45], [35.87, 34.89],
];
const syrian: LngLat[] = [[37.0, 33.6], [39.0, 34.9], [40.6, 34.2], [42.6, 33.2], [43.4, 31.8], [42.0, 30.6], [38.8, 31.2], [37.2, 32.0]];
const arabian: LngLat[] = [[36.6, 29.6], [38.8, 31.0], [42.0, 30.4], [44.6, 29.0], [44.0, 26.2], [40.0, 25.2], [37.6, 26.6], [36.0, 28.2]];

const UR: LngLat = [46.103, 30.963];
const BABYLON: LngLat = [44.421, 32.536];
const HARAN: LngLat = [39.031, 36.865];
const DAMASCUS: LngLat = [36.306, 33.512];
const SHECHEM: LngLat = [35.282, 32.214];
const BETHEL: LngLat = [35.238, 31.928];
const HEBRON: LngLat = [35.111, 31.525];
const BEERSHEBA: LngLat = [34.841, 31.245];
const GERAR: LngLat = [34.607, 31.382];
const BLR: LngLat = [34.37, 30.7];
const PENIEL: LngLat = [35.692, 32.186];
const MAHANAIM: LngLat = [35.687, 32.185];
const SUCCOTH: LngLat = [35.621, 32.196];
const GOSHEN: LngLat = [31.85, 30.65];

export const SHAPES: Record<string, Shape> = {
  // Abraham's family
  hebron: city(...HEBRON, "Hebron (Machpelah)", { color: "pink", marker: "major" }),
  blr: city(...BLR, "Beer-lahai-roi", { color: "lime", marker: "major", uncertain: "The well's site is uncertain; it lay “between Kadesh and Bered” (Gen 16:14)." }),
  keturah: {
    color: "sky", point: [38.0, 31.0], marker: "major", label: "East country",
    lines: [[[35.6, 31.2], [36.6, 31.1], [37.8, 31.0]]], dash: "solid",
    uncertain: "“The east country” is a direction, not a fixed site.",
  },
  midian: region("blue", "Midian", [35.75, 28.1], [[35.0, 29.4], [36.2, 29.2], [36.9, 28.0], [36.4, 26.9], [35.4, 27.6], [34.75, 28.1]], { fill: 0.08 }),
  ishmael: {
    color: "coral", point: [34.4, 29.9], marker: "major", label: "Paran",
    polygons: [[[33.6, 30.3], [34.5, 30.5], [34.9, 29.9], [34.6, 29.35], [33.8, 29.3], [33.3, 29.8]]], fill: 0.06, dash: "dashed",
    uncertain: "Paran is a wilderness whose limits are not known exactly.",
  },
  "ishmael-range": {
    color: "red", lines: [[[32.8, 30.5], [34.2, 29.9], [36.4, 28.8], [39.5, 27.6]]], dash: "dashed",
    label: "toward Havilah", labelAt: [38.6, 27.4], uncertain: "Havilah's location is debated; Arabia is the usual view.",
  },

  // Journeys
  "j-abraham": {
    color: "ink", dash: "solid", label: "Abraham",
    lines: [
      [UR, [45.2, 31.5], BABYLON, [43.6, 33.5], [42.0, 34.4], [40.5, 35.1], [39.4, 35.95], HARAN, [38.2, 36.3], [37.15, 36.2], [36.75, 35.13], DAMASCUS, [35.9, 32.9], [35.55, 32.5], SHECHEM, BETHEL, [35.0, 31.2], [34.4, 30.75], [33.0, 30.6], GOSHEN],
      [GOSHEN, [33.1, 30.75], [34.5, 30.9], BETHEL, HEBRON, [34.6, 30.8], GERAR, BEERSHEBA, HEBRON],
    ],
  },
  "j-isaac": { color: "green", dash: "dotted", label: "Isaac", lines: [[BLR, GERAR, [34.7, 31.33], BEERSHEBA, HEBRON]] },
  "j-jacob": {
    color: "purple", dash: "dashed", label: "Jacob",
    lines: [
      [BEERSHEBA, [35.05, 31.45], BETHEL, [35.35, 32.4], [35.75, 32.8], [36.4, 33.6], [36.85, 35.0], [37.3, 36.2], [38.2, 36.65], HARAN],
      [HARAN, [38.4, 36.2], [37.4, 35.0], [36.6, 33.3], [35.95, 32.5], MAHANAIM, PENIEL, SUCCOTH, SHECHEM, BETHEL, HEBRON, BEERSHEBA, [34.0, 30.9], GOSHEN],
    ],
  },

  // Promised land and kingdoms
  gen15: region("green", "Land promised to Abram", [37.2, 34.5], [
    ...coast, [35.9, 35.8], [36.2, 36.7], [37.9, 37.1], [38.2, 36.2], [39.0, 35.95], [40.1, 35.3], [40.9, 34.45], [39.2, 33.2], [37.2, 32.0], [36.2, 30.8], [35.1, 29.6], [34.4, 30.4], [33.8, 31.14],
  ], { fill: 0.14, uncertain: "The promise names only the two rivers; the eastern line here is a reconstruction." }),
  num34: region("greenDeep", "Canaan's borders", [36.2, 34.2], [
    ...coast.slice(0, 13), [36.4, 34.5], [37.2, 34.3], [36.9, 33.6], [36.0, 32.9], [35.64, 32.75], [35.56, 32.1], [35.55, 31.75], [35.45, 31.1], [35.3, 30.9], [34.5, 30.55], [33.9, 30.8], [33.8, 31.14],
  ], { fill: 0.16, dash: "solid", minZoom: 5, uncertain: "Several northern landmarks of Numbers 34 are debated." }),
  united: region("teal", "United Israel", [35.9, 32.75], [
    [34.3, 31.2], [34.7, 31.5], [34.8, 31.8], [34.75, 32.06], [34.88, 32.5], [34.96, 32.83], [35.1, 33.1], [35.65, 33.3], [36.1, 33.0], [36.2, 32.4], [35.95, 31.8], [35.85, 31.3], [35.5, 31.2], [35.4, 30.8], [34.6, 30.7],
  ], { fill: 0.05, dash: "solid", minZoom: 6 }),
  israel: region("teal", "Israel", [35.3, 32.5], [
    [34.8, 31.95], [34.75, 32.06], [34.88, 32.5], [34.96, 32.83], [35.1, 33.1], [35.65, 33.3], [36.0, 33.0], [36.0, 32.4], [35.85, 31.9], [35.85, 31.5], [35.57, 31.6], [35.54, 31.86], [35.2, 31.86],
  ], { fill: 0.26, dash: "solid", minZoom: 6 }),
  judah: region("purpleDeep", "Judah", [35.05, 31.1], [
    [34.8, 31.95], [35.2, 31.86], [35.54, 31.86], [35.48, 31.5], [35.4, 31.1], [35.2, 30.9], [34.6, 30.9], [34.5, 31.2], [34.75, 31.5],
  ], { fill: 0.26, dash: "solid", minZoom: 6 }),
  border: { color: "ink", dash: "solid", lines: [[[34.8, 31.95], [35.2, 31.86], [35.54, 31.86]]], label: "Frontier", minZoom: 8 },

  // Peoples and empires
  philistia: region("purple", "Philistia", [34.52, 31.64], [[34.22, 31.32], [34.46, 31.56], [34.63, 31.83], [34.72, 31.98], [34.9, 31.85], [34.82, 31.6], [34.55, 31.3]], { minZoom: 7 }),
  assyria: region("amber", "Assyria", [42.9, 36.0], [[41.4, 36.6], [42.4, 37.3], [43.6, 37.2], [44.6, 36.4], [44.4, 35.3], [43.4, 34.8], [42.4, 35.3]]),
  babylonia: region("rust", "Babylonia", [45.2, 32.1], [[43.6, 33.5], [44.6, 33.8], [46.2, 32.8], [47.6, 31.4], [46.6, 30.5], [45.2, 31.0], [44.0, 32.2]]),
  hittite: region("magenta", "Hittite Empire", [34.2, 38.9], [
    [29.8, 38.6], [31.2, 40.0], [33.5, 41.0], [36.0, 40.8], [38.0, 39.8], [38.9, 38.4], [38.6, 36.9], [38.0, 35.8], [37.0, 34.8], [35.9, 34.8], [35.8, 35.9], [36.1, 36.7], [34.6, 36.8], [32.6, 36.3], [30.6, 37.0],
  ], { fill: 0.12 }),
  neohittite: region("magenta", "Neo-Hittite kingdoms", [37.3, 37.4], [[36.2, 35.0], [37.2, 34.8], [38.3, 36.0], [38.9, 37.3], [38.5, 38.4], [37.0, 38.0], [36.1, 36.9], [36.0, 35.9]], { fill: 0.06 }),
  "hittites-hebron": { color: "magenta", point: [35.14, 31.55], marker: "none", label: "Hittites (sons of Heth)", minZoom: 8 },

  // Cities
  jerusalem: city(35.235, 31.778, "Jerusalem", { marker: "major" }),
  beersheba: city(...BEERSHEBA, "Beersheba"),
  gerar: city(...GERAR, "Gerar", { minZoom: 6, uncertain: "Usually identified with Tel Haror." }),
  kadesh: city(34.422, 30.648, "Kadesh", { uncertain: "Usually identified with Ein el-Qudeirat." }),
  gaza: city(34.466, 31.504, "Gaza"),
  bethel: city(...BETHEL, "Bethel (Luz)", { minZoom: 6 }),
  shechem: city(...SHECHEM, "Shechem", { minZoom: 6 }),
  mahanaim: city(...MAHANAIM, "Mahanaim", { minZoom: 7, uncertain: "Site debated; often placed at Telul edh-Dhahab on the Jabbok." }),
  peniel: city(...PENIEL, "Peniel", { minZoom: 7, uncertain: "Site debated; often placed at Telul edh-Dhahab on the Jabbok." }),
  succoth: city(...SUCCOTH, "Succoth", { minZoom: 7, uncertain: "Usually identified with Tell Deir Alla." }),
  "el-elohe-israel": city(35.286, 32.209, "El-Elohe-Israel", { color: "rust", marker: "altar", minZoom: 8, uncertain: "The altar's exact spot near Shechem is unknown." }),
  samaria: city(35.19, 32.276, "Samaria", { minZoom: 6 }),
  dan: city(35.652, 33.249, "Dan"),
  damascus: city(...DAMASCUS, "Damascus"),
  haran: city(...HARAN, "Haran"),
  carchemish: city(38.016, 36.83, "Carchemish"),
  hamath: city(36.75, 35.135, "Hamath"),
  hattusa: city(34.615, 40.02, "Hattusa"),
  nineveh: city(43.153, 36.359, "Nineveh"),
  ashur: city(43.263, 35.457, "Ashur"),
  babylon: city(...BABYLON, "Babylon"),
  ur: city(...UR, "Ur", { uncertain: "Usually Tell el-Muqayyar; some argue for a northern Ur." }),

  // Gospels
  nazareth: city(35.303, 32.7, "Nazareth"),
  capernaum: city(35.575, 32.881, "Capernaum", { minZoom: 6 }),
  bethsaida: city(35.631, 32.91, "Bethsaida", { minZoom: 7, uncertain: "Either et-Tell, shown here, or el-Araj on the shore." }),
  chorazin: city(35.564, 32.911, "Chorazin", { minZoom: 8 }),
  cana: city(35.303, 32.822, "Cana", { minZoom: 7, uncertain: "Khirbet Qana, shown here, and Kafr Kanna are both proposed." }),
  nain: city(35.346, 32.631, "Nain", { minZoom: 7 }),
  magdala: city(35.516, 32.825, "Magdala", { minZoom: 8, uncertain: "Magadan and Dalmanutha are usually taken as the same shore." }),
  gennesaret: city(35.525, 32.852, "Gennesaret", { minZoom: 8 }),
  tiberias: city(35.54, 32.768, "Tiberias", { minZoom: 8 }),
  gerasenes: city(35.65, 32.826, "Gerasenes", { minZoom: 8, uncertain: "Shown at Kursi, the traditional site; manuscripts name Gerasa, Gadara or Gergesa." }),
  "caesarea-philippi": city(35.694, 33.249, "Caesarea Philippi", { minZoom: 6 }),
  tyre: city(35.194, 33.271, "Tyre"),
  sidon: city(35.371, 33.561, "Sidon"),
  zarephath: city(35.295, 33.457, "Zarephath", { minZoom: 7 }),
  sychar: city(35.29, 32.219, "Sychar", { minZoom: 8, uncertain: "Usually identified with Askar, near Jacob's well." }),
  aenon: city(35.545, 32.385, "Aenon", { minZoom: 7, uncertain: "Site debated." }),
  "bethany-beyond": city(35.55, 31.837, "Bethany beyond the Jordan", { minZoom: 7, uncertain: "Shown at al-Maghtas, the traditional site." }),
  jericho: city(35.435, 31.852, "Jericho", { minZoom: 6, uncertain: "Shown at the Herodian town; the Old Testament city is about 2 km away at Tell es-Sultan." }),
  bethlehem: city(35.202, 31.705, "Bethlehem", { marker: "major", minZoom: 6 }),
  ephraim: city(35.3, 31.954, "Ephraim", { minZoom: 8, uncertain: "Usually identified with Taybeh." }),
  arimathea: city(35.021, 32.029, "Arimathea", { minZoom: 8, uncertain: "Often placed at Rentis; site debated." }),
  emmaus: city(35.136, 31.839, "Emmaus", { minZoom: 8, uncertain: "Several sites are proposed; el-Qubeibeh, shown here, fits Luke's distance." }),
  ramah: city(35.233, 31.853, "Ramah", { minZoom: 8 }),
  sodom: city(35.527, 31.254, "Sodom and Gomorrah", { minZoom: 7, uncertain: "Sites unknown; shown near Bab edh-Dhra, one proposal." }),
  bethany: city(35.256, 31.771, "Bethany", { minZoom: 10 }),
  bethphage: city(35.25, 31.777, "Bethphage", { minZoom: 11, uncertain: "On the Mount of Olives; exact site uncertain." }),
  olives: peak(35.245, 31.779, "Mount of Olives", { minZoom: 10 }),
  gethsemane: city(35.24, 31.779, "Gethsemane", { minZoom: 11, uncertain: "The traditional site at the foot of the Mount of Olives." }),
  kidron: { color: "blue", dash: "dashed", label: "Kidron valley", minZoom: 11, lines: [[[35.2385, 31.7855], [35.2383, 31.78], [35.2376, 31.775], [35.2362, 31.77]]] },
  golgotha: city(35.23, 31.778, "Golgotha", { color: "rust", marker: "major", minZoom: 11, uncertain: "Shown at the Church of the Holy Sepulchre, the traditional site." }),
  siloam: city(35.235, 31.771, "Pool of Siloam", { minZoom: 12 }),
  bethesda: city(35.236, 31.781, "Pool of Bethesda", { minZoom: 12 }),
  "field-of-blood": city(35.233, 31.768, "Field of Blood", { minZoom: 12, uncertain: "The traditional site in the Hinnom valley." }),
  "galilee-region": region("green", "Galilee", [35.3, 32.85], [[35.1, 33.05], [35.45, 33.1], [35.64, 33.05], [35.62, 32.7], [35.5, 32.55], [35.25, 32.55], [35.05, 32.7], [35.1, 32.9]], { minZoom: 6 }),
  "samaria-region": region("amber", "Samaria", [35.15, 32.35], [[34.9, 32.45], [35.25, 32.55], [35.5, 32.5], [35.5, 32.02], [35.2, 31.98], [35.0, 32.06]], { minZoom: 6 }),
  judea: region("purpleDeep", "Judea", [35.0, 31.6], [[34.75, 31.95], [35.0, 32.06], [35.2, 31.98], [35.5, 32.02], [35.5, 31.5], [35.4, 31.35], [34.9, 31.4], [34.65, 31.6]], { minZoom: 6 }),
  "judean-wilderness": region("amber", "Wilderness of Judea", [35.34, 31.6], [[35.27, 31.8], [35.44, 31.83], [35.45, 31.6], [35.38, 31.35], [35.22, 31.4]], { minZoom: 8 }),
  perea: region("rust", "Perea", [35.72, 31.95], [[35.54, 32.35], [35.75, 32.35], [35.85, 32.0], [35.85, 31.6], [35.6, 31.5], [35.54, 31.8]], { minZoom: 6 }),
  decapolis: region("magenta", "Decapolis", [35.95, 32.5], [[35.65, 32.8], [36.1, 32.75], [36.3, 32.3], [36.0, 32.0], [35.88, 32.1], [35.75, 32.4], [35.55, 32.4], [35.5, 32.55], [35.64, 32.65]], { minZoom: 6 }),
  idumea: region("red", "Idumea", [34.95, 31.22], [[34.6, 31.55], [34.9, 31.4], [35.4, 31.35], [35.3, 31.1], [34.7, 31.05]], { minZoom: 6 }),
  iturea: region("teal", "Iturea and Trachonitis", [36.2, 33.05], [[35.7, 33.0], [35.9, 33.4], [36.4, 33.3], [36.6, 32.9], [36.2, 32.8], [35.8, 32.85]], { minZoom: 6, uncertain: "Borders of Philip's territories are approximate." }),
  abilene: region("teal", "Abilene", [36.15, 33.6], [[35.95, 33.5], [36.2, 33.75], [36.35, 33.65], [36.1, 33.45]], { minZoom: 7 }),
  syria: region("earth", "Syria", [37.0, 35.4], [[35.9, 34.6], [36.0, 35.9], [36.3, 36.7], [38.0, 36.8], [38.0, 35.0], [37.0, 33.8], [36.4, 33.4], [36.0, 34.0]]),
  zebulun: region("sky", "Zebulun and Naphtali", [35.45, 32.95], [[35.15, 32.8], [35.4, 33.2], [35.62, 33.2], [35.6, 32.85], [35.5, 32.65], [35.2, 32.65]], { minZoom: 8, uncertain: "Tribal borders are approximate." }),

  // Lands and regions
  egypt: region("earth", "Egypt", [30.9, 29.2], [[30.0, 31.3], [31.2, 31.55], [32.3, 31.2], [32.2, 30.2], [31.6, 29.6], [31.3, 28.2], [32.0, 26.9], [33.0, 26.2], [32.9, 24.6], [32.5, 24.6], [32.4, 25.6], [31.3, 26.5], [30.5, 28.2], [30.6, 29.8]]),
  sinai: region("earth", "Sinai", [33.7, 29.5], [[32.5, 31.0], [34.2, 31.3], [34.9, 29.5], [34.3, 27.75], [33.2, 28.5], [32.6, 29.9]]),
  negev: region("earth", "Negev", [34.85, 30.75], [[34.3, 31.32], [35.35, 31.3], [35.4, 30.6], [35.0, 29.6], [34.25, 30.4]], { minZoom: 6 }),
  shur: region("earth", "Shur", [32.95, 30.55], [[32.5, 30.95], [33.4, 30.95], [33.5, 30.3], [32.7, 30.1]], { minZoom: 6 }),
  canaan: region("earth", "Canaan", [35.0, 32.3], [...coast.slice(1, 10), [35.6, 33.3], [35.62, 32.8], [35.56, 32.1], [35.5, 31.7], [35.38, 31.1], [34.5, 31.2]]),
  gilead: region("earth", "Gilead", [35.95, 32.35], [[35.58, 32.65], [36.0, 32.7], [36.2, 32.4], [36.0, 32.05], [35.58, 31.95]], { minZoom: 6 }),
  ammon: region("earth", "Ammon", [36.15, 31.9], [[35.85, 32.1], [36.2, 32.3], [36.5, 32.0], [36.3, 31.6], [35.9, 31.65]], { minZoom: 6 }),
  moab: region("earth", "Moab", [35.85, 31.3], [[35.58, 31.75], [35.95, 31.75], [36.2, 31.4], [36.0, 30.95], [35.55, 30.95]], { minZoom: 6 }),
  edom: region("earth", "Edom", [35.6, 30.45], [[35.45, 30.95], [36.0, 30.95], [35.9, 30.2], [35.5, 29.6], [35.05, 29.6], [35.25, 30.3]], { minZoom: 6 }),
  aram: region("earth", "Aram", [36.9, 33.9], [[35.9, 33.3], [36.3, 34.3], [36.8, 35.0], [37.8, 34.8], [37.6, 33.8], [36.9, 33.0]]),
  paddan: region("teal", "Paddan-aram", [39.4, 37.2], [[38.2, 37.3], [39.2, 37.6], [40.6, 37.2], [40.6, 36.4], [39.4, 36.0], [38.4, 36.4]], { fill: 0.14 }),
  anatolia: region("earth", "Anatolia", [31.8, 38.3], [[27.3, 37.1], [26.6, 39.2], [29.2, 40.9], [32.5, 41.8], [36.2, 41.4], [39.5, 40.8], [39.2, 38.4], [36.6, 37.0], [34.4, 36.6], [32.4, 36.2], [30.6, 36.6]]),
  cyprus: { color: "earth", point: [33.1, 35.0], marker: "none", label: "Cyprus" },

  // Water
  med: waterLabel(31.8, 33.3, "Mediterranean Sea"),
  redsea: waterLabel(36.2, 25.4, "Red Sea"),
  suez: waterLabel(33.0, 28.75, "Gulf of Suez", 5),
  aqaba: waterLabel(34.72, 28.8, "Gulf of Aqaba", 5),
  deadsea: waterLabel(35.48, 31.52, "Dead Sea", 6),
  galilee: waterLabel(35.59, 32.82, "Sea of Galilee", 6),
  nile: { color: "blue", dash: "solid", label: "Nile", lines: rivers.nile as LngLat[][] },
  jordan: { color: "blue", dash: "solid", label: "Jordan", lines: rivers.jordan as LngLat[][], minZoom: 6 },
  euphrates: { color: "blue", dash: "solid", label: "Euphrates", lines: rivers.euphrates as LngLat[][] },
  tigris: { color: "blue", dash: "solid", label: "Tigris", lines: rivers.tigris as LngLat[][] },
  wadi: { color: "blue", dash: "dashed", label: "Valley of Gerar", minZoom: 8, lines: [[[34.85, 31.4], [34.72, 31.36], [34.61, 31.37], [34.5, 31.41], [34.38, 31.46]]] },

  // Terrain
  desert: { color: "amber", fill: 0.16, label: "Wilderness", labelAt: [33.6, 30.2], minZoom: 6, polygons: [syrian, arabian, [[32.7, 30.9], [34.3, 30.9], [34.8, 29.6], [34.2, 28.1], [33.3, 28.7], [32.7, 29.9]], [[26.0, 30.2], [29.6, 30.2], [30.2, 28.0], [31.8, 26.2], [31.8, 24.0], [26.0, 24.0]]] },
  syrian: { color: "amber", fill: 0.18, label: "Syrian desert", labelAt: [40.0, 33.0], polygons: [syrian] },
  arabian: { color: "amber", fill: 0.18, label: "Arabian desert", labelAt: [40.3, 28.4], polygons: [arabian] },
  taurus: peak(33.6, 37.0, "Taurus"),
  zagros: peak(46.3, 35.0, "Zagros"),
  hermon: peak(35.857, 33.416, "Mt Hermon"),
  hills: peak(35.27, 32.02, "Hill country", { minZoom: 7 }),
  seir: peak(35.45, 30.3, "Mt Seir", { minZoom: 6 }),
  "mt-sinai": peak(33.975, 28.539, "Mt Sinai", { uncertain: "The traditional site, Jebel Musa; other locations have been proposed." }),
};
