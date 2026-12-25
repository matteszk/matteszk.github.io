# matteszk.github.io

[Matthew Szklarz’s portfolio](https://matthewszklarz.com/) opens with **Bran Valley**, a real-time Three.js title sequence in the style of a late-1990s console game. [Play the intro](https://matthewszklarz.com/#play) or [go straight to the work](https://matthewszklarz.com/work/).

## The sequence

A black goat crosses a moonlit ridge from right to left. A kid catches up in the meadow. They run through a Transylvanian village and across the bridge before the camera circles Bran Castle. The final shot finds them drinking by the river as the sun sets over nine seconds. The moon rises and holds its position through the dissolve back to the ridge.

The scene renders at 720 × 405. Models and textures are generated locally, with a separate canvas for the glowing wordmark. The camera sequence runs for 56.75 seconds the first time. The overlap returns to 2.55 seconds into the first shot, so subsequent loops match the 54.2-second score.

## Controls and accessibility

- **Press Start**, clicking or tapping the scene, **Enter**, **Space** and **Skip intro** lead to /work/.
- **Pause** stops the scene and audio. Leaving the tab also suspends playback.
- **Sound** starts off. The browser requests the single music track, *Moon over Bran*, only when the visitor turns it on.
- **Left and right arrows** step between shots. **1–6** select shots directly. **L** toggles the title. [#dev](https://matthewszklarz.com/#dev) exposes these controls on screen.
- Visitors who prefer reduced motion land on /work/ by default. The portfolio brand links back to /#play, where they can choose Play from a still frame.
- The static moon and wordmark remain usable links without JavaScript or WebGL.

## Running locally

There's no build step, but the site has to be served over HTTP rather than opened as files: pages link to each other with root paths like `/work/` and `/#play`, and the intro uses root-relative asset URLs.

**Easiest (Mac):** run `bash preview.command` from the repo folder in Terminal. It starts a local server and opens the site in your browser.

In a git clone you can also double-click `preview.command`. If you downloaded the files instead (for example as a zip), macOS Gatekeeper blocks double-clicking the script; run it with `bash` as above, or clear the download flag once with `xattr -d com.apple.quarantine preview.command`.

Any of these work too:

```bash
bash preview.command
# or
python3 -m http.server 8000
# or
npx serve .
```

Then open `http://localhost:8000` and click through:

| Page | URL |
|------|-----|
| Intro | `http://localhost:8000/` |
| Work | `http://localhost:8000/work/` |
| Résumé | `http://localhost:8000/resume` |
| Shaolin Snacker | `http://localhost:8000/shaolin-snacks/` |
| Press Start case study | `http://localhost:8000/work/press-start/` |
| Hal's Big Dig case study | `http://localhost:8000/work/hals-big-dig/` |

**On your phone:** `preview.command` also prints a `Phone:` address like `http://192.168.1.23:8000`. Open it on a phone or tablet on the same Wi-Fi. If macOS asks whether Python can accept incoming connections, click **Allow**. Anyone on that network can open the preview while it runs, so stop it on public Wi-Fi.

Press **Ctrl+C** in the terminal window to stop the server.

## Deployment

Hosted on **GitHub Pages** from the `main` branch of the `matteszk.github.io` repository. Pushing to `main` deploys automatically.

Shaolin Snacker deploys with the rest of the site at `https://matthewszklarz.com/shaolin-snacks/`. Preview changes locally before merging them into `main`. No separate host or build command is required.

## Shaolin Snacker

The arcade is a self-contained page in **shaolin-snacks/**. Its styles and keyboard controls load only on that page. The portfolio's About section links to it, and its snack boxes link back to `/work/`, `/resume`, and LinkedIn.

Click the cabinet or **INSERT COIN(S)** to enter; the illuminated coin insert plays the quarter animation. **A/D** move, **W** jumps, **S** ducks in place, **J** punches, and **K** kicks. Kick low snacks, punch middle snacks, and jump-punch high snacks. **Escape** returns to the cabinet. After game over, **J** or **Enter** restarts. The best score stays in that browser's local storage.

The game includes the current cabinet, original hero sprite atlas and animated stockroom. It does not require the ChatGPT Sites service or a sign-in. Google Fonts supplies Press Start 2P, with a monospace fallback. This version is silent; the optional Toasty portrait is not configured. Old cabinet drafts and the earlier reference sprite sheet are not included.

Before deploying, check the cabinet and coin entry, movement and attacks, game-over/restart, Escape, and the three snack-box links. Also check `/work/` and `/resume` from the same local server. Game artwork credits are in **shaolin-snacks/ART-CREDITS.txt**.

## Custom domain

To use a custom domain:
1. Add a `CNAME` file at the repo root containing the domain, for example `matthewszklarz.com`.
2. Point the domain's DNS at GitHub Pages, following GitHub's custom domain instructions.
3. Turn on **Enforce HTTPS** in the repo's Settings → Pages.

## Project structure

- **index.html** contains the accessible entry, responsive layout and reduced-motion routing.
- **intro/valley.js** builds the scene, animates the two rigs and handles playback.
- **intro/three.min.js** is the locally hosted Three.js r128 runtime.
- **intro/ridge.webp** and **intro/title.webp** provide the static fallback.
- **intro/moon-over-bran.mp3** is the optional score.
- **work/** holds the portfolio and case studies. The Press Start case study documents the earlier intro.
- **shaolin-snacks/** holds the standalone Shaolin Snacker arcade, game code and production artwork.
- **resume/index.html** sends the shareable `/resume` address directly to **resume.pdf**. When replacing the PDF, also update **work/Matthew-Szklarz-Resume.pdf** so existing shared links keep serving the same résumé.
- **preview.command** serves the checkout for local testing.
- **CNAME** sets the custom domain.

## Credits

Concept and art direction by Matthew Szklarz. The earlier portfolio intro was built with Claude. The Bran Valley sequence was developed with ChatGPT and Codex using original models, animation, textures and music. [Three.js](https://threejs.org/) is distributed under the [MIT license](intro/three.LICENSE.txt).

## Contact

- LinkedIn: [matthew-szklarz](https://www.linkedin.com/in/matthew-szklarz)
- GitHub: [matteszk](https://github.com/matteszk)
- Email: mszklarz@gmail.com
