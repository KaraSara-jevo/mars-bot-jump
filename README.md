# Mars Bot Jump

A client-side endless runner made with React, Vite, Tailwind CSS, and HTML Canvas. Jump over Martian debris, collect independent power-ups, and beat your local best distance.

Runs begin with low ground rocks and build into rusted barriers, shards, low- and high-flying debris, ground-to-air combos, and occasional twin-rock waves. Obstacle spacing tightens while the scrolling speed and taller hazards ramp up with distance.

## Run locally

```sh
npm install
npm run dev
```

## Controls

- Press **Space**, **Arrow Up**, or tap/click the game to jump.
- Hold the jump input briefly to jump higher; release to fall sooner.
- Collect a teal shield core, orange double-jump thruster, cyan float core, or gold high-jump core for temporary abilities.
- Power-ups stack independently; collecting the same type refreshes its timer, and the HUD shows all active abilities.
- A double-jump core enables one mid-air jump per takeoff for seven seconds; a high-jump core boosts ground jumps, and a float core slows falls.
- Use the sound button in the HUD to mute or enable sound.

The run starts at 330 px/s and accelerates smoothly toward 650 px/s. Obstacle gaps are paced in world distance and divided by the current speed, so the reaction window tightens as the run gets faster.

## Deploy to GitHub Pages

The project uses Vite's relative `base: './'`, so built scripts, styles, and public assets work from a GitHub project subpath or a custom domain. The GitHub Actions workflow builds `dist/` and deploys it whenever code is pushed to `main`.

### First deployment

1. Create a new, empty repository on GitHub. In a terminal, open this project folder and run:

   ```sh
   git init
   git add .
   git commit -m "Initial Mars Bot Jump release"
   git branch -M main
   git remote add origin https://github.com/<USERNAME>/<REPOSITORY>.git
   git push -u origin main
   ```

   Replace `<USERNAME>` and `<REPOSITORY>` with your GitHub account and repository name. If this folder is already a Git repository, skip `git init`.
2. On GitHub, open the repository's **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
3. Open the **Actions** tab and confirm that **Deploy to GitHub Pages** succeeds. The published URL appears in the workflow run and under **Settings → Pages**. Later pushes to `main` deploy automatically.

### Troubleshooting

- **A 404 at the project URL:** Confirm Pages uses **GitHub Actions**, the deployment workflow completed, and the URL includes `/<REPOSITORY>/` for a project site.
- **A blank page or missing JS/CSS/assets:** Keep `base: './'` in `vite.config.js` and use paths that match the filename's case exactly. Rebuild and push if `base` or an asset path changes.
- **404 after refreshing a nested URL:** This game does not use client-side routes; open the published project root. GitHub Pages does not automatically provide SPA route fallback for future routes.
- **Works locally but fails in Actions:** Linux paths are case-sensitive. Check that every import's spelling and capitalization exactly match its file and directory names.

## Build and lint

```sh
npm run build
npm run lint
```
