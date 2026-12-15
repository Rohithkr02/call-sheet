# Shot Ready: Call Sheets

A small web app for building a film **call sheet**, the one page that tells everyone on a shoot where to be and when, and sharing it to every phone on set.

**Live link:** https://call-sheet-one.vercel.app

## What it does

- **Editor** (`/`): enter the shoot day (title, date, location, general call, notes), then add, edit and delete scenes and cast. Every field is validated inline (required fields, real times), and everything auto-saves in the browser. There is also a **Load sample day** button (a fictional Malayalam feature shooting in Fort Kochi) and a **Clear all** button that asks for confirmation.
- **Call sheet** (`/sheet`): a mobile-first, read-only view in time order. The header shows the title, date, a tappable location (opens Google Maps) and a large general call time. Below that are **Today's timeline**, which merges the general call, cast calls and scenes into one list, and separate Scenes and Cast sections. On the shoot day itself, the next upcoming item is highlighted as **Up next**.
- **Share link**: the whole sheet is compressed into the URL (`/sheet#data=…`), so anyone can open it with no account and no server. On phones it opens the native share sheet (WhatsApp, etc.); on desktop it copies the link.
- **Print / Save PDF**: a colour-coded printout on white paper, no buttons, one A4 page.
- **Installable app (PWA)**: add it to the home screen on Android or iPhone, or install it on desktop. It opens full-screen and **works offline**, so a call sheet still opens on a location with no signal.
- **Feels like an app**: a sticky top bar, Day / Scenes / Cast tabs, a bottom tab bar, a clapperboard loading doodle, and illustrated empty states.
- **Paste scene list**: paste lines like `Sc 12 - Hero meets Meera at the ferry - 8:30am` or `12, ferry scene, 14:00`. A rule-based parser shows a preview first, and lists any lines it couldn't read instead of dropping them.

No sign-in, no backend, no database. Data lives in `localStorage`.

## How to run

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # vitest: time parsing, sorting, scene parser, share links
npm run build    # production build
```

Deploys to Vercel as-is (import the repo, no settings needed).

## How the code is organised

```
app/page.js              Editor: holds the sheet in state, auto-saves it
app/sheet/page.js        Call sheet page: reads the sheet from the link or from localStorage
components/
  ShootDayForm.js        Date, location, general call, notes
  SceneList.js           Add / edit / delete scenes (one form for add and edit)
  CastList.js            Same pattern for cast
  PasteScenes.js         Paste box, preview, add
  CallSheetView.js       The read-only call sheet (timeline, scenes, cast)
  ShareButton.js         Web Share API or copy link, plus a toast
  AppBar.js              Sticky top bar (app-style), with optional tabs underneath
  BottomNav.js           App-style bottom tab bar: Edit / Call sheet / Share
  Doodles.js             Animated SVG doodles: clapperboard loader, reel, megaphone
  Icon.js                Small hand-drawn icon set
  InstallBanner.js       "Install Shot Ready" button (Chrome/Edge/Android)
  RegisterSW.js          Registers the service worker
app/manifest.js          Web app manifest (name, icons, full-screen)
public/sw.js             Service worker: offline caching
public/icons/            App icons (normal, maskable, Apple)
  Field.js               Labelled input + error message, used everywhere
  SectionHeading.js      English heading + Malayalam sub-label
lib/
  storage.js             The data model, plus load/save to localStorage
  sort.js                Time parsing, sorting, timeline building
  parseScenes.js         Plain-text scene parser
  share.js               Encode/decode the sheet into the URL with lz-string
  format.js              Date formatting, Google Maps link
  sampleDay.js           Sample data
tests/                   vitest tests for the lib/ functions
```

**The data model** (`lib/storage.js`) is the only shape in the app:

```js
{
  shootDay: { title, date, location, generalCall, notes },
  scenes:   [{ id, number, description, time }],
  cast:     [{ id, name, character, callTime }]
}
```

A few decisions worth calling out:

- **Times are compared as minutes since midnight**, never as text. As strings, `"10:00"` sorts before `"9:00"`.
- **localStorage is only read inside `useEffect`**, because the server render has no `localStorage`. Reading it during render would cause a hydration mismatch.
- **The share data goes in the URL hash (`#`)**, which browsers never send to a server, so the sheet stays between the people sharing it.
- **Colour code**: gold = general call, teal = cast, coral = scenes, violet = notes. It's the same in the editor, the call sheet and the PDF, so anyone can spot their rows at a glance.
- **The PDF keeps its colours**: every colour is a CSS variable, and the print stylesheet swaps them for darker shades on white. One small block of CSS turns the dark app into a light, coloured printout.
- **Offline**: the service worker serves build files cache-first (their names change every deploy, so they're never stale) and pages network-first, falling back to the cache. A new deploy shows up straight away, and the app still opens with no signal. Share links keep working offline because the data is in the link itself.
- **The timeline is hidden in print**: it repeats the Scenes and Cast lists, and leaving it out keeps the printout on one page.

## Screenshots

_Add screenshots here: editor, call sheet on a phone, share sheet, printed PDF._

## How I used AI tools

_To fill in._

## What I cut / what I'd do next

- **Real AI parsing** of messy scene lists and script breakdowns (the current parser is rule-based on purpose: no API keys, predictable, testable).
- **Crew departments**: camera, art, costume, makeup, each with its own call time.
- **Weather** and sunrise/sunset for the location, which matters for golden-hour scenes.
- **Multiple shoot days**: a schedule across the whole production, not one day.
- **Real PDF export** (generated file) instead of relying on the browser's print dialog.
- **Cloud sync**, so the AD's edits reach everyone without re-sharing the link.

## Time spent

_To fill in._
