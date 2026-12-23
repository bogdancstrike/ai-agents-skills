# The feature report

One self-contained HTML file. The report's own page is deliberately plain, so the only colour and character on it come from the mocks, which must look like screens of the real app.

## 1. Capture the app's UI

Skip to section 2 if the project has no UI.

Take the style from the **running app**. Design docs, theme files and memory go stale, and CSS-in-JS styles exist only at runtime.

Start the app the way its README or scripts say, against local or test data: screenshots end up in the report, so no real users' data. Then, from the repo root:

```bash
node <skill>/scripts/harvest-ui.mjs http://localhost:PORT <tmp>/ui --routes /,/settings
```

Choose the routes your mocks will extend. It writes:

- `kit.css`: every stylesheet the app loaded, fonts and small images inlined
- `shell.json`: for each route, the attributes on `<html>` and `<body>` (theme, classes), which the mocks reuse
- `origin.txt`: the app's address, for fetching the mocks' images
- `<route>.<phone|desktop>.png` and `.html`: what each screen looks like, and its real markup

For pages behind a login, pass `--storage-state <file>` (a Playwright storage state). To reach a state that needs clicks, drive the app with a browser tool and save the screenshot and markup beside the others.

The script uses the project's Playwright. If there is none, run it with `NODE_PATH` pointing at an installation that has it, or collect the same files with a browser tool.

**Look at every screenshot** before drawing. If one shows a login page, a spinner or an error, fix that first.

If the app cannot run at all, write `kit.css` by hand from its real stylesheets and `shell.json` from its entry HTML (`{"home": {"html": {…}, "body": {…}}}`), and say in the report that the mocks come from source, not from the running app.

## 2. Write the draft

Copy `<skill>/assets/report-template.html` to `<tmp>/draft.html` and fill it in. The comments in it show each block. Keep the `<!--UI_KIT-->` marker, the styles and the script as they are.

Each feature is one `<article class="feature">` with, in order:

| Block | What goes in it |
|---|---|
| Title | What the user gets, in the app's words: "Rejoin a game after closing the tab", not "Session persistence module" |
| Badges | Strength (`Strong`, `Worth exploring`, `Speculative`), kind (`Gap`, `Improvement`, `New`), size (`S` hours, `M` a day or two, `L` more; a person's working time) |
| What it does | Two to four sentences for someone who has never seen the code: the moment it matters, what they see, what they do, what happens |
| Mock | See section 3 |
| Why now | What happens today, with `file:line` evidence |
| How it is built | The module and its interface in a few lines of code, where the seam goes, which existing modules it reuses, new files. A Mermaid diagram only if the flow has more than three steps |
| How it is tested | Four to seven behaviours checked through the interface, phrased as test names, including at least one failure case. Name the existing test file or pattern to follow |
| Risks and limits | What could go wrong, and what the first version leaves out |

Finish with **Where to start** (one feature, why it goes first, a link to it) and **Considered and dropped** (one line each with the reason).

Write in plain, complete sentences. Skip selling words; the evidence makes the case.

## 3. Draw the mocks

A mock is a `<template data-mock>` holding only the markup of the screen. The report's script puts each one in its own frame with the app's real CSS, at a real viewport size, so the app's own classes, tokens and media queries apply.

```html
<template data-mock data-shell="home" data-w="390" data-h="760" data-label="Home, with a game to resume">
  <!-- markup built from the app's own classes -->
</template>
```

- **Name the captured route it extends** in `data-shell` (`home`, `settings`: the file name without the size), so the frame gets that page's theme and body classes.
- **Start from captured markup.** Copy the nearest real screen or panel from the `.html` files, trim it, and add the new part using classes the app already has. Where nothing fits, add a small `<style>` in the mock that uses the app's custom properties, never new colours or fonts.
- **Show the feature in place**: enough of the surrounding screen to see where it lives, with the new part easy to find. Say where to look in the label.
- **Use believable content** in the app's own tone. No lorem ipsum.
- **Show the state that explains the feature.** Add a second mock when a before/after, or a phone/desktop pair, says something the first cannot. For an `Improvement`, today's screen beside the new one is usually clearest.
- Scripts do not run inside mocks. Draw the state you want to show. Canvas and WebGL come out blank, so put a still image there.
- Images with a root-relative path (`/assets/…`) are fetched from the running app and inlined, so keep it running until the report is built.
- **For features with no UI**, show what the person using it will see: a terminal session, a log line, a request and response, a few lines of calling code. Use `<pre class="sample">` instead of a mock.

## 4. Build and check

```bash
node <skill>/scripts/build-report.mjs <tmp>/draft.html <tmp>/ui <tmp>/feature-report.html
```

(Give `-` instead of `<tmp>/ui` when there is no UI.) It inlines the kit and images, then renders the report and saves a picture of every mock in `<tmp>/check/`. It exits with an error for leftover placeholders, broken links between sections, page errors, and content wider than its frame, and notes mocks that continue below theirs.

Then look at the pictures yourself:

- Put each mock beside the captured screenshot of the same area. Fonts, colours, corner shapes, spacing and button styles should be indistinguishable. Unstyled or browser-default controls mean a wrong class or a missing wrapper element.
- Nothing is cut off, overlapping or unreadable, and the new part is visible without hunting.
- `page.png` reads well from top to bottom.

Fix and rebuild until this holds, and only then open the report for the user.
