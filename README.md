# مَصْهَرَةُ الجُذُور · The Root Foundry

A cozy, installable mobile PWA Arabic morphology (Sarf) word-minting game with **5-round shifts** and a **full-size interactive Sarf Pattern & Conjugation Chart**.

You are the apprentice at a brass-and-steam word foundry: read the commission ticket, pick the right pattern mold, fit the three root letters into their sockets, and pull the forge lever.

**Play now:**
- **Single-file / offline:** open [`index.html`](./index.html) in any modern browser.
- **As an installable mobile PWA:** serve the project folder over HTTP/HTTPS (e.g. `npx serve .` or GitHub Pages/Netlify), then tap **Install** (Android/Chrome/Edge) or **Share → Add to Home Screen** (iOS Safari). The service worker caches the app shell, icons, and fonts for offline play.

---

## What’s inside

### 1. 5-Round Shifts (30 hand-authored orders, 13 molds)

- **Story shifts (5 × 5 rounds = 25 orders).** First Spark (`كتب`), The Lesson Forge (`درس`), Key & Gate (`فتح`), The Scholar's Bench (`علم`), Word Bazaar (`خبز`, `صنع`, `جمع`, `قرأ`, `طبخ`). Each shift introduces new molds and unlocks the next.
- **Twist shift — The Melt (5 rounds).** Hollow, doubled, and defective roots refuse to sit still in plain molds. Press **أَذِبْ / MELT** before forging:
  - `قَاوِل` → `قَائِل` (speaker / one who says)
  - `مَبْيُوع` → `مَبِيع` (sold)
  - `مَادِد` → `مَادّ` (one who extends)
  - `مَقْوُول` → `مَقُول` (said / spoken)
  - `مَدْعُوو` → `مَدْعُوّ` (invited / guest)
- **Rush Hour (60 seconds).** Unlocks after The Melt. Draws shuffled orders from all 25 core orders with Flow up to ×9 and a −3 s penalty per mistake.

### 2. Full-Size Interactive Sarf Pattern Chart (`#chart`)

Accessible from the top bar, hero banner, mobile bottom navigation bar, or PWA shortcut:

1. **Forms I–X Matrix (`الأَوْزَان العَشَرَة`):** All 10 standard triliteral verb forms across Past Active, Present Active, Imperative, Verbal Noun (`المَصْدَر`), Active Participle, Passive Participle, Past Passive, and Present Passive — with curated, hand-vetted root packs (`ف ع ل`, `ك ت ب`, `ع ل م`, `ف ت ح`, `د ر س`).
2. **14-Person Conjugation (`التَّصْرِيف الكَامِل`):** Complete pronoun paradigm (`هُوَ` → `نَحْنُ`, singular/dual/plural, masc/fem) across Past Active, Present Active, Past Passive, Present Passive, and Imperative.
3. **Doors, Nouns & Rules (`الأَبْوَاب وَالمُشْتَقَّات`):** All 6 classical Form I vowel doors (`الأَبْوَاب السِّتَّة`), 22 derived noun/masdar/plural patterns, and 7 weak & geminate melt rules (`الإِعْلَال وَالإِدْغَام`).

**Study tools:**
- **Search** (Arabic with or without harakat, form name, or English gloss)
- **Game molds** filter & **Codex discovery badges** (`★` in Codex, `◆` playable mold)
- **Study veil** quiz mode (blur answers and tap individual cells to reveal)
- **Compact** full-width density toggle & sticky first column for mobile horizontal scrolling
- **Cell Inspector** with enlarged vocalized Arabic, morphological breakdown, and **Hear it** Arabic TTS

### 3. Mobile PWA Experience

- `manifest.webmanifest` with standalone display, portrait lock, theme color (`#152927`), shortcuts (**Full Sarf Chart**, **Foundry Map**), and crisp Foundry PNG icons (`192`, `512`, `maskable 512`, `apple-touch-icon`).
- `sw.js` offline service worker (registered only on `http:`/`https:` so `file://` stays error-free) with update notification toast and offline/online status toasts.
- Safe-area inset support (`viewport-fit=cover`, `env(safe-area-inset-*)`), sticky mobile bottom navigation (`Shifts`, `Forge`, `Sarf Chart`, `Codex`), compact single-row mobile header on Map/Chart screens, `touch-action` tuning, and subtle haptic feedback (`navigator.vibrate`, muted when audio is muted).

---

## Content & molds (13 collectible Codex molds)

`فَعَلَ` · `فَاعِل` · `مَفْعَل` · `مَفْعُول` · `مَفْعَلَة` · `فَعَّلَ` · `مُفَعِّل` · `تَفْعِيل` · `مِفْعَال` · `اِفْتَعَلَ` · `اِفْتِعَال` · `اِسْتَفْعَلَ` · `فَعَّال`

All Arabic forms in both the game and the full Sarf chart are hand-verified and fully vocalized.

---

## Project layout

```text
index.html               ← generated self-contained app (open or host)
manifest.webmanifest     ← PWA manifest & app shortcuts
sw.js                    ← offline caching service worker
icons/                   ← generated PNG app icons (180, 192, 512, maskable)
scripts/
  generate-icons.mjs     ← zero-dependency pure-Node PNG icon generator
build.mjs                ← inlines src/ CSS + JS into root index.html
src/
  index.html             ← page shell, PWA tags, bottom nav, Sarf Chart screen
  styles.css             ← full Foundry visual system, mobile PWA & chart CSS
  content.js             ← 13 molds, 6×5 = 30 orders, Rush config, tips
  sarf-data.js           ← Forms I–X matrix, 14-person conj, 6 doors, nouns & weak rules
  icons.js               ← inline SVG icon set
  audio.js               ← Web Audio synthesized SFX
  app.js                 ← game logic, Sarf chart engine, haptics, PWA SW/install
README.md
```

### Rebuilding

```bash
node scripts/generate-icons.mjs   # only needed if changing icon artwork
node build.mjs                    # rebuilds root index.html
```

---

## Verification

- All 30 orders across 6 shifts × 5 rounds validated programmatically against exact Unicode `assembleWord` assembly (and `naiveWord` for all 5 Melt orders).
- All 13 Codex molds, 5×10×8 Forms matrix cells, 5×14 pronoun conjugation rows, 6 Form I doors, 22 derived nouns, and 7 weak/geminate rules validated in Node.
- PWA manifest JSON, PNG signatures/dimensions, service worker HTTP 200 delivery, and JS syntax checked.
- Visually and interactively verified in headless browser across desktop (`1280×800`) and mobile (`390×844`): Map (`0 / 30`, `5 rounds`), Shift 1 launch (`Order 1 of 5`), all 3 Sarf Chart tabs, root switching, Study Veil quiz mode, Cell Inspector, and sticky mobile bottom navigation with zero console errors.
