# Check the interface with players

Use the [interface study](docs/interface-study.md) and the [browser check](docs/visual-checks.md#check-the-interface). Keep the recordings separate from the scripted tests.

- [ ] Test the current interface with new and returning players. Alternate the order when comparing two layouts. Start each comparison with no route. Ask each player to join Kowloon City Road, find a sight without a number shortcut, follow the route through an unfamiliar area, recover a missed turn and read charge after a slide.
- [ ] Record first wrong inputs, missed turns, missed traffic, map reopenings, time to set a correct pin and how players explain the gauge. Ask which city details they noticed. Record the results in `docs/interface-study.md`.
- [ ] Keep the smallest layout that reduces errors without hiding traffic or landmarks. If results differ, change one element in `style.css`, `index.html`, `navigation.js` or `atlas.js` and repeat that task.

# Verify the desktop build

Use the [drive comparison procedure](docs/visual-checks.md).

- [ ] Open `index.html` offline in Chromium, Firefox and Safari on desktop hardware. Check a fresh start and a profile with saved progress. On Windows and macOS, inspect both faces of bilingual signs for missing glyphs and texture bleed.
- [ ] Check native focus, fullscreen, browser zoom, enlarged text, reduced motion and saved settings after reload. Compare the same drive with the HUD on and off. Record browser layout and paint time separately from scene time.
- [ ] Measure the first draw and three warm runs per build at 1920 × 1080. Target 60 fps. Record the machine, browser, timings and buffer counts in `docs/visual-checks.md`. Investigate any repeatable regression, especially at startup and the first turn.
