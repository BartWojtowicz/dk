# Check the interface with players

Use the [interface study](docs/interface-study.md) and the [browser check](docs/visual-checks.md#check-the-interface). Keep the recordings separate from the scripted tests.

- [ ] Test the current interface with new and returning players. Alternate the order when comparing two layouts. Start each comparison with no route. Ask each player to join Kowloon City Road, find a sight without a number shortcut, follow the route through an unfamiliar area, recover a missed turn and read charge after a slide.
- [ ] Record first wrong inputs, missed turns, missed traffic, map reopenings, time to set a correct pin and how players explain the gauge. Ask which city details they noticed. Record the results in `docs/interface-study.md`.
- [ ] Keep the smallest layout that reduces errors without hiding traffic or landmarks. If results differ, change one element in `style.css`, `index.html`, `navigation.js` or `atlas.js` and repeat that task.

# Verify the desktop build

Use the [drive comparison procedure](docs/visual-checks.md). Keep native desktop results separate from automated browser runs.

- [ ] Open `index.html` offline in Firefox and Safari on desktop hardware. Check a fresh start and saved progress. The test Firefox build could not start its sandbox on this Mac. Safari remote automation was disabled.
- [ ] On Windows and macOS, check both faces of bilingual signs for missing glyphs and texture bleed. Include the Apliu Street repair sign. Check browser zoom, enlarged text, focus, fullscreen and reduced motion in native windows.
- [ ] Check a single stall, a tab switch and a pause against the race clock on a slower device. Trace scene submission, browser paint and GPU time if the long frame in the [drive comparison](docs/visual-checks.md#december-30-drive-comparison) recurs.

# Check driving feel with players

- [ ] Ask drivers to join Kai Tak from the garage on each tune. Hide the minimap and ask them to identify the stadium exit with crossing traffic. Record missed turns, unexpected recovery costs and how quickly they locate retry after a close loss.
- [ ] Compare unlabeled clips of Apliu Street and Pei Ho Street in both directions. Ask what players remember. Compare runway clips at 180, 240 and 320 km/h without instruments. Ask players to order them and mark where they would brake. Check the tunnel exit cue and harbour lookout on the same drive.
- [ ] Compare drift practice retries and Cable Ridge attempts with a destination-only trip. After ten linked slides, ask when charge was banked or lost. Check whether the feedback becomes tiring.
- [ ] Listen on headphones with music on and off and all three engine tones. Ask players to identify GO, the side of a rival pass and the change to gravel without watching. Compare cockpit and chase.
