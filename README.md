# Rhythm Wheel

[![Release](https://img.shields.io/github/v/release/jacob-adm/rhythm-wheel?style=flat-square&color=0F6378&label=release)](https://github.com/jacob-adm/rhythm-wheel/releases/latest) [![Licence](https://img.shields.io/github/license/jacob-adm/rhythm-wheel?style=flat-square&color=0F6378&label=licence)](https://github.com/jacob-adm/rhythm-wheel/blob/main/LICENSE)

Written music runs in a line, but most rhythms repeat. Rhythm Wheel draws a rhythm as a circle, so the end of the pattern meets the beginning and you can see all of it at once.

**[Open Rhythm Wheel](https://jacob-adm.github.io/rhythm-wheel/)**

<p align="center"><img src="docs/demo.gif" alt="A scrambled waltz. Each ring is dragged round until it turns green and the page says it is a waltz."></p>

The beats are marked around the edge and each dot is a sound. The space between the dots is the time between the sounds. Each instrument has its own ring, and one more ring shows the dance steps. The rings start out of place, and you turn them until the rhythm is right.

You do not need to read music.

## What it does

- **Eleven rhythms.** Samba, salsa, cha-cha, cumbia, milonga, swing, waltz, gavotte, farandole, tarantella and jig.
- **Learn.** Turn the rings with a drag or the arrow buttons. Play your version at any point, right or wrong, and read which beats each part lands on.
- **By ear.** Hear a rhythm and turn the rings to match it. The hardest level hides the dots.
- **The feet.** Footprints show a basic step in time with the music.
- **Links.** Add a rhythm's name to the address to open it, such as [`#samba`](https://jacob-adm.github.io/rhythm-wheel/#samba) or [`#cha-cha`](https://jacob-adm.github.io/rhythm-wheel/#cha-cha).

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/samba-dark.png"><img src="docs/samba-light.png" alt="The samba wheel solved, with the feet, surdo and tamborim rings in place."></picture></p>

## Install and offline use

It runs in the browser. After the first visit it also opens without a network. To keep it as an app, use Install in Chrome or Edge, or Add to Home Screen or Add to Dock in Safari.

It has no account and no tracking. The sounds are made in the browser and the fonts are included, so the page makes no request to any other site.

## Where the rhythms come from

[SOURCES.md](SOURCES.md) lists the source for each rhythm and step, what was simplified, and which details have no direct source yet.

## Limits

- The steps are simplified beginner versions, mostly the leader's side.
- The sounds are synthesized and only suggest the real instruments.
- The browser needs to support the CSS `light-dark()` function, which means Chrome 123, Firefox 120, Safari 17.5 or later.
- It has been tried by hand on one phone. The automated tests use phone-sized windows, not real phones.
- The tests run in Chrome and Firefox on Windows, macOS and Linux, and in Edge on Windows. In Firefox on Windows, the 39 tests that need a sound output are skipped. Safari itself is not tested. Its engine, WebKit, is tested on macOS and Linux. On ARM64 Linux, Chromium stands in for Chrome.

## Development

The app is `site/index.html`, with no framework and no build step. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to run the tests and how to correct or add a rhythm. [SECURITY.md](SECURITY.md) explains how to report a security problem.

## Credits

The idea comes from John Varney's TED-Ed lesson [A different way to visualize rhythm](https://www.youtube.com/watch?v=2UphAzryVpY). This project is not affiliated with TED-Ed.

## License

Code is under the [Apache License 2.0](LICENSE). The Figtree and Shrikhand fonts are under the SIL Open Font License, with copies in `site/fonts`.
