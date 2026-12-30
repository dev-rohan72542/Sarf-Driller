# Feature Plan — Push The Root Foundry to GitHub

**Project:** The Root Foundry (`Sarf-Master`)  
**Created:** 2026-12-30  
**Goal:** Prepare the project as a clean Git repository (`.gitignore` including `.netlify`, `netlify.toml` optional for later deploy), create an initial commit on `main`, and push to GitHub once the target repository URL or GitHub plugin account is available.

## Steps
1. Create `.gitignore` excluding `.netlify/`, `node_modules/`, OS/editor clutter, and `.env*`.
2. Initialize git repository (`git init -b main`) and create the initial commit with all project files.
3. Push to GitHub (via user-provided repository URL or GitHub plugin after sign-in).
4. Archive `docs/feature-plan.md` to `docs/archive/`.
