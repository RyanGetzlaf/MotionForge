# MotionForge

![MotionForge — Shape motion, locally](assets/banner.png)

[Русская версия](README.ru.md) · [Portable HTML](dist/motionforge.html)

A zero-dependency offline motion-design preset workshop. Pick a style, adjust its parameters, preview the result, and reuse it in a video workflow. This is a local browser tool, **not** a full compositor or AI video generator.

![Screening Room v1.2](docs/preview.png)

### Screening Room v1.2

Explore a spatial collection of live procedural canvases. The selected scene sits in a glass frame between two clickable neighboring scenes, while the horizontal filmstrip reveals all ten presets. Hover or keyboard-focus a preview to animate only that preview; reduced-motion users get a static gallery. Swipe the filmstrip on mobile. The inspector and export remain separate from the cinematic presentation.

## Quick start

Open `index.html` in a modern desktop browser (Chrome is tested). No installation, server, account, npm install, model, API, or network is required. For a single-file portable build, open `dist/motionforge.html` instead. English is the default; switch between EN/RU in the header. Your language preference is remembered locally:

- Pick one of ten live motion presets and choose 9:16 (540 × 960) or 16:9 (960 × 540).
- Adjust speed, color, intensity, seed; toggle the demo titles off for a clean frame. Drag the timeline or play/pause.
- Export reusable JSON, the current PNG frame, or silent 4-second WebM targeting 30 fps. If WebM is unsupported, the app saves a PNG instead. A recording runs in real time; keep the tab open and foregrounded.
- Import a previously saved JSON preset. Nothing uploads.

## Original presets

| ID | Visual |
|---|---|
| snow | Layered snowfall and silhouettes |
| smoke | Stylized soft vapor plumes (not fluid simulation) |
| sparks | Ember burst with particle trails |
| neon | Rotating luminous orbit lines |
| paper | Moving cut-paper layers and shadows |
| type | Kinetic typography sample |
| chart | Animated illustrative bar chart |
| highlight | Animated contour reveal on a synthetic shape |
| orbit | Technical blueprint orbital diagram |
| ripple | Layered radial interference rings |

MotionForge currently renders original procedural scenes; it does not segment or track real footage, simulate physical fluids, perform actual 3D rendering, or reproduce third-party designs. WebM is opaque and silent; the generated scenes have their own background. The 540p preview/export is intentionally lightweight for an 8 GB Mac.

## Agent integration

No remote LLM or API calls. Read `engine.js` for the engine. The UMD module exposes a browser `window.MotionForge` and Node `require('./engine.js')` for config helpers; the rendering API expects a browser Canvas 2D context.

```html
<canvas id="effect" width="540" height="960"></canvas>
<script src="engine.js"></script>
<script>
const M=window.MotionForge;
const preset=M.config({
  id:'neon', format:'9:16', color:'#65f1d4',
  seed:42, speed:1.2, intensity:.75, labels:false
});
M.render(document.getElementById('effect'),preset,1.5); // exact elapsed seconds
</script>
```

A JSON object is versioned and normalized by the engine. Allowed ids appear in the table above. `speed` is 0.25–2.5, `intensity` is 0–1, `seed` is uint32, `format` is `9:16` or `16:9`, `color` is a six-digit hex color, and `labels` defaults to true. The engine renders to the **actual** canvas dimensions; set the dimensions yourself when integrating it. `M.dimensions(format)` returns the default resolution.

For deterministic frame-by-frame production, call `M.render(canvas,preset,frameIndex/fps)` and save the PNGs via an offline browser automation workflow. Then assemble the generated frame sequence with a local FFmpeg if desired:
```sh
ffmpeg -framerate 30 -i frame%04d.png -c:v libx264 -pix_fmt yuv420p effect.mp4
```
The browser's interactive WebM recorder captures in real time; its exact timings/frame count may vary with browser performance. The engine itself yields identical frames at equal time/settings on the same browser and dimensions. Fonts and rasterization can differ between systems.

## Verification

```sh
node --test tests/engine.test.cjs
# Optional browser test against installed Playwright and Chromium/Chrome:
PLAYWRIGHT_PATH=/path/to/playwright CHROME_PATH=/path/to/chrome node tests/browser.cjs
```
No testing dependencies are needed at runtime. This repository does not vendor Playwright. Browser test output is written to `artifacts/`.

On a Mac mini M2, official installed Chrome in an isolated headless profile: 10/10 presets returned identical output at equal time/settings, changed pixels over time and responded to tint. Browser integration checked aspect, controls, search, JSON import/download, PNG dimensions, WebM actual recording and PNG fallback. Zero external URL requests and zero page errors. WebM test was decoded using local FFmpeg. The EN/RU switch and preference persistence were tested in the portable HTML. V1.2 also verifies actual hover pixels changing, stopping after hover exit, reduced-motion static previews, neighboring scene navigation, and horizontally scrolling the filmstrip. See [design notes](DESIGN.md) and [local design audit](docs/design-review-v12.md). See [browser report](docs/browser-report.json), [brand report](docs/brand-report.json), [Russian desktop](docs/preview-ru.png) and [mobile preview](docs/mobile.png).

## Brand assets

Original folded-motion mark: two angular ribbons moving around a negative-space joint. SVG and PNG versions are in `assets/`: mark, favicon and 1200×400 README banner. The UI and assets use graphite, off-white and forged amber. Regenerate the PNGs and standalone UI screenshots with `tools-brand.cjs` using the same locally installed browser test dependencies.

## License

MIT. The visual programs and procedural assets are original. No third-party font assets, models or music are included. Trademark/name availability is not asserted. Local repository only; no public release is implied.
