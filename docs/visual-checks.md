# Check the game

## Test driving and scenery

Run these commands from the project root on macOS. The [city tests](handling.md#checks) and [shop tests](../tests/shops.js) finish silently on success. The [road survey](../tests/survey.js) drives each link in both directions and prints the totals for each district.

```sh
cat rally.js city.js waterfront.js hongkong.js traffic.js festival.js tests/city.js | osascript -l JavaScript
cat rally.js city.js waterfront.js hongkong.js traffic.js navigation.js race.js tests/race.js | osascript -l JavaScript
cat rally.js city.js waterfront.js hongkong.js traffic.js graphics.js signs.js shops.js scenery.js landscape.js island.js ngongping.js lantau.js streets.js architecture.js tests/shops.js | osascript -l JavaScript
cat rally.js city.js waterfront.js hongkong.js tests/survey.js | osascript -l JavaScript
```

The [sprint test](../tests/race.js) checks the countdown, contacts with rivals and traffic, and rival pace with each tune. With the player stationary, the fastest Stage 2 rival must finish in at least 145 seconds and under 152 or 165 seconds for traffic starts of 430 or 800 steps respectively. All three must drift at least 100 m and use nitrous after the stadium exit. On Central Rush with initial traffic and Stage 2, the first rival must finish in under 113 seconds and all three in under 145 seconds. Each driver must also complete a separate Kowloon route without traffic or checkpoint resets.

For longer drives with traffic, see the [replay instructions](qa.md#reading-and-repeating-the-records) and [road checks](road-checks.md).

## Train the sprint rivals

Run the [trainer](../tools/train-rivals.js) from the project root with Node.js. Select 0 for Mei, 1 for Kai or 2 for Jun.

```sh
for driver in 0 1 2; do
  cat rally.js city.js waterfront.js hongkong.js traffic.js navigation.js race.js tools/train-rivals.js | node - "$driver"
done
```

Each driver starts with its current weights. To change the random sequence, pass an integer after the driver number. The inputs are bend magnitude, junction size, road width, speed, slip relative to the bend, the next bend relative to the current turn, approach distance, nitrous level and the side of the nearest traffic ahead. Ten hidden units feed four outputs, with 144 weights and biases per driver. The game evaluates the network at each change of leg and about ten times per second. A steering controller follows the selected line and operates the throttle, brake, handbrake and boost.

The trainer uses reinforcement learning by direct policy search. Each of 240 rounds tests the current weights and two opposite changes on both races with the same tune and traffic for each candidate. The highest total reward wins. The reward favours short times and penalises contact and checkpoint resets. Mei pays the most for contact, Kai earns a small bonus for time in a drift and Jun pays the least for contact. One round in four uses clear roads. Other rounds place moving cars and buses on both sides of each leg. They stop near the junction. The training simulation limits road lookup to nearby junctions.

The trainer checks the starting weights, the first update and every twelfth update on clear roads and two fixed traffic patterns. It gives Central Rush 1.5 times the weight of Kai Tak in this check. It prints the weights with the best combined score. Run the full tests with all three rivals together to check crossing traffic, rival collisions and route changes.

Copy the three arrays in order into `driverNets` in [race.js](../race.js). Each row starts with a bias. Run the race tests above before you use the new weights.

## Compare night drives

Open [the game](../index.html) offline in a disposable browser profile. Leave it in the garage and run [capture.js](../tests/capture.js) as a developer console snippet. It freezes the game, silences the simulation and places the stock car in the left lane. Reload to play again.

Set the viewport to 400 × 250 at device scale 1. Call `captureView(122)` and take a browser screenshot. A negative link selects the reverse direction. Repeat for `surveyLinks` in order, reloading the page and helper after 48 positions. At 704 × 440 use `captureView(...cabinShots[0])` through index 9. Save the returned metadata with each screenshot. For paired instrument shots at 1280 × 720 or 1920 × 1080 use both calls below.

```js
captureView(6, 0.28, 22, 2, true)
captureView(6, 0.28, 22, 2, false)
```

The arguments give link, fraction along the drive, speed in m/s, camera (0 chase, 1 close, 2 cockpit, 3 high chase), instrument visibility and seconds into the show. Traffic starts at its initial positions. Compare the same twenty views [before](night/visual-baseline.jpg) and [after](night/visual-after.jpg). Compare the dashboard on [Des Voeux Road](night/cockpit.jpg) and the [Buddha Steps](night/summit.jpg). Use [the moving driver](../tests/drives.js) separately for traffic interactions.

For the [street detail comparison](night/street-details.jpg), use 960 × 540. Call `captureView(7, 0.36, 9, 3)` to check the tram doors, number board and barber shop on Hennessy Road. Call `captureView(189, 0.36, 9, 2)` to check the lantern caps and electronics stalls on Apliu Street. Repeat with −189 to check the other side of the shop signs. The comparison shows the top 342 pixels of each frame.

At 960 × 540, call `captureTraffic(185)` to check the red brake lights and oncoming headlights in the Western Harbour Crossing. Repeat at 240, 270 and 295 m. The lights should dim at 270 m and both cars should disappear at 295 m. Use `captureView(-95, 0.28, 24, 3, true)` to check the skyline and mirror on Harbour Bridge. Compare the cool office windows and warm flats on links 6 and 214. Check that the road signs stand out against the sky on link 95 and that the reflections stay below the towers on link 3.

## Check the interface

Run [controller.js](../tests/controller.js) as a console snippet in a fresh garage. It simulates a standard controller. Expect `Controller passed`. Reload before the next test.

Open the garage in a disposable profile. Run [interface.js](../tests/interface.js) as a console snippet. It writes a drive log, silences audio and stops the frame loop. Expect `54 sights and free roam passed`. Reload to play. Repeat at 800 × 600, 1280 × 720 and 1920 × 1080.

The check verifies that the driveway has no pin and shows the street name. It selects each sight from a District zoom keyboard position and sends pointer events to the element at the sight. It clears the route and checks that the car did not move. It then tests the nine destination shortcuts, checks the Clock Tower route on the minimap and starts another drive with no pin. It enters the sprint with the throttle held, restarts from pause and returns to free roam. It checks the Central Rush grid and the next turn on Cotton Tree Drive. It checks medals from existing results, the gap to Gold and a Silver finish outside the top five. It checks held throttle across the map, routing to each solo start without moving the car, a drift practice finish and retry, the Cable Ridge route and cockpit gauges with the HUD hidden. It checks the Ngong Ping Climb route, drift credit, finish direction, medal limits and separate medal and time records on retry.

Compare the [driving view](night/ui-drive.jpg) with the same junction after you set a pin. Only a selected route should draw a gold line. Check that the area above the minimap stays clear as you enter and leave the junction. See the [interface study](interface-study.md) for the layout comparisons.

## Check camera height on slopes

Run [the slope test](../tests/slopes.js) from the project root on macOS. It samples the camera and traffic positions before WebGL draws them. On the constant grade of Peak Road, the vertical gap between the camera and a car 14 m ahead must stay constant. The test runs both directions and all three cameras at 144 frames per second with 120 physics steps per second.

```sh
cat rally.js city.js traffic.js graphics.js signs.js shops.js scenery.js landscape.js waterfront.js island.js architecture.js hongkong.js ngongping.js lantau.js streets.js festival.js car.js scene.js tests/slopes.js | osascript -l JavaScript
```

## Drive results

All 419 links passed the [road survey](../tests/survey.js) in both directions. The [ten journeys](night-drive.md#where-a-slow-drive-pays-off) finished with and without traffic, 63.15 km in total.

The view checks covered 72 positions in 37 districts, ten close and cockpit positions, and the dashboard at 4:3, 16:9 and ultrawide. The tunnel sweeps covered three crossings, both directions, three cameras and two speeds. On the clear crossing, the Stage 2 car reached 320 km/h and covered 1,102 m in 18 seconds at each of 30, 60 and 120 updates per second.

## Rendering cost

After the terrain changes, the median across 72 views went from 49 to 56.5 draws and from about 776,000 to 626,171 submitted vertices. Eight views exceeded one million vertices before the change. The new peak was 992,580 on reverse link 140. The two batches of 48 and 24 views used at most 110,761,824 bytes of vertex buffers. The final count pass skipped rasterization.

Each row compares the same view before and after the change. Draw once at 26% of the link, then take the median at 27%, 28% and 29%. Set the show clock to 1,376 seconds on reverse link 95 and 27 seconds elsewhere. Use chase view at 14 m/s.

| Link | Draws | Vertices | 320 × 200 ms | 640 × 400 ms |
| --- | ---: | ---: | ---: | ---: |
| 214 | 65 → 68 | 1,139,412 → 932,640 | 4,222 → 3,141 | 8,682 → 7,533 |
| 349 | 51 → 51 | 549,513 → 565,107 | 1,912 → 1,698 | 4,015 → 3,860 |
| −95 | 82 → 94 | 988,260 → 888,192 | 3,545 → 2,929 | 7,723 → 7,062 |

Smaller terrain batches let the renderer skip more ground in Kowloon. Cable Ridge already excludes most of that ground. Both the ridge and the bridge now have more detail.

**First draw cost increased.** On link 214 the first frame went from 9.55 to 14.17 seconds at 320 × 200 and from 14.10 to 17.59 seconds at 640 × 400. In a separate trace the first graphics call took 11.67 of 14.92 seconds. Building and uploading roads took 107 ms. That graphics call took less than 300 ms on the next frame.

These measurements used WebKit with software OpenGL on macOS 27 arm64. The bridge ran the game scripts and shaders locally. It cannot establish desktop WebGL frame rates or explain how a hardware driver will handle that first draw. See [road checks](road-checks.md#presentation) for the limits of this method.

## Starting driveway

Compare the [driveway views](night/driveway.jpg) at the start of a drive. Hold W and check the paving under the tail lights. Repeat in bonnet and cockpit views. Both exit signs should frame a clear path to the street. Hold B at the gate to inspect the canopy and lobby.

The [shop test](../tests/shops.js) checks for street furniture across the opening. The [driving test](../tests/city.js) checks the straight exit, the right turn and the first left with traffic.

## Street clearance and skyline

The driving survey tests the car path. It can miss a visible wall that has no collision shape. The [shop test](../tests/shops.js) also checks the glass façades on both arms of the fork at Central Piers. Inspect Lung Wo Road facing west at the yellow crossing. Look along the pavement towards the ferry buildings. On North Lantau Highway drive link 287 both ways. Both ends of each walkway should meet a building. The two decks clear the road by at least 9 m.

Compare the [crossings and distant views](night/skyline.jpg). Look towards Central from Lugard Drive and the Tsim Sha Tsui railing. Check the mountain outline, the light below the towers and the paving near the water as the camera rises for the fireworks.

With the longer view and revised road and water meshes, the median across 72 views was 59.5 draws and 624,340.5 submitted vertices. The peak was 995,724 vertices on link 189. Peak vertex buffers used 110,638,560 bytes. These counts exclude rasterization.

## Measure a desktop drive

Use a disposable copy of each build. Copy [profile.js](../tests/profile.js) into both and temporarily insert `<script src="tests/profile.js"></script>` directly before the script for `game.js`. Keep the capture helper out of timed drives. Use the same hardware, resolution, traffic, camera and route for each comparison. Record the OS, CPU, GPU, browser version and canvas dimensions.

1. Open a fresh tab. Run `readFrames()` just before the drive to clear earlier samples. Drive from the starting position through the first turn to the quay. Pause and save the result of `readFrames()`. Repeat three times with the page warm.
2. Report frame intervals in milliseconds from `percentiles` in order of median, 95th, 99th and maximum. Use consecutive `start` values and `road` in `rows` to locate the worst first-turn delay. Compare with the 16.7 ms frame budget.
3. Record `startup` from helper load through first scene submission and `peak` vertex buffer bytes since load. Each row gives draws, vertices and scene CPU time in ms, including road mesh construction (`mesh`) and excluding HUD work.
4. Repeat the drive with V. Record layout and paint in the browser performance tools for both runs. Compare the same turns and camera. Keep these traces separate from the frame timing runs.
5. When [WebGL timer queries](https://developer.mozilla.org/en-US/docs/Web/API/EXT_disjoint_timer_query) are available, compare `gpu` in ms. For a tunnel frame add `gpuShore` and `gpuAfterShore`. Omit incomplete samples. Queries resolve later and the helper discards pending values when the GPU clock changes.

## Event checks

The updated interface check passed in Chrome at 800 × 600, 1280 × 720 and 1920 × 1080 and in Playwright WebKit 26.5 at 800 × 600. The latter uses a separate test browser. Native Safari and Firefox remain on the [desktop checklist](../TODO.md).

Two scripted Stage 2 runs finished in 2:37.342 and 2:41.900. The results stayed fixed during the 90 coast steps and the board survived reload. Six synthetic results on one tune kept the five fastest times. A different tune showed an empty board. At 50 updates of 200 ms, the three-second countdown left exactly 840 race ticks.

For practice, start at 49 m on Kowloon City Road. Hold 100 km/h, steer left 35 m before the junction and tap the handbrake for 19 ticks. Release steering at a heading of −2.43 radians. Stock, Stage 1 and Stage 2 reached the exit without contact with slides of 58, 69 and 71 m. Two scripted descents on Stage 2 finished in 1:21.242 and 1:21.217.

To check the shop clearance, repeat the [Prince Edward Road input sequence](../tests/city.js) on Stage 2 in cockpit view. It takes the car into the Sa Po Road kerb. At ticks 940 and 1000 the market counters must stay outside the dashboard. For reduced motion, replay the stadium collision at 0:54 in all four views. Check the horizon through the impact.

## December 30 drive comparison

Chrome 159.0.8154.113 in a disposable headless profile used ANGLE Metal on an Apple M1 Mac mini with macOS 27.0.1. The canvas was 1920 × 1080. The first garage submission took 1,321 ms from profiler startup. It used 91 draws, 747,687 vertices and 88,047,360 bytes of vertex buffers. The scene took 42.8 ms on the CPU and 16.8 ms on the GPU.

I replayed 600 frames per run on the stock practice route from Kowloon City Road through the Prince Edward Road turn. Each animation frame applied two 120 Hz physics steps. Audio was off and reduced motion was on. Peak vertex buffers reached 104,578,176 bytes. The table gives frame intervals and scene CPU time in milliseconds.

| HUD | Run | Median | 95th | 99th | Max | Scene CPU 95th |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| On | 1 | 16.7 | 17.1 | 17.6 | 272.4 | 0.3 |
| On | 2 | 16.7 | 16.9 | 17.4 | 17.6 | 0.3 |
| On | 3 | 16.7 | 16.9 | 17.3 | 17.7 | 0.3 |
| Off | 1 | 16.7 | 16.9 | 17.0 | 17.4 | 0.3 |
| Off | 2 | 16.7 | 16.9 | 17.0 | 17.5 | 0.3 |
| Off | 3 | 16.7 | 16.9 | 16.9 | 17.1 | 0.3 |

Separate 600-frame browser traces recorded 46.5 ms of layout and 83.4 ms of paint with the HUD on. With the HUD off they recorded 0.45 ms and 0.28 ms. These are totals across each trace. The 272.4 ms interval did not recur in the other five runs. On a fresh browser launch the longest frame interval was 19.0 ms. The cause of the earlier delay is unknown. The median met the 60 fps target. The test did not cover sustained play on other devices.
