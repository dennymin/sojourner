import { describe, expect, it } from "vitest";
import { SHAPES, type LngLat } from "./geometry";

function inside([px, py]: LngLat, ring: LngLat[]): boolean {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i];
    const [bx, by] = ring[j];
    if (ay > py !== by > py && px < ((bx - ax) * (py - ay)) / (by - ay) + ax) hit = !hit;
  }
  return hit;
}
const inRegion = (place: string, region: string) => SHAPES[region].polygons!.some((r) => inside(SHAPES[place].point!, r));
const side = (a: LngLat, b: LngLat, c: LngLat) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));

describe("regions", () => {
  it("never cross themselves", () => {
    for (const [key, s] of Object.entries(SHAPES))
      for (const ring of s.polygons ?? [])
        for (let i = 0; i < ring.length; i++)
          for (let j = i + 2; j < ring.length; j++) {
            if (i === 0 && j === ring.length - 1) continue;
            const [a, b, c, d] = [ring[i], ring[i + 1], ring[j], ring[(j + 1) % ring.length]];
            expect(side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0, `${key} ${i}/${j}`).toBe(false);
          }
  });
  it("hold their own label", () => {
    for (const [key, s] of Object.entries(SHAPES))
      if (s.polygons && s.labelAt) expect(s.polygons.some((r) => inside(s.labelAt!, r)), key).toBe(true);
  });
  it.each(Object.entries({
    israel: ["samaria", "shechem", "bethel", "dan"],
    judah: ["jerusalem", "hebron", "beersheba"],
    united: ["dan", "beersheba", "jerusalem"],
    philistia: ["gaza", "gerar"],
    canaan: ["hebron", "shechem", "bethel", "jerusalem", "gaza"],
    num34: ["hebron", "beersheba", "gerar", "blr"],
    gen15: ["hebron", "beersheba", "blr", "damascus"],
    negev: ["beersheba", "kadesh"],
    gilead: ["mahanaim", "peniel", "succoth"],
    edom: ["seir"], sinai: ["mt-sinai"], aram: ["damascus"], paddan: ["haran"],
    assyria: ["nineveh", "ashur"], babylonia: ["babylon", "ur"],
    "galilee-region": ["nazareth", "capernaum", "chorazin", "cana", "nain", "magdala", "tiberias", "gennesaret"],
    "samaria-region": ["sychar", "samaria", "shechem"],
    judea: ["jerusalem", "bethlehem", "bethany", "jericho", "emmaus", "arimathea", "ephraim", "ramah", "golgotha", "gethsemane"],
    perea: ["bethany-beyond"],
    macedonia: ["philippi", "neapolis", "amphipolis", "apollonia", "thessalonica", "berea"],
    achaia: ["athens", "corinth", "cenchreae"],
    asia: ["ephesus", "miletus", "troas", "assos", "thyatira", "adramyttium"],
    galatia: ["pisidian-antioch", "iconium", "lystra", "derbe"],
    cilicia: ["tarsus"],
    "t-benjamin": ["jericho", "jerusalem", "gibeon", "bethel", "ai", "ramah"],
    "t-ephraim": ["shechem", "shiloh", "timnath-serah"],
    "t-judah": ["hebron", "lachish", "debir", "azekah", "bethlehem"],
    "t-simeon": ["beersheba"],
    "t-dan": ["aijalon"],
    "t-naphtali": ["hazor", "kedesh"],
    "t-zebulun": ["nazareth"],
    "t-gad": ["mahanaim", "ramoth-gilead"],
    "t-reuben": ["heshbon", "bezer"],
    "t-manasseh-east": ["golan"],
    hittite: ["hattusa", "carchemish"], neohittite: ["carchemish", "hamath"],
  }))("%s contains its places", (region, places) => {
    for (const p of places) expect(inRegion(p, region), p).toBe(true);
  });
  it("leave Ishmael and Keturah's sons outside Canaan's borders", () => {
    expect(inRegion("ishmael", "num34")).toBe(false);
    expect(inRegion("keturah", "num34")).toBe(false);
  });
});
