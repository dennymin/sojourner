import { BOOKS, CHAPTERS, LEGEND, PLACES } from "./atlas";

interface Ref { book: string; from: number; to: number }

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const sameBook = (a: string, b: string) => a.length >= 2 && b.length >= 2 && (a.startsWith(b) || b.startsWith(a));

/** Parses "Gen 23; 25:9–10; Num 13:22" into chapter ranges. */
export function parseRefs(text: string): Ref[] {
  const out: Ref[] = [];
  let book = "";
  for (const part of text.split(";")) {
    const m = part.trim().match(/^((?:[1-3] )?[A-Za-z]+)?\s*(\d+)(?::(\d+))?(?:[–-](\d+)(?::(\d+))?)?/);
    if (!m) continue;
    if (m[1]) book = squash(m[1]);
    if (!book) continue;
    const from = Number(m[2]);
    // "39–47" and "11:31–12:20" span chapters; "25:9–10" is a verse range.
    const to = m[4] && (!m[3] || m[5]) ? Number(m[4]) : from;
    out.push({ book, from, to });
  }
  return out;
}

const refsByKey: Record<string, Ref[]> = {};
for (const [key, p] of Object.entries(PLACES)) refsByKey[key] = parseRefs(p.refs);
for (const [book, chapters] of Object.entries(CHAPTERS))
  for (const [c, keys] of Object.entries(chapters))
    for (const k of keys) refsByKey[k].push({ book: squash(book), from: Number(c), to: Number(c) });

const fullBooks = new Set(BOOKS.flatMap((g) => g.books.map(squash)));
const hasRef = (key: string, book: string, chapter?: number) =>
  refsByKey[key].some((r) => sameBook(r.book, book) && (chapter === undefined || (chapter >= r.from && chapter <= r.to)));

function distance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++)
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

function matches(token: string, text: string): boolean {
  if (` ${text}`.includes(` ${token}`)) return true;
  const tolerance = token.length >= 7 ? 2 : token.length >= 4 ? 1 : 0;
  if (!tolerance) return false;
  return text.split(" ").some((w) =>
    [-1, 0, 1].some((d) => distance(token, w.slice(0, token.length + d)) <= tolerance));
}

const index = LEGEND.flatMap((s) => s.items).map((i) => ({
  key: i.key,
  text: norm(`${i.label} ${i.note} ${PLACES[i.key].name} ${PLACES[i.key].refs}`),
}));

/** Keys matching a name ("Mahanaim", typos allowed) or a reference ("gen 26", "Genesis 32:2"). Null when the query is empty. */
export function search(query: string): Set<string> | null {
  const tokens = norm(query).split(" ").filter(Boolean);
  if (!tokens.length) return null;
  const ref = query.trim().match(/^((?:[1-3]\s*)?[A-Za-z]+)\.?\s*(\d+)(?:\s*:\s*\d+(?:\s*[–-]\s*\d+)?)?$/);
  const book = squash(query);
  const bookOnly = book.length >= 3 && fullBooks.has(book);
  return new Set(
    index
      .filter(({ key, text }) =>
        ref
          ? hasRef(key, squash(ref[1]), Number(ref[2]))
          : tokens.every((t) => matches(t, text)) || (bookOnly && hasRef(key, book)))
      .map((i) => i.key),
  );
}
