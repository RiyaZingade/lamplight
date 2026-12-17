# Lamplight study rooms

A cosy Pomodoro timer: your critter studies in a 3D library, cafe, plant shop, train
or city balcony, walks to a break cafe when the timer rings, and a small generative
jazz trio plays in the background. Everything runs in the browser with no internet
connection needed. The two Kokonut UI components are pre-built into
`assets/widgets/`, so you only need a build step if you change them (see below).

## Run it

Browsers block parts of the app when it is opened as a `file://` page, so serve
the folder over HTTP. From this folder, run one of:

```sh
python3 -m http.server 8000        # comes with macOS
# or
npx serve -l 8000                  # needs Node.js
```

Then open <http://localhost:8000>. Stop the server with `Ctrl+C`.

- <http://localhost:8000/> is the app. Your room, character and timer settings are
  saved in the browser (localStorage).
- <http://localhost:8000/stats.html> is your **Stats** page (also linked in the header).
- <http://localhost:8000/screens.html> shows the designed screens side by side.

## To-do notepad

Click the little **To-do** notebook above the music player (bottom right). Type a task and press Enter (or the + button), tick
the box to cross it off (your critter cheers), and use **Clear crossed off** to tidy
up. Your first unfinished task shows as "Up next" under the timer. Tasks are saved in
the browser.

## Day and night

The sun/moon button at the top right switches every room between day (daylight
outside, lamps off) and night (stars or city lights outside, every lamp, pendant and
fairy light on). The first time, it follows your clock (night from 7pm to 7am);
after that it remembers your choice.

## Music player

The bottom-right card is Kokonut UI's **Now Playing**, recoloured to match the room
(navy and gold at the desk, pink at the break cafe). Play/pause and the skip buttons
drive the jazz trio; the three tracks are the three moods. Volume and the Spotify
link are in the **Music** panel.

## Stats

Every second the focus timer runs is counted, along with each finished focus round,
per day, in the browser (localStorage key `lamplight-stats`). `stats.html` shows today,
this week, your streak, your best day and your all-time total, plus Kokonut UI's
**Activity Terrain** for the last 26 weeks (drag to turn it, or switch to Flat). With no
data yet, **Preview with sample data** shows how it looks.

## Rooms

Library, Cafe, Plant shop, **Train** (a study carriage with hills, cottages and
telegraph poles rolling past) and **Balcony**, a cafe balcony over a city street with
people walking and cars driving by; at night the street lamps, windows, awning and
string lights come on. To add a room, write a
function in the `ROOMS` object in `js/study-room.js`, give it a keeper in
`KEEPERS`, and add its button to `ROOMS` in `Main.dc.html`.

You can open the app in a given state with URL parameters, e.g.
`/?room=plants&panel=timer` or `/?mode=together&phase=short`:

| Parameter | Values |
| --- | --- |
| `room` | `library`, `cafe`, `plants`, `train`, `balcony` |
| `time` | `day`, `night` (overrides your saved choice) |
| `mode` | `solo`, `crowd`, `together` |
| `panel` | `none`, `timer`, `todo`, `character`, `music`, `people` |
| `phase` | `focus`, `short`, `long` |
| `calm` | `1` keeps the scene still until you start the timer or the music |

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Entry page. Loads the scripts and mounts the `Main` component. |
| `stats.html` | The Stats page. |
| `Main.dc.html` | The app itself: layout, styles and the timer, panel and character logic. |
| `js/study-room.js` | The 3D rooms and critters (three.js). |
| `js/study-jazz.js` | The generative jazz and the chime (Web Audio). |
| `js/dc-runtime.js` | Small runtime that renders `.dc.html` components with React. Generated; don't edit. |
| `vendor/` | React 18.3.1, ReactDOM 18.3.1 and three.js r160, saved locally. |
| `fonts/` | DynaPuff and Nunito (SIL Open Font License 1.1). |
| `widgets/` | Source for the Kokonut UI components (React + Tailwind + shadcn, built with Vite). |
| `assets/widgets/` | The built components (`widgets.js`, `widgets.css`). Committed, so no build is needed to run. |

To change the app, edit `Main.dc.html` and reload the page.

## Changing the Kokonut UI components

They were added with the shadcn CLI and live in `widgets/src/components/kokonutui/`.
After editing them, rebuild (needs Node.js):

```sh
cd widgets
npm install        # first time only
npm run build      # writes ../assets/widgets/widgets.js and widgets.css
```

To add another shadcn component, run `npx shadcn@latest add <url>` inside `widgets/`.
If it rewrites imports to `from "cn"`, change them back to `from "@/lib/utils"` and
`npm uninstall cn` (the CLI did that here).

The bundle uses the page's own React and exposes one function:

```js
const w = LamplightWidgets.mount(element, 'NowPlaying', {
  tracks: [{ title: 'Snowed in', artist: 'Lamplight Trio', duration: 252, artwork: 0 }],
  playing: false,                       // controlled play state
  trackIndex: 0,                        // controlled track
  onPlayingChange: (on) => {},
  onTrackChange: (index) => {},
  accent: '#ffd27a',
  colors: { bg: '#1b2432', ink: '#fff6e4', sub: '#b9cbe0' },
});
w.update({ playing: true });            // merge new props
w.unmount();

LamplightWidgets.mount(element, 'ActivityTerrain', {
  data: [0, 25, 90 /* one number per day, oldest first */],
  endDate: '2026-12-16',
  title: 'Focus time',
  formatCount: (n) => n + ' min',
  colors: { bg: '#1b2432', levels: ['#26344a', '#6b5a48', '#a8783f', '#e0a64a', '#ffd27a'] },
});
```
# lamplight
