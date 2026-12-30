# Feature Plan — Mobile PWA, 5-Round Progression & Full Sarf Pattern Chart

**Project:** The Root Foundry (`Sarf-Master`)  
**Created:** 2026-12-30  
**Goal:** Upgrade The Root Foundry into an installable, offline-capable mobile PWA game, expand every shift to 5 rounds (30 total orders + 13 collectible molds), and add a full-size interactive Arabic Sarf pattern & conjugation chart covering all standard combinations.

---

## Architecture & Scope Summary

1. **Keep single-file `index.html` working** via `node build.mjs` (both for direct `file://` play and hosted HTTP/HTTPS PWA play), while adding modular source files under `src/` and PWA assets at the project root.
2. **Mobile PWA layer:**
   - `manifest.webmanifest` with standalone display, portrait orientation, theme/background colors, shortcuts (`Continue Forging`, `Full Sarf Chart`, `Rush Hour`), and PNG/SVG icons (`192`, `512`, `maskable 512`, `apple-touch-icon 180`).
   - `sw.js` service worker (registered only on `http:`/`https:` so `file://` stays error-free) with offline caching, stale-while-revalidate for fonts/runtime assets, and instant update notification toast.
   - `scripts/generate-icons.mjs` pure-Node PNG generator (zero npm dependencies) creating crisp Foundry emblem icons.
   - Mobile app ergonomics: `viewport-fit=cover`, Apple PWA meta tags, safe-area inset padding, `touch-action` tuning, haptics (`navigator.vibrate`), sticky mobile bottom navigation bar (`Map`, `Forge`, `Chart`, `Codex`), install-app CTA (`beforeinstallprompt` + iOS hint), and mobile reset-button label fix.
3. **5-Round Shift Expansion (6 shifts × 5 rounds = 30 orders):**
   - Add 4 foundational, high-value Arabic Sarf molds (`فَعَلَ`, `فَعَّلَ`, `اِفْتِعَال`, `تَفْعِيل`) bringing the Codex to **13 molds**.
   - Expand Shifts 1–5 and Twist (The Melt) from 4/3 orders to **5 rounds each**:
     - Shift 1 (`كتب`): add `كَتَبَ` (`fa3ala` — Form I past verb)
     - Shift 2 (`درس`): add `دَرَّسَ` (`fa33ala` — Form II past verb)
     - Shift 3 (`فتح`): add `اِفْتِتَاح` (`ifti3aal` — Form VIII verbal noun)
     - Shift 4 (`علم`): add `تَعْلِيم` (`taf3iil` — Form II verbal noun)
     - Shift 5 (`Word Bazaar`): add `طَبَّاخ` (`طبـخ`, `fa33aal` — cook/chef)
     - Twist (`The Melt`): add `مَقُول` (`قول`, `mafool`, naive `مَقْوُول`) and `مَدْعُوّ` (`دعو`, `mafool`, naive `مَدْعُوو`)
   - Update shift round badges, blurbs, icons (`cook`, `writeVerb`, `teachVerb`, `opening`, `education`, `spoken`, `invited`), Rush Hour pool (now 25 core orders), and `localStorage` backward compatibility.
4. **Full-Size Interactive Sarf Pattern Chart (`#chartScreen`):**
   - New dedicated screen + `src/sarf-data.js` module with 100% hand-verified, fully vocalized Arabic morphology data:
     - **Forms I–X Matrix (`الأَوْزَان العَشَرَة`):** Past, Present, Imperative, Masdar, Active Participle, Passive Participle, Passive Past, Passive Present — with curated root selector (`ف ع ل` template, `ك ت ب`, `ع ل م`, `ف ت ح`, `د ر س`).
     - **14-Person Conjugation Table (`التَّصْرِيف الكَامِل`):** All 14 standard Arabic pronouns (`هُوَ` → `نَحْنُ`) across Past Active, Present Active, Past Passive, Present Passive, and Imperative — with root selector (`ف ع ل`, `ك ت ب`, `ف ت ح`, `ع ل م`, `د ر س`).
     - **Doors, Derived Nouns & Weak Rules (`الأَبْوَاب وَالمُشْتَقَّات`):** All 6 Classical Form I Doors (`الأَبْوَاب السِّتَّة`), Place/Time/Instrument/Intensive/Elative noun molds, and Weak/Geminate Melt transformations (`الإِعْلَال وَالإِدْغَام`).
   - Interactive study tools:
     - Search / filter (`All`, `Game Molds`, `Verbs`, `Nouns`, `In Codex`).
     - Density toggle (`Comfort` / `Compact`) + sticky first column for horizontal scrolling on narrow mobile screens.
     - **Study Veil (Quiz mode):** blur/hide answers and tap individual cells to reveal for active recall.
     - **Cell Inspector bar/sheet:** tap any Arabic cell to inspect enlarged vocalized form, morphological label, root/form tags, Codex status, and **Hear it** Arabic TTS button.
5. **Build & Verification:**
   - Update `build.mjs` to inline `src/sarf-data.js` into `index.html` and verify PWA assets.
   - Run automated Node validation script checking:
     - JS syntax across all `src/*.js` and `sw.js`
     - All 30 orders (`assembleWord` exact match for non-twist and `naiveWord` for twist, unique IDs, distinct distractors, valid pattern IDs and icon names)
     - All Sarf chart tables completeness (10 forms, 14 pronouns, 6 doors, derived nouns, weak rules)
     - PWA manifest JSON validity, icon PNG dimensions/signatures, and built `index.html` sanity.
   - Verify UI visually/functionally via headless browser if available, or report exact test coverage.

---

## Execution Checklist

- [ ] 1. Create `docs/feature-plan.md` (this file)
- [ ] 2. Generate PWA PNG icons, `manifest.webmanifest`, and `sw.js`
- [ ] 3. Add `src/sarf-data.js` with complete, vetted Forms I–X, 14-person conjugation, 6 Form I doors, derived nouns, and weak/geminate rules
- [ ] 4. Expand `src/content.js` and `src/icons.js` to 5 rounds per shift (30 orders, 13 molds, new icons)
- [ ] 5. Update `src/index.html` and `build.mjs` (PWA meta tags, install prompt hook, mobile bottom nav, full-size `#chartScreen`, script bundling)
- [ ] 6. Update `src/app.js` (chart rendering/filtering/quiz veil/inspector, haptics, PWA registration & install prompt, mobile nav sync, 5-round UI labels)
- [ ] 7. Update `src/styles.css` (PWA safe-area & mobile bottom nav, full-size Sarf chart matrix styling, responsive polish, bug fixes)
- [ ] 8. Rebuild `index.html`, run comprehensive automated validation tests, and visually verify
- [ ] 9. Update `README.md` and archive `docs/feature-plan.md` to `docs/archive/`
