# Screening Room v1.2 — visual and functional QA

Original design direction: glass-framed central live stage and clickable neighboring real Canvas stills. Perspective catalog reel with actual rendered thumbnails; selected swatch changes stage illumination. The light follows pointer only while active, with a 32 ms throttle. Active scene runs at approximately 30 fps in preview; only the hovered or focused preview gets a 12fps render, and stops at hover exit. Reduced-motion disables hover rendering and default autoplay. No curtain/loading overlay or marketing-first interruption.

Public reference descriptions only: MotionSites [Kinestra](https://motionsites.ai/design/card-story) (premium tilted cards) and [Reelmark](https://motionsites.ai/design/reelmark-v2) (free curved video strip), accessed 31 Dec 2026. No templates, code, images, styling or paid material copied.

## Evidence

- [English desktop](preview.png), [Russian desktop](preview-ru.png), [mobile RU](mobile.png), all actual locally rendered standalone HTML captures, visually reviewed.
- [Browser tests](browser-report.json): all ten animation frames reproducible, changing over time, tint-responsive; neighbor selection, filmstrip scroll, actual thumbnail hover and stopping, reduced-motion, EN/RU, both formats, sliders, JSON import/download, PNG dimensions, WebM and fallback PASS. No external URL requests, no JS errors.
- [Portable test](brand-report.json): offline standalone, both languages, local language persistence, mobile viewport.
- [WebM decode evidence](webm-probe.json): real VP9 from the browser, 120 decoded frames in approximately 4 seconds; local FFmpeg error-fatal decode PASS.
- Node unit suite 5/5.
- [Impeccable local detector](impeccable-report.json): six remaining findings. Deliberately retained stage illumination and rim glow (requested material depth), actual canvas nested within a physical glass frame (no decorative generic info panels), canvas's content filling its aspect-ratio surface, and tiny offline status signal. Removed earlier kicker, side-tab, tiny functional labels and decorative grid background. These findings are not treated as a zero-warning audit. The screenshot review checked readable controls, no horizontal page overflow and no obstructed preview.

The stage lighting and reflections are CSS; the effect pixels themselves come from original deterministic Canvas recipes. They do not simulate real fluids or track real footage. Nothing uploaded; no external dependency or paid API. Local changes not pushed.
