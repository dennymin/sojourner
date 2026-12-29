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

// Joshua
const SHITTIM: LngLat = [35.673, 31.84];
const GILGAL: LngLat = [35.48, 31.87];
const OLD_JERICHO: LngLat = [35.444, 31.871];
const AI: LngLat = [35.262, 31.917];
const EBAL: LngLat = [35.273, 32.233];
const GIBEON: LngLat = [35.185, 31.847];
const BETH_HORON: LngLat = [35.125, 31.886];
const AZEKAH: LngLat = [34.936, 31.7];
const MAKKEDAH: LngLat = [34.95, 31.62];
const LIBNAH: LngLat = [34.87, 31.62];
const LACHISH: LngLat = [34.849, 31.565];
const EGLON: LngLat = [34.928, 31.468];
const DEBIR: LngLat = [35.01, 31.46];
const MEROM: LngLat = [35.42, 32.99];
const HAZOR: LngLat = [35.568, 33.017];

// Acts
const JERUSALEM: LngLat = [35.235, 31.778];
const CAESAREA: LngLat = [34.891, 32.5];
const ANTIOCH: LngLat = [36.161, 36.202];
const SELEUCIA: LngLat = [35.925, 36.122];
const TARSUS: LngLat = [34.893, 36.917];
const SALAMIS: LngLat = [33.901, 35.184];
const PAPHOS: LngLat = [32.411, 34.757];
const PERGA: LngLat = [30.854, 36.961];
const ATTALIA: LngLat = [30.704, 36.886];
const PISIDIAN_ANTIOCH: LngLat = [31.189, 38.306];
const ICONIUM: LngLat = [32.485, 37.871];
const LYSTRA: LngLat = [32.33, 37.58];
const DERBE: LngLat = [33.36, 37.35];
const TROAS: LngLat = [26.155, 39.752];
const NEAPOLIS: LngLat = [24.41, 40.937];
const PHILIPPI: LngLat = [24.287, 41.013];
const AMPHIPOLIS: LngLat = [23.845, 40.82];
const APOLLONIA: LngLat = [23.47, 40.63];
const THESSALONICA: LngLat = [22.944, 40.64];
const BEREA: LngLat = [22.203, 40.524];
const ATHENS: LngLat = [23.727, 37.972];
const CORINTH: LngLat = [22.88, 37.906];
const CENCHREAE: LngLat = [22.992, 37.884];
const EPHESUS: LngLat = [27.341, 37.939];
const ASSOS: LngLat = [26.336, 39.49];
const MITYLENE: LngLat = [26.555, 39.11];
const MILETUS: LngLat = [27.278, 37.531];
const PATARA: LngLat = [29.317, 36.264];
const MYRA: LngLat = [29.985, 36.259];
const CNIDUS: LngLat = [27.374, 36.686];
const TYRE: LngLat = [35.194, 33.271];
const SIDON: LngLat = [35.371, 33.561];
const PTOLEMAIS: LngLat = [35.07, 32.925];
const FAIR_HAVENS: LngLat = [24.79, 34.93];
const MALTA: LngLat = [14.42, 35.88];
const SYRACUSE: LngLat = [15.29, 37.075];
const RHEGIUM: LngLat = [15.65, 38.11];
const PUTEOLI: LngLat = [14.12, 40.822];
const FORUM_APPIUS: LngLat = [13.08, 41.43];
const THREE_TAVERNS: LngLat = [12.82, 41.66];
const ROME: LngLat = [12.496, 41.903];
// Overland legs between Antioch and the cities of Galatia, through the Syrian and Cilician gates.
const toGalatia: LngLat[] = [ANTIOCH, [36.2, 36.55], [36.0, 36.85], TARSUS, [34.75, 37.3], [34.0, 37.4], DERBE, LYSTRA, ICONIUM];
// By sea from Ephesus round Rhodes and south of Cyprus to the coast of Judea and Syria.
const aegeanToLevant: LngLat[] = [[27.1, 37.5], [27.45, 36.9], [28.45, 36.3], [29.5, 35.8], [32.0, 34.4], [33.5, 34.3]];
// Macedonia's road and back down to Athens by sea, east of Euboea.
const toAthens: LngLat[] = [BEREA, [22.6, 40.35], [22.95, 39.95], [23.75, 39.3], [24.3, 38.95], [24.75, 38.35], [24.45, 37.85], [24.05, 37.55], [23.6, 37.85], ATHENS];

// Judges and Ruth
const HAROD: LngLat = [35.363, 32.55];
const ZORAH: LngLat = [34.987, 31.764];
const KIRIATH_JEARIM: LngLat = [35.1, 31.805];
const BETHLEHEM: LngLat = [35.202, 31.705];

// 1 Samuel
const EBENEZER: LngLat = [34.97, 32.105];
const ASHDOD: LngLat = [34.656, 31.754];
const GATH: LngLat = [34.846, 31.7];
const EKRON: LngLat = [34.851, 31.78];
const BETH_SHEMESH: LngLat = [34.975, 31.751];
const GIBEAH: LngLat = [35.231, 31.822];
const NOB: LngLat = [35.24, 31.795];
const ADULLAM: LngLat = [34.96, 31.65];
const KEILAH: LngLat = [34.99, 31.61];
const ZIPH: LngLat = [35.12, 31.48];
const MAON: LngLat = [35.13, 31.41];
const CARMEL_JUDAH: LngLat = [35.13, 31.425];
const EN_GEDI: LngLat = [35.39, 31.46];
const ZIKLAG: LngLat = [34.68, 31.38];

// 2 Samuel
const AROER: LngLat = [35.735, 31.471];
const DAN: LngLat = [35.652, 33.249];

// 1 Kings
const CHERITH: LngLat = [35.6, 32.33];
const ZAREPHATH: LngLat = [35.295, 33.457];
const JEZREEL: LngLat = [35.33, 32.557];
const ABEL_MEHOLAH: LngLat = [35.52, 32.35];
const HOREB: LngLat = [33.975, 28.539];

// 2 Kings
const RAMOTH_GILEAD: LngLat = [35.98, 32.45];
const SAMARIA: LngLat = [35.19, 32.276];
const RIBLAH: LngLat = [36.55, 34.45];
const GOZAN: LngLat = [40.04, 36.83];
const NINEVEH: LngLat = [43.153, 36.359];

// Ezra, Nehemiah and Esther
const SUSA: LngLat = [48.257, 32.19];

// Jeremiah
const TAHPANHES: LngLat = [32.17, 30.87];

// The twelve prophets
const JOPPA: LngLat = [34.752, 32.054];

// Letters and Revelation
const PATMOS: LngLat = [26.55, 37.32];
const SMYRNA: LngLat = [27.14, 38.42];
const PERGAMUM: LngLat = [27.18, 39.13];
const THYATIRA: LngLat = [27.84, 38.92];
const SARDIS: LngLat = [28.04, 38.49];
const PHILADELPHIA: LngLat = [28.52, 38.35];
const LAODICEA: LngLat = [29.11, 37.835];

// The Exodus and the wilderness
const KADESH: LngLat = [34.422, 30.648];
const RAMESES: LngLat = [31.83, 30.8];
const SUCCOTH_EGYPT: LngLat = [32.1, 30.55];
const MARAH: LngLat = [32.85, 29.42];
const ELIM: LngLat = [32.97, 29.25];
const REPHIDIM: LngLat = [33.63, 28.7];
const HAZEROTH: LngLat = [34.42, 28.89];
const MT_HOR: LngLat = [35.4, 30.32];
const DIBON: LngLat = [35.776, 31.5];
const NEBO: LngLat = [35.725, 31.768];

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
  "j-exodus": {
    color: "teal", dash: "solid", label: "The Exodus",
    uncertain: "The sea crossing and the route through Sinai are debated. The line follows the traditional route, across the lakes north of the Gulf of Suez to Jebel Musa.",
    lines: [[RAMESES, [31.95, 30.62], SUCCOTH_EGYPT, [32.3, 30.48], [32.38, 30.3], [32.55, 30.2], [32.68, 29.92], MARAH, ELIM, [33.1, 29.02], [33.2, 28.9], [33.42, 28.76], REPHIDIM, [33.85, 28.6], HOREB]],
  },
  "j-wilderness": {
    color: "coral", dash: "dashed", label: "The wilderness years",
    uncertain: "The camps of Numbers 33 are mostly unknown. The line follows Deuteronomy 2:8, around Edom by Elath; Numbers 33 instead names Punon in the Arabah.",
    lines: [
      [HOREB, [34.2, 28.75], HAZEROTH, [34.55, 29.4], [34.45, 30.1], KADESH],
      [KADESH, [34.9, 30.5], [35.2, 30.4], MT_HOR, [35.2, 30.0], [35.05, 29.7], [34.98, 29.55], [35.2, 29.75], [35.6, 29.9], [36.0, 30.3], [36.15, 30.85], [36.15, 31.2], [36.05, 31.45], DIBON, [35.78, 31.65], NEBO, SHITTIM],
    ],
  },
  "j-joshua": {
    color: "rust", dash: "dashed", label: "Joshua",
    lines: [[
      SHITTIM, [35.56, 31.85], GILGAL, OLD_JERICHO, GILGAL, AI, [35.25, 32.05], EBAL, [35.42, 32.0], GILGAL, GIBEON, BETH_HORON, AZEKAH, MAKKEDAH, LIBNAH, LACHISH, EGLON,
      HEBRON, DEBIR, [35.3, 31.6], GILGAL, [35.55, 32.3], [35.56, 32.7], [35.5, 32.88], MEROM, HAZOR,
    ]],
  },
  "j-gideon": {
    color: "green", dash: "dashed", label: "Gideon",
    lines: [[HAROD, [35.5, 32.45], [35.56, 32.3], SUCCOTH, PENIEL, [35.87, 32.0], [36.05, 31.95]]],
  },
  "j-danites": {
    color: "pink", dash: "dashed", label: "The Danites",
    lines: [[ZORAH, KIRIATH_JEARIM, [35.2, 31.95], [35.25, 32.12], [35.3, 32.4], [35.42, 32.68], [35.57, 32.95], [35.65, 33.2], [35.652, 33.249]]],
  },
  "j-naomi": {
    color: "coral", dash: "dotted", label: "Naomi and Ruth",
    lines: [[BETHLEHEM, [35.4, 31.8], [35.55, 31.83], [35.75, 31.72], [35.85, 31.45]], [[35.85, 31.45], [35.75, 31.72], [35.55, 31.83], [35.4, 31.8], BETHLEHEM]],
  },
  "j-ark": {
    color: "amber", dash: "dotted", label: "The ark",
    lines: [[EBENEZER, ASHDOD, GATH, EKRON, BETH_SHEMESH, KIRIATH_JEARIM, [35.17, 31.79], JERUSALEM]],
  },
  "j-david": {
    color: "purple", dash: "dashed", label: "David",
    lines: [[
      GIBEAH, [35.233, 31.853], NOB, GATH, ADULLAM, [35.25, 31.72], [35.5, 31.82], [35.75, 31.6], [35.75, 31.4],
      [35.75, 31.6], [35.5, 31.82], [35.25, 31.72], KEILAH, ZIPH, MAON, EN_GEDI, CARMEL_JUDAH, ZIPH, GATH, ZIKLAG,
    ]],
  },
  "j-absalom": {
    color: "purple", dash: "dotted", label: "David flees",
    lines: [
      [JERUSALEM, [35.244, 31.778], [35.3, 31.8], [35.45, 31.85], [35.55, 31.87], [35.6, 32.0], MAHANAIM],
      [MAHANAIM, [35.6, 32.0], [35.55, 31.87], GILGAL, [35.35, 31.83], JERUSALEM],
    ],
  },
  "j-census": {
    color: "earth", dash: "dashed", label: "The census",
    lines: [[
      JERUSALEM, [35.45, 31.83], [35.6, 31.75], AROER, [35.78, 31.95], [35.75, 32.3], [35.65, 32.7], [35.62, 33.0], DAN,
      SIDON, TYRE, [35.15, 32.9], [35.05, 32.6], [34.98, 32.2], [34.95, 31.8], BEERSHEBA, HEBRON, JERUSALEM,
    ]],
  },
  "j-elijah": {
    color: "rust", dash: "dashed", label: "Elijah",
    lines: [
      [CHERITH, [35.6, 32.8], [35.55, 33.1], ZAREPHATH, [35.2, 33.1], [35.09, 32.67], JEZREEL, [35.25, 32.2], [35.22, 31.8], BEERSHEBA, [34.6, 30.6], [34.4, 29.9], [34.1, 29.2], HOREB],
      [HOREB, [34.1, 29.2], [34.4, 29.9], [34.6, 30.6], [35.0, 31.3], [35.25, 31.75], [35.45, 32.0], ABEL_MEHOLAH],
    ],
  },
  "j-jehu": {
    color: "coral", dash: "dashed", label: "Jehu",
    lines: [[RAMOTH_GILEAD, [35.75, 32.48], [35.57, 32.5], JEZREEL, [35.25, 32.4], SAMARIA]],
  },
  "j-exile-israel": {
    color: "teal", dash: "dashed", label: "Israel’s exile",
    lines: [[
      SAMARIA, [35.4, 32.7], [35.62, 33.0], DAMASCUS, [36.7, 34.73], [36.75, 35.13], [37.15, 36.2], [38.0, 36.7], HARAN, GOZAN,
      [41.5, 36.5], NINEVEH, [45.0, 35.6], [46.8, 35.0], [48.5, 34.8],
    ]],
  },
  "j-exile-judah": {
    color: "purpleDeep", dash: "dashed", label: "Judah’s exile",
    lines: [[
      JERUSALEM, [35.3, 32.3], [35.55, 32.8], [35.75, 33.1], DAMASCUS, RIBLAH, [36.75, 35.13], [37.15, 36.2], [38.0, 36.3],
      [39.0, 35.95], [40.15, 34.75], [41.5, 34.4], [43.0, 33.4], BABYLON,
    ]],
  },
  "j-return": {
    color: "green", dash: "dashed", label: "Return from exile",
    lines: [
      [SUSA, [47.5, 32.5], [46.5, 32.6], [45.5, 32.6], BABYLON],
      [
        BABYLON, [43.0, 33.4], [41.5, 34.4], [40.15, 34.75], [39.0, 35.95], [38.0, 36.3], [37.15, 36.2], [36.75, 35.13],
        RIBLAH, DAMASCUS, [35.75, 33.1], [35.55, 32.8], [35.3, 32.3], JERUSALEM,
      ],
    ],
  },
  "j-jeremiah": {
    color: "magenta", dash: "dashed", label: "To Egypt",
    lines: [[[35.213, 31.886], [35.22, 31.78], [35.2, 31.72], [34.9, 31.4], [34.5, 31.2], [33.5, 31.0], [32.6, 31.0], TAHPANHES]],
  },
  "j-jonah": {
    color: "sky", dash: "dashed", label: "Jonah",
    lines: [
      [JOPPA, [34.2, 32.3], [33.3, 32.6], [34.3, 32.45], [34.87, 32.3]],
      [[34.87, 32.3], [35.0, 32.4], [35.3, 32.65], [35.62, 33.0], DAMASCUS, [36.7, 34.73], [37.15, 36.2], [38.0, 36.7], HARAN, GOZAN, [41.5, 36.5], NINEVEH],
    ],
  },
  "j-paul1": {
    color: "rust", dash: "solid", label: "Paul, first journey",
    lines: [[
      ANTIOCH, SELEUCIA, [35.0, 35.65], SALAMIS, [33.3, 35.0], PAPHOS, [31.5, 36.1], [31.0, 36.75], PERGA, [30.6, 37.6], PISIDIAN_ANTIOCH, ICONIUM, LYSTRA, DERBE,
      LYSTRA, ICONIUM, PISIDIAN_ANTIOCH, [30.6, 37.6], PERGA, ATTALIA, [31.3, 36.45], [32.8, 35.9], [34.5, 35.95], SELEUCIA, ANTIOCH,
    ]],
  },
  "j-paul2": {
    color: "teal", dash: "dashed", label: "Paul, second journey",
    lines: [
      [...toGalatia, PISIDIAN_ANTIOCH, [30.0, 39.0], [28.6, 39.7], [27.2, 39.8], TROAS, [25.6, 40.3], NEAPOLIS, PHILIPPI, AMPHIPOLIS, APOLLONIA, THESSALONICA, ...toAthens],
      [ATHENS, [23.35, 37.99], CORINTH, CENCHREAE, [23.5, 37.75], [24.2, 37.55], [25.0, 37.72], [26.0, 37.8], [26.5, 37.95], [27.2, 37.95], EPHESUS],
      [EPHESUS, ...aegeanToLevant, CAESAREA, [35.0, 32.1], JERUSALEM, [35.3, 32.4], [35.45, 33.0], [35.9, 33.9], [36.3, 34.8], [36.6, 35.6], ANTIOCH],
    ],
  },
  "j-paul3": {
    color: "magenta", dash: "dotted", label: "Paul, third journey",
    lines: [
      [...toGalatia, PISIDIAN_ANTIOCH, [30.0, 38.4], [29.1, 37.8], [28.2, 37.9], EPHESUS],
      [EPHESUS, [27.5, 38.7], [27.0, 39.3], TROAS, [25.6, 40.3], NEAPOLIS, PHILIPPI, AMPHIPOLIS, APOLLONIA, THESSALONICA, BEREA, [22.4, 39.6], [22.5, 38.9], [23.3, 38.3], [23.35, 37.99], CORINTH],
      [CORINTH, [22.5, 38.9], [22.4, 39.6], BEREA, THESSALONICA, APOLLONIA, AMPHIPOLIS, PHILIPPI, NEAPOLIS, [25.6, 40.3], TROAS, ASSOS, MITYLENE, [26.3, 38.6], [26.4, 38.0], [26.95, 37.65], MILETUS],
      [MILETUS, [27.1, 37.2], [27.3, 36.9], [28.2, 36.55], [28.4, 36.3], PATARA, [30.5, 35.6], [32.0, 34.4], [33.5, 34.3], [34.5, 33.6], TYRE, PTOLEMAIS, CAESAREA, [35.0, 32.1], JERUSALEM],
    ],
  },
  "j-paul-rome": {
    color: "red", dash: "dashed", label: "Paul to Rome",
    lines: [[
      CAESAREA, [34.95, 33.0], SIDON, [34.7, 35.9], [33.5, 36.05], [32.0, 36.2], [31.0, 36.5], [30.5, 36.15], MYRA, [29.0, 36.15], [28.4, 36.55], CNIDUS, [26.6, 35.6], [26.3, 35.15],
      [25.4, 34.9], FAIR_HAVENS, [24.08, 34.75], [19.0, 35.4], MALTA, SYRACUSE, RHEGIUM, [15.4, 38.8], [15.4, 39.9], [14.5, 40.45], [14.05, 40.7], PUTEOLI,
      [14.25, 41.08], [13.6, 41.25], FORUM_APPIUS, THREE_TAVERNS, ROME,
    ]],
  },

  "j-churches": {
    color: "teal", dash: "dotted", label: "The seven churches",
    lines: [
      [PATMOS, [26.7, 37.45], [27.0, 37.68], [27.25, 37.85], EPHESUS],
      [EPHESUS, SMYRNA, PERGAMUM, THYATIRA, SARDIS, PHILADELPHIA, LAODICEA],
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
  jerusalem: city(...JERUSALEM, "Jerusalem", { marker: "major" }),
  beersheba: city(...BEERSHEBA, "Beersheba"),
  gerar: city(...GERAR, "Gerar", { minZoom: 6, uncertain: "Usually identified with Tel Haror." }),
  kadesh: city(...KADESH, "Kadesh", { uncertain: "Usually identified with Ein el-Qudeirat." }),
  gaza: city(34.466, 31.504, "Gaza"),
  bethel: city(...BETHEL, "Bethel (Luz)", { minZoom: 6 }),
  shechem: city(...SHECHEM, "Shechem", { minZoom: 6 }),
  mahanaim: city(...MAHANAIM, "Mahanaim", { minZoom: 7, uncertain: "Site debated; often placed at Telul edh-Dhahab on the Jabbok." }),
  peniel: city(...PENIEL, "Peniel", { minZoom: 7, uncertain: "Site debated; often placed at Telul edh-Dhahab on the Jabbok." }),
  succoth: city(...SUCCOTH, "Succoth", { minZoom: 7, uncertain: "Usually identified with Tell Deir Alla." }),
  "el-elohe-israel": city(35.286, 32.209, "El-Elohe-Israel", { color: "rust", marker: "altar", minZoom: 8, uncertain: "The altar's exact spot near Shechem is unknown." }),
  samaria: city(...SAMARIA, "Samaria", { minZoom: 6 }),
  dan: city(...DAN, "Dan"),
  damascus: city(...DAMASCUS, "Damascus"),
  haran: city(...HARAN, "Haran"),
  carchemish: city(38.016, 36.83, "Carchemish"),
  hamath: city(36.75, 35.135, "Hamath"),
  hattusa: city(34.615, 40.02, "Hattusa"),
  nineveh: city(...NINEVEH, "Nineveh"),
  ashur: city(43.263, 35.457, "Ashur"),
  babylon: city(...BABYLON, "Babylon"),
  ur: city(...UR, "Ur", { uncertain: "Usually Tell el-Muqayyar; some argue for a northern Ur." }),

  // The Exodus and the wilderness
  goshen: region("green", "Goshen", [31.85, 30.62], [[31.45, 30.95], [31.95, 30.95], [32.25, 30.6], [32.2, 30.45], [31.75, 30.45], [31.4, 30.6]], { minZoom: 6, uncertain: "The eastern Nile delta, around the Wadi Tumilat; its limits aren’t known." }),
  rameses: city(...RAMESES, "Rameses", { minZoom: 6, uncertain: "Usually identified with Pi-Ramesses, at Qantir." }),
  pithom: city(31.96, 30.55, "Pithom", { minZoom: 8, uncertain: "Tell er-Retaba or Tell el-Maskhuta, in the Wadi Tumilat." }),
  "succoth-egypt": city(...SUCCOTH_EGYPT, "Succoth", { minZoom: 7, uncertain: "Usually placed at Tell el-Maskhuta." }),
  marah: city(...MARAH, "Marah", { minZoom: 7, uncertain: "Traditionally Ain Hawarah, near the Gulf of Suez; the route itself is debated." }),
  elim: city(...ELIM, "Elim", { minZoom: 7, uncertain: "Traditionally Wadi Gharandal; the route itself is debated." }),
  "sin-wilderness": { color: "earth", point: [33.2, 28.9], marker: "none", label: "Wilderness of Sin", minZoom: 7, uncertain: "Traditionally the coastal plain of el-Markha; the route itself is debated." },
  rephidim: city(...REPHIDIM, "Rephidim", { minZoom: 7, uncertain: "Traditionally the Feiran oasis, on the way to Jebel Musa." }),
  hazeroth: city(...HAZEROTH, "Hazeroth", { minZoom: 7, uncertain: "Often identified with Ain Hudra." }),
  zin: { color: "earth", point: [34.75, 30.72], marker: "none", label: "Wilderness of Zin", minZoom: 7, uncertain: "The wilderness around Kadesh; its limits aren’t known." },
  "mt-hor": peak(...MT_HOR, "Mount Hor", { minZoom: 7, uncertain: "Tradition places it at Jebel Harun, near Petra. Many prefer a hill nearer Kadesh, such as Jebel Madurah, since Numbers puts it on Edom’s border." }),
  punon: city(35.49, 30.63, "Punon", { minZoom: 8, uncertain: "Usually identified with Feinan, in the Arabah." }),
  zered: { color: "blue", dash: "solid", label: "Zered", minZoom: 7, lines: [[[36.1, 30.85], [35.9, 30.95], [35.7, 31.02], [35.5, 31.05]]], uncertain: "Usually identified with the Wadi al-Hasa." },

  // Joshua
  shittim: city(...SHITTIM, "Shittim", { minZoom: 7, uncertain: "Usually placed at Tell el-Hammam." }),
  adam: city(35.553, 32.104, "Adam", { minZoom: 7, uncertain: "Usually identified with Tell ed-Damiyeh." }),
  gilgal: city(...GILGAL, "Gilgal", { minZoom: 7, uncertain: "Somewhere east of Jericho; the site is not known." }),
  ai: city(...AI, "Ai", { minZoom: 7, uncertain: "Usually et-Tell; Khirbet el-Maqatir is also proposed." }),
  achor: { color: "earth", point: [35.42, 31.73], marker: "none", label: "Valley of Achor", minZoom: 8, uncertain: "Often placed at el-Buqeia, south-west of Jericho." },
  "mt-ebal": peak(...EBAL, "Mount Ebal", { minZoom: 7 }),
  "mt-gerizim": peak(35.272, 32.2, "Mount Gerizim", { minZoom: 7 }),
  gibeon: city(...GIBEON, "Gibeon", { minZoom: 7 }),
  "beth-horon": city(...BETH_HORON, "Beth-horon", { minZoom: 8 }),
  aijalon: city(35.02, 31.84, "Aijalon", { minZoom: 8 }),
  makkedah: city(...MAKKEDAH, "Makkedah", { minZoom: 8, uncertain: "Site uncertain; several tells in the Shephelah are proposed." }),
  azekah: city(...AZEKAH, "Azekah", { minZoom: 8 }),
  libnah: city(...LIBNAH, "Libnah", { minZoom: 8, uncertain: "Often placed at Tel Burna; site debated." }),
  lachish: city(...LACHISH, "Lachish", { marker: "major", minZoom: 6 }),
  eglon: city(...EGLON, "Eglon", { minZoom: 8, uncertain: "Usually Tel Eton; Tell el-Hesi is also proposed." }),
  jarmuth: city(34.98, 31.71, "Jarmuth", { minZoom: 8 }),
  debir: city(...DEBIR, "Debir", { minZoom: 7, uncertain: "Usually placed at Khirbet Rabud." }),
  gezer: city(34.92, 31.859, "Gezer", { minZoom: 7 }),
  merom: waterLabel(...MEROM, "Waters of Merom", 7),
  hazor: city(...HAZOR, "Hazor", { marker: "major", minZoom: 6 }),
  shiloh: city(35.29, 32.055, "Shiloh", { marker: "major", minZoom: 6 }),
  "timnath-serah": city(35.11, 32.01, "Timnath-serah", { minZoom: 8, uncertain: "Usually placed at Khirbet Tibnah." }),
  "kiriath-jearim": city(35.1, 31.805, "Kiriath-jearim", { minZoom: 8 }),
  "beth-shemesh": city(34.975, 31.751, "Beth-shemesh", { minZoom: 8 }),
  gath: city(34.846, 31.7, "Gath", { minZoom: 7, uncertain: "Usually identified with Tell es-Safi." }),
  ekron: city(34.851, 31.78, "Ekron", { minZoom: 7 }),
  ashkelon: city(34.55, 31.665, "Ashkelon", { minZoom: 7 }),
  dor: city(34.918, 32.617, "Dor", { minZoom: 7 }),
  megiddo: city(35.184, 32.585, "Megiddo", { marker: "major", minZoom: 6 }),
  "beth-shean": city(35.502, 32.504, "Beth-shean", { minZoom: 7 }),
  kedesh: city(35.53, 33.109, "Kedesh", { minZoom: 7 }),
  bezer: city(35.87, 31.73, "Bezer", { minZoom: 7, uncertain: "Site unknown; Umm el-Amad is one proposal." }),
  "ramoth-gilead": city(...RAMOTH_GILEAD, "Ramoth-gilead", { minZoom: 7, uncertain: "Often placed at Tell er-Rumeith." }),
  golan: city(35.95, 32.8, "Golan", { minZoom: 7, uncertain: "Often placed at Sahm el-Jolan." }),
  heshbon: city(35.81, 31.8, "Heshbon", { minZoom: 7 }),
  bashan: { color: "earth", point: [36.3, 32.85], marker: "none", label: "Bashan", minZoom: 6 },
  arnon: { color: "blue", dash: "solid", label: "Arnon", minZoom: 6, lines: [[[35.57, 31.45], [35.7, 31.46], [35.82, 31.46], [35.93, 31.45], [36.05, 31.42], [36.18, 31.37]]] },
  jabbok: { color: "blue", dash: "solid", label: "Jabbok", minZoom: 6, lines: [[[35.56, 32.12], [35.68, 32.19], [35.8, 32.2], [35.92, 32.18], [36.05, 32.12], [36.09, 32.03], [35.98, 31.96]]] },
  lebanon: peak(35.98, 34.1, "Lebanon"),
  carmel: peak(35.04, 32.73, "Mount Carmel", { minZoom: 7 }),
  tabor: peak(35.39, 32.687, "Mount Tabor", { minZoom: 7 }),
  "jezreel-valley": { color: "earth", point: [35.25, 32.6], marker: "none", label: "Valley of Jezreel", minZoom: 8 },
  "t-reuben": region("sky", "Reuben", [35.8, 31.62], [[35.55, 31.85], [35.85, 31.85], [36.05, 31.7], [36.0, 31.45], [35.58, 31.45], [35.55, 31.6]], { fill: 0.12, minZoom: 6, uncertain: "Tribal borders are approximate; Joshua 13–19 lists towns, not surveyed lines." }),
  "t-gad": region("lime", "Gad", [35.85, 32.15], [[35.55, 31.85], [35.85, 31.85], [36.05, 32.0], [36.15, 32.5], [35.8, 32.5], [35.62, 32.7], [35.57, 32.5], [35.56, 32.15]], { fill: 0.12, minZoom: 6, uncertain: "Tribal borders are approximate; Joshua 13–19 lists towns, not surveyed lines." }),
  "t-manasseh-east": region("teal", "Manasseh (east)", [36.2, 32.75], [[35.62, 32.7], [35.8, 32.5], [36.15, 32.5], [36.6, 32.6], [36.7, 33.0], [36.3, 33.3], [35.85, 33.2], [35.65, 32.95]], { fill: 0.12, minZoom: 6, uncertain: "Tribal borders are approximate; Joshua 13–19 lists towns, not surveyed lines." }),
  "t-judah": region("purpleDeep", "Judah", [34.95, 31.25], [[34.68, 31.88], [34.98, 31.74], [35.1, 31.8], [35.23, 31.765], [35.3, 31.76], [35.55, 31.77], [35.45, 31.6], [35.38, 31.3], [35.35, 30.95], [35.1, 30.6], [34.5, 30.6], [34.25, 31.25], [34.46, 31.56], [34.63, 31.83]], { fill: 0.12, minZoom: 6, uncertain: "Tribal borders are approximate; Joshua 13–19 lists towns, not surveyed lines." }),
  "t-simeon": region("coral", "Simeon", [34.8, 31.15], [[34.55, 31.35], [34.95, 31.35], [35.05, 31.1], [34.85, 30.95], [34.5, 31.05]], { fill: 0.12, minZoom: 6, uncertain: "Tribal borders are approximate; Joshua 13–19 lists towns, not surveyed lines." }),
  "t-benjamin": region("amber", "Benjamin", [35.37, 31.85], [[35.12, 31.89], [35.24, 31.94], [35.53, 31.93], [35.55, 31.77], [35.3, 31.76], [35.23, 31.765], [35.1, 31.8], [35.05, 31.86]], { fill: 0.12, minZoom: 6, uncertain: "Tribal borders are approximate; Joshua 13–19 lists towns, not surveyed lines." }),
  "t-dan": region("pink", "Dan", [34.86, 31.86], [[34.73, 31.95], [34.92, 31.86], [35.05, 31.86], [35.1, 31.8], [34.98, 31.74], [34.68, 31.88]], { fill: 0.12, minZoom: 6, uncertain: "Tribal borders are approximate; Joshua 13–19 lists towns, not surveyed lines." }),
  "t-ephraim": region("green", "Ephraim", [35.2, 32.08], [[34.73, 31.95], [34.82, 32.2], [35.15, 32.24], [35.35, 32.26], [35.57, 32.15], [35.53, 31.93], [35.24, 31.94], [35.12, 31.89], [34.92, 31.86]], { fill: 0.12, minZoom: 6, uncertain: "Tribal borders are approximate; Joshua 13–19 lists towns, not surveyed lines." }),
  "t-manasseh-west": region("teal", "Manasseh (west)", [35.2, 32.38], [[34.82, 32.2], [34.88, 32.5], [34.96, 32.8], [35.15, 32.75], [35.2, 32.55], [35.3, 32.48], [35.5, 32.4], [35.58, 32.45], [35.57, 32.15], [35.35, 32.26], [35.15, 32.24]], { fill: 0.12, minZoom: 6, uncertain: "Tribal borders are approximate; Joshua 13–19 lists towns, not surveyed lines." }),
  "t-issachar": region("rust", "Issachar", [35.43, 32.58], [[35.2, 32.65], [35.35, 32.65], [35.42, 32.72], [35.55, 32.72], [35.58, 32.45], [35.5, 32.4], [35.3, 32.48], [35.2, 32.55]], { fill: 0.12, minZoom: 6, uncertain: "Tribal borders are approximate; Joshua 13–19 lists towns, not surveyed lines." }),
  "t-zebulun": region("red", "Zebulun", [35.28, 32.74], [[35.15, 32.75], [35.3, 32.95], [35.35, 32.85], [35.42, 32.72], [35.35, 32.65], [35.2, 32.65]], { fill: 0.12, minZoom: 6, uncertain: "Tribal borders are approximate; Joshua 13–19 lists towns, not surveyed lines." }),
  "t-asher": region("purple", "Asher", [35.2, 33.05], [[34.97, 32.8], [35.06, 32.93], [35.2, 33.27], [35.37, 33.56], [35.55, 33.5], [35.4, 33.15], [35.3, 32.95], [35.15, 32.75], [35.0, 32.72]], { fill: 0.12, minZoom: 6, uncertain: "Tribal borders are approximate; Joshua 13–19 lists towns, not surveyed lines." }),
  "t-naphtali": region("magenta", "Naphtali", [35.5, 32.95], [[35.4, 33.15], [35.55, 33.5], [35.68, 33.35], [35.65, 33.05], [35.62, 32.85], [35.55, 32.72], [35.42, 32.72], [35.35, 32.85], [35.3, 32.95]], { fill: 0.12, minZoom: 6, uncertain: "Tribal borders are approximate; Joshua 13–19 lists towns, not surveyed lines." }),

  // Judges and Ruth
  bezek: city(35.4, 32.37, "Bezek", { minZoom: 8, uncertain: "Usually placed at Khirbet Ibziq." }),
  harosheth: city(35.1, 32.72, "Harosheth-hagoyim", { minZoom: 8, uncertain: "Site unknown; somewhere at the western end of the Jezreel valley." }),
  kishon: { color: "blue", dash: "solid", label: "Kishon", minZoom: 7, lines: [[[35.32, 32.56], [35.22, 32.62], [35.13, 32.68], [35.08, 32.74], [35.04, 32.79]]] },
  taanach: city(35.218, 32.52, "Taanach", { minZoom: 8 }),
  ophrah: city(35.29, 32.61, "Ophrah", { minZoom: 8, uncertain: "Gideon’s Ophrah is unidentified; Afula is one proposal." }),
  harod: waterLabel(...HAROD, "Spring of Harod", 8),
  moreh: peak(35.344, 32.62, "Hill of Moreh", { minZoom: 8 }),
  "mizpah-gilead": city(35.75, 32.13, "Mizpah of Gilead", { minZoom: 7, uncertain: "Site unknown; somewhere in Gilead." }),
  thebez: city(35.37, 32.32, "Thebez", { minZoom: 8, uncertain: "Usually identified with Tubas." }),
  zorah: city(...ZORAH, "Zorah", { minZoom: 8 }),
  timnah: city(34.912, 31.785, "Timnah", { minZoom: 8, uncertain: "Usually identified with Tel Batash." }),
  sorek: { color: "earth", point: [34.93, 31.76], marker: "none", label: "Valley of Sorek", minZoom: 9 },
  gibeah: city(35.231, 31.822, "Gibeah", { minZoom: 8, uncertain: "Usually Tell el-Ful, north of Jerusalem." }),
  mizpah: city(35.213, 31.886, "Mizpah", { minZoom: 8, uncertain: "Usually identified with Tell en-Nasbeh." }),
  "jabesh-gilead": city(35.665, 32.4, "Jabesh-gilead", { minZoom: 7, uncertain: "Often placed at Tell el-Maqlub." }),

  // 1 Samuel
  ebenezer: city(...EBENEZER, "Ebenezer", { minZoom: 8, uncertain: "Often placed at Izbet Sartah, near Aphek; the stone of 1 Samuel 7 may mark a different spot." }),
  amalek: { color: "earth", point: [34.5, 30.6], marker: "none", label: "Amalekites", minZoom: 6, uncertain: "A roving people of the Negev and Sinai, not a fixed territory." },
  michmash: city(35.28, 31.873, "Michmash", { minZoom: 8 }),
  endor: city(35.38, 32.64, "Endor", { minZoom: 8 }),
  shunem: city(35.33, 32.608, "Shunem", { minZoom: 8 }),
  gilboa: peak(35.42, 32.47, "Mount Gilboa", { minZoom: 7 }),
  elah: { color: "earth", point: [34.96, 31.69], marker: "none", label: "Valley of Elah", minZoom: 8 },
  nob: city(...NOB, "Nob", { minZoom: 9, uncertain: "Near Jerusalem, perhaps on Mount Scopus; the site is unknown." }),
  adullam: city(...ADULLAM, "Adullam", { minZoom: 8 }),
  keilah: city(...KEILAH, "Keilah", { minZoom: 8 }),
  ziph: city(...ZIPH, "Ziph", { minZoom: 8 }),
  maon: city(...MAON, "Maon", { minZoom: 8 }),
  "carmel-judah": city(...CARMEL_JUDAH, "Carmel", { minZoom: 9 }),
  "en-gedi": city(...EN_GEDI, "En-gedi", { minZoom: 7 }),
  ziklag: city(...ZIKLAG, "Ziklag", { minZoom: 7, uncertain: "Site debated; Tel Sera and Khirbet a-Ra'i are proposed." }),
  besor: { color: "blue", dash: "dashed", label: "Brook Besor", minZoom: 8, lines: [[[34.85, 31.15], [34.62, 31.27], [34.42, 31.37], [34.33, 31.45]]] },

  // 2 Samuel
  "rephaim-valley": { color: "earth", point: [35.2, 31.755], marker: "none", label: "Valley of Rephaim", minZoom: 10 },
  zobah: { color: "earth", point: [36.3, 34.0], marker: "none", label: "Zobah", minZoom: 6, uncertain: "An Aramean kingdom, probably in the Beqaa valley; its extent is unknown." },
  rabbah: city(35.934, 31.954, "Rabbah", { minZoom: 7 }),
  geshur: { color: "earth", point: [35.72, 32.85], marker: "none", label: "Geshur", minZoom: 7, uncertain: "A small kingdom east of the Sea of Galilee; its borders are unknown." },
  tekoa: city(35.215, 31.636, "Tekoa", { minZoom: 8 }),
  "forest-ephraim": { color: "earth", point: [35.72, 32.27], marker: "none", label: "Forest of Ephraim", minZoom: 8, uncertain: "Somewhere in Gilead near Mahanaim; the site is unknown." },
  "abel-beth-maacah": city(35.58, 33.258, "Abel-beth-maacah", { minZoom: 8 }),
  aroer: city(...AROER, "Aroer", { minZoom: 8 }),

  // 1 Kings
  anathoth: city(35.262, 31.81, "Anathoth", { minZoom: 9 }),
  gebal: city(35.648, 34.12, "Gebal (Byblos)", { minZoom: 7 }),
  "ezion-geber": city(34.98, 29.55, "Ezion-geber", { minZoom: 6, uncertain: "Tell el-Kheleifeh, near Aqaba, is the usual proposal; the island of Jezirat Faraun is another." }),
  tirzah: city(35.337, 32.287, "Tirzah", { minZoom: 8, uncertain: "Usually Tell el-Far'ah (North)." }),
  cherith: { color: "water", point: CHERITH, marker: "none", label: "Brook Cherith", minZoom: 9, uncertain: "East of the Jordan; often linked with Wadi el-Yabis, but the site is unknown." },
  jezreel: city(...JEZREEL, "Jezreel", { minZoom: 8 }),
  "abel-meholah": city(...ABEL_MEHOLAH, "Abel-meholah", { minZoom: 8, uncertain: "In the Jordan valley south of Beth-shean; the exact site is debated." }),
  "aphek-golan": city(35.69, 32.78, "Aphek", { minZoom: 8, uncertain: "East of the Sea of Galilee, perhaps near Fiq or En Gev." }),

  // 2 Kings
  dothan: city(35.21, 32.41, "Dothan", { minZoom: 8 }),
  "kir-hareseth": city(35.703, 31.181, "Kir-hareseth", { minZoom: 7, uncertain: "Usually identified with Kerak." }),
  "gath-hepher": city(35.32, 32.74, "Gath-hepher", { minZoom: 8 }),
  gozan: city(...GOZAN, "Gozan", { minZoom: 5 }),
  cuthah: city(44.61, 32.76, "Cuthah", { minZoom: 7 }),
  arpad: city(37.33, 36.47, "Arpad", { minZoom: 6 }),
  ararat: peak(44.3, 39.7, "Mountains of Ararat", { uncertain: "Genesis names the mountains of Ararat, the land of Urartu; the single peak called Ararat today is a later identification." }),
  riblah: city(...RIBLAH, "Riblah", { minZoom: 6 }),

  // Chronicles
  tadmor: city(38.268, 34.551, "Tadmor", { minZoom: 5 }),
  mareshah: city(34.898, 31.593, "Mareshah", { minZoom: 9 }),

  // Ezra, Nehemiah and Esther
  persia: { color: "earth", point: [48.7, 30.4], marker: "none", label: "Persia →", uncertain: "Persia proper (Fars) lies east of the map; the label points toward it." },
  susa: city(...SUSA, "Susa", { minZoom: 5 }),
  ecbatana: city(48.515, 34.806, "Ecbatana", { minZoom: 5 }),

  // Poetry
  uz: { color: "earth", point: [36.4, 30.4], marker: "none", label: "Uz", minZoom: 5, uncertain: "Somewhere east of Canaan, perhaps near Edom (Lam 4:21) or in northern Arabia; the site is unknown." },
  kedar: { color: "earth", point: [38.6, 31.2], marker: "none", label: "Kedar", minZoom: 5, uncertain: "A roving tribe of the Syrian and north Arabian desert, not a fixed territory." },

  // Isaiah
  nebo: peak(...NEBO, "Mount Nebo", { minZoom: 7 }),
  dibon: city(...DIBON, "Dibon", { minZoom: 8 }),
  medeba: city(35.795, 31.717, "Medeba", { minZoom: 8 }),
  bozrah: city(35.61, 30.73, "Bozrah", { minZoom: 7 }),
  dedan: city(37.92, 26.62, "Dedan", { minZoom: 5 }),
  tema: city(38.55, 27.63, "Tema", { minZoom: 5 }),
  memphis: city(31.255, 29.845, "Memphis", { minZoom: 6 }),
  zoan: city(31.88, 30.976, "Zoan", { minZoom: 6 }),
  javan: { color: "earth", point: [21.8, 39.3], marker: "none", label: "Javan (Greece)", minZoom: 4 },

  // Jeremiah
  tahpanhes: city(...TAHPANHES, "Tahpanhes", { minZoom: 6, uncertain: "Usually Tell Defenneh, in the eastern Nile delta." }),
  on: city(31.307, 30.129, "On", { minZoom: 6 }),
  thebes: city(32.65, 25.7, "Thebes", { minZoom: 5 }),

  // Ezekiel and Daniel
  chebar: { color: "water", point: [45.25, 32.2], marker: "none", label: "River Chebar", minZoom: 6, uncertain: "The Kabaru canal near Nippur; its exact course isn't known." },
  syene: city(32.9, 24.09, "Syene", { minZoom: 5 }),

  // Letters and Revelation
  colossae: city(29.25, 37.79, "Colossae", { minZoom: 8 }),
  laodicea: city(...LAODICEA, "Laodicea", { minZoom: 6 }),
  hierapolis: city(29.125, 37.925, "Hierapolis", { minZoom: 8 }),
  nicopolis: city(20.73, 39.01, "Nicopolis", { minZoom: 6 }),
  illyricum: { color: "earth", point: [19.8, 41.9], marker: "none", label: "Illyricum", minZoom: 4, uncertain: "The province stretched north along the Adriatic beyond the map’s edge." },
  patmos: city(...PATMOS, "Patmos", { minZoom: 6 }),
  smyrna: city(...SMYRNA, "Smyrna", { minZoom: 6 }),
  pergamum: city(...PERGAMUM, "Pergamum", { minZoom: 6 }),
  sardis: city(...SARDIS, "Sardis", { minZoom: 6 }),
  philadelphia: city(...PHILADELPHIA, "Philadelphia", { minZoom: 6 }),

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
  tyre: city(...TYRE, "Tyre"),
  sidon: city(...SIDON, "Sidon"),
  zarephath: city(...ZAREPHATH, "Zarephath", { minZoom: 7 }),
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

  // Acts
  caesarea: city(...CAESAREA, "Caesarea", { marker: "major" }),
  joppa: city(...JOPPA, "Joppa", { minZoom: 6 }),
  lydda: city(34.895, 31.951, "Lydda", { minZoom: 7 }),
  azotus: city(34.656, 31.754, "Azotus", { minZoom: 6 }),
  antipatris: city(34.93, 32.105, "Antipatris", { minZoom: 7 }),
  ptolemais: city(...PTOLEMAIS, "Ptolemais", { minZoom: 6 }),
  antioch: city(...ANTIOCH, "Antioch", { marker: "major" }),
  seleucia: city(...SELEUCIA, "Seleucia", { minZoom: 7 }),
  tarsus: city(...TARSUS, "Tarsus"),
  salamis: city(...SALAMIS, "Salamis", { minZoom: 6 }),
  paphos: city(...PAPHOS, "Paphos", { minZoom: 6 }),
  perga: city(...PERGA, "Perga", { minZoom: 6 }),
  attalia: city(...ATTALIA, "Attalia", { minZoom: 7 }),
  "pisidian-antioch": city(...PISIDIAN_ANTIOCH, "Antioch (Pisidia)"),
  iconium: city(...ICONIUM, "Iconium"),
  lystra: city(...LYSTRA, "Lystra", { minZoom: 6 }),
  derbe: city(...DERBE, "Derbe", { minZoom: 6, uncertain: "Usually placed at Kerti Höyük." }),
  troas: city(...TROAS, "Troas"),
  assos: city(...ASSOS, "Assos", { minZoom: 7 }),
  adramyttium: city(26.94, 39.6, "Adramyttium", { minZoom: 6 }),
  thyatira: city(...THYATIRA, "Thyatira", { minZoom: 6 }),
  ephesus: city(...EPHESUS, "Ephesus", { marker: "major" }),
  miletus: city(...MILETUS, "Miletus", { minZoom: 6 }),
  patara: city(...PATARA, "Patara", { minZoom: 6 }),
  myra: city(...MYRA, "Myra", { minZoom: 6 }),
  cnidus: city(...CNIDUS, "Cnidus", { minZoom: 6 }),
  mitylene: city(...MITYLENE, "Mitylene", { minZoom: 6 }),
  neapolis: city(...NEAPOLIS, "Neapolis", { minZoom: 7 }),
  philippi: city(...PHILIPPI, "Philippi"),
  amphipolis: city(...AMPHIPOLIS, "Amphipolis", { minZoom: 6 }),
  apollonia: city(...APOLLONIA, "Apollonia", { minZoom: 7 }),
  thessalonica: city(...THESSALONICA, "Thessalonica", { marker: "major" }),
  berea: city(...BEREA, "Berea", { minZoom: 6 }),
  athens: city(...ATHENS, "Athens", { marker: "major" }),
  corinth: city(...CORINTH, "Corinth", { marker: "major" }),
  cenchreae: city(...CENCHREAE, "Cenchreae", { minZoom: 8 }),
  "fair-havens": city(...FAIR_HAVENS, "Fair Havens", { minZoom: 6, uncertain: "Usually identified with Kali Limenes." }),
  syracuse: city(...SYRACUSE, "Syracuse"),
  rhegium: city(...RHEGIUM, "Rhegium"),
  puteoli: city(...PUTEOLI, "Puteoli"),
  "forum-appius": city(...FORUM_APPIUS, "Forum of Appius", { minZoom: 7 }),
  "three-taverns": city(...THREE_TAVERNS, "Three Taverns", { minZoom: 7, uncertain: "Its exact site on the Appian Way is uncertain." }),
  rome: city(...ROME, "Rome", { marker: "major" }),
  alexandria: city(29.92, 31.2, "Alexandria", { marker: "major" }),
  cyrene: city(21.858, 32.825, "Cyrene"),
  macedonia: region("teal", "Macedonia", [22.3, 41.0], [[20.5, 40.2], [20.8, 41.3], [22.0, 41.6], [23.5, 41.5], [24.6, 41.3], [24.75, 40.9], [24.0, 40.7], [23.8, 40.3], [23.3, 39.95], [22.6, 40.2], [22.5, 39.9], [21.5, 39.9]]),
  achaia: region("purple", "Achaia", [22.2, 37.5], [[21.0, 38.4], [22.4, 38.9], [23.4, 38.7], [24.1, 38.2], [24.05, 37.65], [23.2, 37.3], [23.1, 36.45], [22.5, 36.4], [21.7, 36.8], [21.1, 37.6]]),
  asia: region("rust", "Asia", [28.4, 38.6], [[26.0, 40.1], [27.2, 40.4], [28.9, 40.3], [29.9, 39.5], [30.2, 38.3], [29.6, 37.2], [28.6, 36.75], [27.6, 36.8], [27.1, 37.4], [26.7, 38.3], [26.3, 38.6], [26.6, 39.1], [26.05, 39.4]]),
  galatia: region("green", "Galatia", [32.9, 39.4], [[30.7, 38.1], [31.0, 39.4], [32.0, 40.6], [33.8, 40.8], [34.8, 40.0], [34.3, 38.6], [33.9, 37.3], [32.8, 37.15], [31.6, 37.6], [30.9, 37.75]]),
  cilicia: region("amber", "Cilicia", [35.3, 37.1], [[32.5, 36.4], [33.4, 36.95], [34.6, 37.35], [35.6, 37.45], [36.35, 37.05], [36.15, 36.5], [35.6, 36.65], [34.9, 36.7], [34.1, 36.25], [33.3, 36.05], [32.7, 36.05]]),
  phoenicia: { color: "earth", point: [35.55, 33.75], marker: "none", label: "Phoenicia", minZoom: 6 },
  sharon: { color: "earth", point: [34.93, 32.3], marker: "none", label: "Sharon", minZoom: 7 },
  pamphylia: { color: "earth", point: [31.2, 37.15], marker: "none", label: "Pamphylia", minZoom: 6 },
  pisidia: { color: "earth", point: [30.8, 37.75], marker: "none", label: "Pisidia", minZoom: 6 },
  lycaonia: { color: "earth", point: [33.0, 37.75], marker: "none", label: "Lycaonia", minZoom: 6 },
  phrygia: { color: "earth", point: [30.3, 38.9], marker: "none", label: "Phrygia" },
  mysia: { color: "earth", point: [27.8, 39.75], marker: "none", label: "Mysia", minZoom: 6 },
  bithynia: { color: "earth", point: [30.5, 40.55], marker: "none", label: "Bithynia" },
  pontus: { color: "earth", point: [36.5, 40.8], marker: "none", label: "Pontus" },
  cappadocia: { color: "earth", point: [35.4, 38.7], marker: "none", label: "Cappadocia" },
  lycia: { color: "earth", point: [29.6, 36.6], marker: "none", label: "Lycia", minZoom: 6 },
  mesopotamia: { color: "earth", point: [41.0, 35.4], marker: "none", label: "Mesopotamia" },
  media: { color: "earth", point: [48.0, 35.3], marker: "none", label: "Media" },
  elam: { color: "earth", point: [48.3, 32.0], marker: "none", label: "Elam" },
  italy: { color: "earth", point: [15.6, 40.6], marker: "none", label: "Italy" },
  samothrace: { color: "earth", point: [25.55, 40.47], marker: "none", label: "Samothrace", minZoom: 6 },
  chios: { color: "earth", point: [26.0, 38.38], marker: "none", label: "Chios", minZoom: 6 },
  samos: { color: "earth", point: [26.8, 37.72], marker: "none", label: "Samos", minZoom: 6 },
  cos: { color: "earth", point: [27.15, 36.85], marker: "none", label: "Cos", minZoom: 6 },
  rhodes: { color: "earth", point: [27.98, 36.2], marker: "none", label: "Rhodes", minZoom: 6 },
  crete: { color: "earth", point: [24.9, 35.22], marker: "none", label: "Crete" },
  cauda: { color: "earth", point: [24.08, 34.84], marker: "none", label: "Cauda", minZoom: 6 },
  malta: { color: "earth", point: [14.42, 35.92], marker: "none", label: "Malta" },
  adria: waterLabel(18.5, 37.0, "Sea of Adria"),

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
  "mt-sinai": peak(...HOREB, "Mt Sinai", { uncertain: "The traditional site, Jebel Musa; other locations have been proposed." }),
};
