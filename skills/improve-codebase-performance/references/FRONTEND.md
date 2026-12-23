# Frontend

Measure a production build, with the CPU slowed 4× and a mid-range network, since the development machine is the best case. Record a trace of each operation.

**Loading.** Largest Contentful Paint (good: under 2.5 s), layout shift (under 0.1), interaction delay (under 200 ms). Which requests block the first paint, and which wait for another to finish? What is in the bundle: open the bundler's report and look for whole libraries used for one function, two versions of one package, editors, charts and locales nobody opens on this page. Images larger than they are shown, fonts that hide text, assets without compression or cache headers.

**Drawing.** Count renders per keystroke and per scroll. Look for: state kept higher than it is used, a context whose value is new each time, lists of hundreds of rows without virtualisation, unstable keys that rebuild rows, expensive work repeated in render. Memoisation is a fix only after the profile shows the render is costly.

**Layout.** Reading size or position after writing styles, in a loop, forces layout every turn. Animate `transform` and `opacity`. `scroll`, `resize`, `pointermove` and `input` handlers should do little, at most once per frame, or wait for a pause.

**Data.** The same request sent by several parts of the page, responses arriving out of order and overwriting newer ones, refetching all after changing one, large JSON parsed on the main thread. Late answers after typing are a correctness bug as well.

**Staying open.** Open and close the heaviest screen 20 times. Do DOM nodes, listeners and memory return to where they were? Is the CPU quiet when nothing happens, and when the window is hidden?
