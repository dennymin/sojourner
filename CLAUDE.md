# CLAUDE.md

Guidance for Claude Code, and anyone else, working in this repo.

Sojourner is an interactive Bible atlas: a real pan-and-zoom map with places
highlighted by book and chapter. Live at https://dennymin.github.io/sojourner/.

## Picking up where we left off

1. Read this file, then the top of `CHANGELOG.md` for what was done last.
2. Run `gh pr list` for work waiting to be merged, and `git status` for work in progress.
3. Start the local server with `npm run dev` in `frontend/`.

Add to this file when a decision is made that the code doesn't show.

## How we work

- Denny asks for a feature; Claude builds it on a branch from `main`, checks it, and
  opens a pull request. Denny merges.
- Before each push: run `npm run check`, look at the change in a real browser, and
  search the diff for secrets or personal details.
- Commit with the GitHub no-reply address already used in `git log`.
- Keep open pull requests independent so they can be merged in any order. If one has
  to go first, say so. If open ones conflict, Claude resolves it.
- Explain results in plain language, and leave the local server running to try them.

## Skills

Steps worth reusing can be saved as skills in `.claude/skills/<name>/SKILL.md`.
There are none yet.

## Ideas not started

- Saving views and preferences, as a properly designed feature
- People's names, highlighted by chapter
- Splitting Abraham's route so each chapter shows only its part
- Undecided: whether to keep highlighting places a chapter doesn't name, such as the
  Syrian desert (Genesis 12 and 31) and the Arabian desert (Genesis 25)

## Layout

- `frontend/`: the whole app. Next.js static export, React, TypeScript, MapLibre GL
- `backend/`: empty for now
- `CHANGELOG.md`: one line per pull request, newest first; `README.md` repeats the newest three

## Commands

Run these in `frontend/`:

```bash
npm run dev       # http://localhost:4310 (3000 is left free for other projects)
npm run check     # types, lint, unit tests, build, browser tests; run before every PR
npm test          # unit tests only
npm run readme    # copy the newest three changelog lines into README.md
npm run test:e2e  # browser tests only; needs Google Chrome and a fresh build
```

## Where things are

In `frontend/src`:

| Path | What it does |
|---|---|
| `components/Atlas.tsx` | Main screen and all app state |
| `components/AtlasMap.tsx` | The MapLibre map |
| `components/MapBox.tsx` | The pill that grows into a box; used by both boxes on the map |
| `components/useSheet.ts` | The draggable bottom panel on phones; its heights match `globals.css` |
| `lib/mapStyle.ts` | Map layers, colors, highlighting and dimming |
| `lib/atlas.ts` | Selection logic: which books and chapters highlight which places |
| `lib/search.ts` | Legend search, including verse references |
| `data/` | All content, described below |

## Content

- Each place has one key used across `data/`: `geometry.ts` (location and style),
  `places.json` (name, description, references), `legend.json` (where it is listed)
  and `chapters.json` (which chapters name it).
- A chapter lists a place only if the text names it. Check against the Bible text
  rather than memory, and follow the NASB where translations differ.
- If a place's location is debated, say so in its `uncertain` field.
- Every book is indexed. `BOOKS.md` records what each book left out, same-named places, and open
  questions; update it with any change to a book's chapters.
- The unit tests check that references and chapter lists agree.

## Rules

- **Never commit secrets.** The app needs no API keys, and the repo is public.
- **No accounts, no server.** Only the light/dark choice is saved, in local storage.
  Every visit opens on Genesis 12.
- **One feature per pull request**, with a line in `CHANGELOG.md`, then
  `npm run readme` (a test fails until the README matches). Never push to
  `main`: it is protected, and merging publishes the live site.
- **Phone and desktop both matter.** Check changes at both sizes and in light and dark.
- **Moving the phone panel must never move the map.**
- Respect reduced motion in anything animated.
- Prefer TypeScript, and avoid adding dependencies.

## Gotchas

- This Next.js version is newer than most guides. See `frontend/AGENTS.md`, which
  `next dev` generates; leave it in place.
- MapLibre's worker is copied to `public/maplibre` by `scripts/copy-maplibre-worker.mts`
  before `dev` and `build`. Don't edit or commit the copy.
- The live site runs under `/sojourner`. Build URLs from `NEXT_PUBLIC_BASE_PATH`.
- Browser tests replace the outside map services with stand-ins, so map labels aren't
  drawn. Check label changes in a real browser.
- Browser tests run with reduced motion unless a test turns motion on.
