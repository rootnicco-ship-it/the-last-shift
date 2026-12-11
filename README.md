# THE LAST SHIFT

> *One more night. One more shift. How much longer can you keep going?*

**THE LAST SHIFT** is a cinematic psychological thriller you play in your web browser. You are a young doctor on your third overnight shift in a row. Over one long night you make **12 decisions** across **3 chapters**, while exhaustion slowly changes what you see, what you can say, and how the people around you treat you. There are **4 endings**.

- Built with **React**, **Vite**, plain **JavaScript** and **CSS**
- No accounts, no database, no paid services — everything runs in the browser
- All backgrounds are drawn in code, and all sound is generated live, so there are no image or audio files to break
- Progress saves automatically (refreshing the page never loses your place)
- Works on desktop and mobile, in Chrome and Safari
- Keyboard-friendly, with reduced-motion support and large-text mode

---

## Contents

1. [Run the game on your computer](#1-run-the-game-on-your-computer)
2. [Test the game](#2-test-the-game)
3. [Upload it to GitHub](#3-upload-it-to-github)
4. [Publish it as a live website](#4-publish-it-as-a-live-website)
5. [How the project is organized](#5-how-the-project-is-organized)
6. [How to change the story](#6-how-to-change-the-story)
7. [How the game logic works](#7-how-the-game-logic-works)
8. [Troubleshooting](#8-troubleshooting)

---

## 1. Run the game on your computer

You only need to do steps 1–3 once.

**Step 1 — Install Node.js.**
Node.js is the free program that builds and runs the game while you work on it.
Go to **https://nodejs.org**, download the version marked **LTS**, and install it like any other app.

**Step 2 — Unzip the project.**
Unzip `the-last-shift.zip` somewhere easy to find, such as your Desktop or Documents folder. You should end up with a folder called `the-last-shift`.

**Step 3 — Open a terminal in that folder.**
The *terminal* is a window where you type commands.

- **Mac:** open the **Terminal** app. Type `cd ` (with a space after it), drag the `the-last-shift` folder into the Terminal window, and press **Enter**.
- **Windows:** open the `the-last-shift` folder in File Explorer, click the address bar at the top, type `cmd`, and press **Enter**.

Now install the game's building blocks (this downloads a folder called `node_modules`; it takes a minute):

```bash
npm install
```

**Step 4 — Start the game.**

```bash
npm run dev
```

The terminal will show a line like `Local: http://localhost:5173/the-last-shift/`. Hold **Ctrl** (Windows) or **Cmd** (Mac) and click that link, or copy it into your browser.

The game reloads by itself whenever you save a change to a file. To stop it, click the terminal and press **Ctrl + C**.

> Next time you want to play or edit, you only need Step 3 (open the terminal in the folder) and Step 4 (`npm run dev`).

---

## 2. Test the game

### Automatic story check

```bash
npm test
```

This plays the whole game **40,000 times** with random choices in a few seconds, and checks that:

- every decision shows 2–4 choices, with at least 2 you can pick
- a responsible "ask for help / arrange a handoff" option is always available
- every stat always stays between 0 and 100
- all 4 endings can be reached
- 5 scripted playthroughs reach the ending they're supposed to (including a very exhausted doctor who still earns a good ending)

If something is wrong it tells you exactly which scene and choice. Run it after you change the story.

### Check the finished website

```bash
npm run build
npm run preview
```

`build` creates the final website in a `dist` folder. `preview` lets you open that exact version in your browser — this is what visitors will see.

### Manual checklist

- [ ] The title screen shows **Start Game**, **How to Play**, **Settings** and **Credits**
- [ ] **Enable sound** starts quiet hospital ambience; the speaker icon or the **M** key mutes it
- [ ] Choices can be picked with the mouse, by tapping, or with keys **1–4**
- [ ] After each choice you see what happened and how your numbers changed
- [ ] The exhaustion bar turns from blue → amber → red
- [ ] **J** opens the journal of your decisions
- [ ] Refresh the page mid-game → the title screen offers **Continue**, and Continue takes you back to the same scene
- [ ] The restart button (circular arrow) asks before restarting
- [ ] Try it on your phone, or make the browser window narrow

### Walkthrough to see every ending (spoilers!)

| Ending | Choices, in order (1–12) |
|---|---|
| **A New Beginning** | Ask Dr. Reyes to help prioritize · Ask Dr. Reyes to review both · Discuss how stressful work has been · Get something to eat · Admit you're struggling · Ask a senior doctor · Explain why you're frustrated · Take a proper break · Admit you're exhausted · Explain you need someone to take over · Complete and honest handoff · Should have asked for help earlier |
| **Stronger Together** | Take a moment to collect your thoughts · Ask Daniel to take one case · Talk about your personal life · Buy water · Ask him to help review your workload · Ask a coworker to double-check · Apologize and listen · Ask someone to cover · Ask Daniel to help arrange a handoff · Work with Daniel as a team · Ask Daniel to help organize · Teamwork matters more |
| **The Breaking Point** | Go through the list yourself · Manage both without assistance · Avoid the conversation · Caffeinated drink · Tell him to leave you alone · Skim it and sign · Walk away · Continue working · Insist you can finish · Manage everything independently · Leave without communicating · Simply needed to push through |
| **The Unfinished Shift** | Collect your thoughts · Coordinate with the team · Tell him you're completely fine · Caffeinated drink · Just a long night · Review carefully · Explain why you're frustrated · Sit quietly and think · Admit you're exhausted · Manage everything independently · Admit details need verifying · Underestimated how exhausted you were |

---

## 3. Upload it to GitHub

GitHub is a free website that stores your project online. It can also host the game as a live website (next section).

First, create a free account at **https://github.com**.

### Option A — GitHub Desktop (easiest, no commands)

1. Download and install **GitHub Desktop** from **https://desktop.github.com** and sign in.
2. Choose **File → Add Local Repository…** and select your `the-last-shift` folder.
   It will say this folder isn't a repository yet — click **create a repository**, keep the name `the-last-shift`, and click **Create Repository**.
3. Click **Publish repository** (top bar).
   - Name: `the-last-shift`
   - Untick **Keep this code private** if you want a free public website
   - Click **Publish Repository**

Whenever you change something later: open GitHub Desktop, type a short summary bottom-left (for example "Rewrote chapter 2"), click **Commit to main**, then **Push origin**.

### Option B — Using the terminal

1. On GitHub, click **+ → New repository**, name it exactly `the-last-shift`, choose **Public**, and **don't** tick "Add a README". Click **Create repository**.
2. In your terminal, inside the project folder, run these one at a time (replace `YOUR-USERNAME` with your GitHub username):

```bash
git init
git add .
git commit -m "First version of THE LAST SHIFT"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/the-last-shift.git
git push -u origin main
```

> **Why isn't `node_modules` uploaded?** The `.gitignore` file tells Git to skip it (and the `dist` build folder). They're huge and can be re-created any time with `npm install` and `npm run build`.

---

## 4. Publish it as a live website

The project already contains an automatic publishing recipe (`.github/workflows/deploy.yml`). You just have to switch it on once:

1. Open your repository on github.com.
2. Click **Settings** → **Pages** (in the left menu).
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Click the **Actions** tab at the top of your repository. You'll see "Deploy to GitHub Pages" running. If nothing is running, click it, then **Run workflow**.
5. When it shows a green tick (about 1–2 minutes), your game is live at:

```
https://YOUR-USERNAME.github.io/the-last-shift/
```

From now on, every time you push a change, the website updates itself automatically.

> **Renamed the repository?** Open `vite.config.js` and change `base: '/the-last-shift/'` to match the new name, e.g. `base: '/my-new-name/'`.

---

## 5. How the project is organized

```
the-last-shift/
├── index.html                  The single web page the game lives in
├── package.json                Project name, commands, and the libraries it uses
├── vite.config.js              Build settings (including the GitHub Pages path)
├── .gitignore                  Files Git should skip
├── .github/workflows/deploy.yml  Automatic publishing to GitHub Pages
├── public/favicon.svg          The little icon in the browser tab
├── scripts/simulate.mjs        The automatic story checker (npm test)
└── src/
    ├── main.jsx                Starts the app
    ├── App.jsx                 Switches between title screen and game; panels
    ├── data/                   ← STORY CONTENT (edit these to change the story)
    │   ├── story.js            All 12 scenes, their choices, and the critical event
    │   ├── endings.js          The 4 endings and the rules that pick one
    │   └── chapters.js         Chapter title cards and how fast the night wears you down
    ├── game/                   ← GAME LOGIC
    │   ├── conditions.js       Every threshold rule (>= 80, <= 30, …) in one place
    │   └── engine.js           Applies choices, passes time, triggers events and endings
    ├── state/                  ← GAME STATE & SAVING
    │   ├── useGame.js          Connects the engine to React, auto-saves
    │   ├── useSettings.js      Sound, text speed, text size, motion settings
    │   └── storage.js          Reads/writes your browser's localStorage
    ├── audio/
    │   └── soundManager.js     Synthesized ambience and sound effects
    ├── components/             ← UI PIECES (React components)
    │   ├── TitleScreen.jsx     The opening screen
    │   ├── GameScreen.jsx      The in-game layout
    │   ├── TopBar.jsx          Logo, chapter, clock, menu buttons
    │   ├── SceneView.jsx       Scene text, dialogue, choices, consequences
    │   ├── StatusPanel.jsx     Exhaustion bar and the other stats
    │   ├── ChapterCard.jsx     Full-screen chapter title cards
    │   ├── EndingScreen.jsx    Ending screen with your summary
    │   ├── Journal.jsx         Decision history
    │   ├── InfoPanels.jsx      How to Play, Settings, Credits
    │   ├── Modal.jsx           Reusable pop-up panel and confirm dialog
    │   └── Backdrop.jsx        Code-drawn cinematic backgrounds
    └── styles/                 ← STYLING
        ├── base.css            Colors, fonts, buttons, accessibility
        ├── backdrop.css        Background palettes per chapter + exhaustion effects
        ├── title.css           Title screen
        ├── game.css            Gameplay screen and mobile layout
        ├── ending.css          Ending screens
        └── modal.css           Pop-up panels
```

**Rule of thumb:** to change *what happens*, edit `src/data/`. To change *how it looks*, edit `src/styles/`. To change *the rules*, edit `src/game/conditions.js`.

---

## 6. How to change the story

Open `src/data/story.js`. Every scene looks like this (simplified):

```js
c1_vending: {
  id: 'c1_vending',
  chapter: 1,
  decision: 4,
  time: '1:52 AM',
  title: 'The Vending Machine',
  backdrop: 'vending',
  narration: (s) => [
    'At the end of the east corridor, the vending machine glows…',
    ...when(isEnergyLow(s), 'Your hands are slightly unsteady.'),   // only if energy is low
  ],
  choices: [
    {
      id: 'water',
      label: 'Buy a bottle of water.',
      effects: { energy: 5, exhaustion: -3, judgment: 2 },   // how numbers change
      consequence: () => ['You finish half the bottle…'],      // what you read next
      journal: 'Chose water and drank it.',                     // journal entry
    },
    // …more choices
  ],
  next: 'c2_first_warning',   // the scene that comes after
},
```

**Change some words:** edit the text between the quote marks and save. If your text contains an apostrophe inside `'single quotes'`, write it as `\'` — or use "double quotes" around the whole line instead.

**Change the numbers:** edit `effects`. Positive numbers go up, negative numbers go down.

**Lock or hide a choice:**

```js
enabled: (s) => !isExhausted(s),                 // locked when exhaustion >= 80…
lockedText: 'You can\'t focus on this right now.', // …with this explanation
show: (s) => isTired(s),                          // or: only appears when exhaustion >= 50
```

**Add a new scene:** copy a whole scene block, give it a new name and `id`, change the previous scene's `next` to point at it, and point your new scene's `next` at whatever comes after. Then run `npm test` to make sure everything still connects.

**Available backgrounds** (`backdrop:`): `corridor`, `waiting`, `bays`, `staffroom`, `vending`, `workstation`, `records`, `breakroom`, `nightstation`, `trauma`, `handoff`, `dawn`, `critical`.

---

## 7. How the game logic works

### The four numbers (all kept between 0 and 100)

| Stat | Starts at | Goes up when… | Goes down when… |
|---|---|---|---|
| **Exhaustion** | 20 | time passes, you work without breaks, you push through alone | you rest, take breaks, or share the load |
| **Coworker Trust** | 50 | you're honest and respectful, you work as a team | you're dismissive, rude, or walk away |
| **Energy** | 70 | you eat, drink water, rest (caffeine gives a short boost, then a crash) | time passes |
| **Judgment** | 70 | you slow down, double-check, ask for clarification | you rush or skip details |

Every time you move to the next scene, the night wears on: exhaustion rises and energy falls (more in later chapters). If **energy ≤ 25**, exhaustion rises faster.

### The rules (from `src/game/conditions.js`)

```js
exhaustion >= 80   → some options lock, narration changes, coworkers become concerned
exhaustion >= 100  → a critical exhaustion event interrupts the story
exhaustion <= 30   → you're alert: extra dialogue options appear
exhaustion >= 50   → shortcuts start appearing as tempting options
trust >= 70        → coworkers offer extra help (bigger rest, someone takes patients)
trust <= 30        → coworkers stop approaching you; Amara comes instead of Daniel; team options lock
judgment <= 40     → you need to double-check; some careful options lock
```

A responsible option to **ask for help or arrange a handoff** is always available — the automatic test checks this.

### How the ending is chosen (from `src/data/endings.js`)

The game counts things you did — how often you asked for help, were honest, brushed off warnings, worked as a team, took real rest — and combines them with your final trust and the kind of handoff you gave:

1. **The Breaking Point** — you left without a proper handoff after ignoring warnings or losing the team's trust; or you brushed off warning after warning while refusing help.
2. **The Unfinished Shift** — the night wasn't resolved responsibly: thin honesty, too little help, or a poor handoff.
3. **Stronger Together** — a responsible night *and* high trust (70+) with real teamwork.
4. **A New Beginning** — a responsible night defined by honesty about your limits.

Exhaustion alone never decides the ending. A doctor at 90+ exhaustion who tells the truth and arranges a handoff can still earn a good ending.

---

## 8. Troubleshooting

**`npm` is not recognized / command not found** — Node.js isn't installed, or the terminal was open before you installed it. Install Node.js (LTS), then close and reopen the terminal.

**The page is blank after publishing** — check that `base` in `vite.config.js` matches your repository name exactly, including the slashes: `'/the-last-shift/'`.

**The Actions tab shows a red ✗** — click it to read the error. Most often Pages isn't switched on yet: go to **Settings → Pages** and set Source to **GitHub Actions**, then re-run the workflow.

**No sound** — sound only starts after you click **Enable sound** (browsers block automatic audio). On iPhone, make sure the silent switch is off.

**I want to start completely fresh** — click the restart button in the game, or clear your browser's site data for the page.

**Fonts look different offline** — the game uses free Google Fonts. Without internet it falls back to similar built-in fonts; everything still works.

---

*THE LAST SHIFT is a work of fiction. Characters, events and the hospital are invented, and nothing in it is medical advice.*
