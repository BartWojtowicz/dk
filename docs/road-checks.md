# Road and handling checks

## Driving the same approaches

The [night drive review](night-drive.md) supplies the baseline. The [automated driver](../tests/drives.js) checks its line at 30 Hz and sends keys to the 120 Hz simulation. It groups contacts of the same type within half a second. It uses neither nitrous nor the handbrake. Both traffic rules and the test line changed, so the results measure their combined effect.

| Matched cases | Previous | Current |
| --- | ---: | ---: |
| Finishes | 1,734 / 1,736 | 1,736 / 1,736 |
| Grouped contacts | 145 | 106 |
| Stock forward runs with contact | 44 / 419 | 34 / 419 |
| Stock reverse runs with contact | 60 / 419 | 41 / 419 |
| Clear runs with contact, both directions | 0 / 838 | 0 / 838 |
| Long traffic runs with contact | 3 / 10 | 2 / 10 |

With ten additional controls the combined runs covered 819.70 km and finished 1,746 times. The final handling check repeated 170 records, including the contact cases, tunnel approaches, four long pairs and 50 controls. A separate [link survey](../tests/survey.js) covered both directions of all 419 links in 37 districts. Road IDs and saved exploration stay intact.

On the inside of a tight turn, offset lanes could cross before the guide curve began. The driver now starts those turns up to 30 m out and spaces intermediate points about 2.8 m apart. At traffic offsets of 0, 2, 5, 9 and 12 s, the [original driver](night-drive.md#two-missed-turns-that-looked-like-broken-roads) missed R150 five times and R325 once. It made contact on the other four R325 runs. Both routes now finish cleanly at all five offsets and without traffic. R188 and R388 also finish cleanly.

The forward sensor sees only 2.8 m to either side. On Canal Road in R3 the crossing taxi was still 17.7 m to the side at 4.3 s. The driver hit at 5.6 s with impact strength 1.0. Holding the brake from 3.1 to 5.4 s moved the contact to 8.4 s and reduced its strength to 0.3. Central still has queue contact in R0 and crossing conflicts in T23 and T4. T74 and T111 at node 56 finished cleanly. T122 finished cleanly at the default time but had contact at offsets of 9 and 15 s.

## Route choices

The drive from To Kwa Wan to the Cultural Centre took 110.2 s, down from 112.3 s. It followed traffic for 27.1 s and finished without contact. The Stage 2 comparison from Eastern Harbour Crossing through North Point to Peak Road took 340.0 s, up from 303.1 s. It followed traffic for 244.5 s and recorded five light contacts. The Peak descent in JT2 still had a hard hit at 80.9 s. The quicker Kai Tak run in JT3 introduced a hard hit at 49.9 s and a light one at 51 s.

A separate driver used clear passing lanes on wide straights. All three passing runs finished without contact. The coast still has long stretches behind slower vehicles.

| Route | Passes | Travel time, following → passing | Time held up, following → passing |
| --- | ---: | ---: | ---: |
| JT3, Kai Tak | 4 | 202.4 → 171.4 s | 120.0 → 47.1 s |
| JT6, western approach | 3 | 162.1 → 120.2 s | 153.8 → 36.5 s |
| JT8, coast to Lotus Terrace | 2 | 473.3 → 419.6 s | 416.1 → 331.7 s |

Use the [drive command](qa.md#reading-and-repeating-the-records) for the full set. For the opening drive, passing and Stage 2 comparisons, replace the last line of the input stream with `JSON.stringify(journeys(true));`.

Removing link 124 at Kowloon Station changed the shortest path between its ends from 269 to 873 m. That takes 10 versus 32 s at a steady 27 m/s. Removing 125 changed its path from 294 to 902 m. Straightening coastal links 303 and 304 saved only 17 m. Both station connections and the shoreline bends remain.

## Drift and boost

A flat test compared manual and automatic boost on tarmac and gravel. It mirrored taps, full lock, catches, releases and linked turns at 60, 72, 80, 90 and 120 km/h. Across 100 sequences and 36,294 ticks, position, heading, yaw rate, speed, slip, drift distance, transfer, pitch and roll matched through the tick before the earlier automatic boost affected motion. The new reserve requires Shift.

In the Eastern Harbour Crossing, each tune started at 140 km/h with full turbo pressure. The [city checks](../tests/city.js) compare full throttle with and without nitrous. At 320 km/h Stage 2 spent no charge.

| Tune | Extra speed after 1 s | Lead after 2.5 s | Time over 300 m without boost | Time over 300 m with boost |
| --- | ---: | ---: | ---: | ---: |
| Stock | 12.7 km/h | 9.8 m | 6.800 s | 6.242 s |
| Stage 1 | 13.0 km/h | 10.1 m | 5.517 s | 5.133 s |
| Stage 2 | 9.9 km/h | 11.2 m | 5.208 s | 4.833 s |

## Presentation

At 30, 60 and 120 Hz, the same Stage 2 pull reached 320 km/h after 18 s and covered 1,102.22 m. All three views crossed all three tunnels both ways at 15 and 72 m/s. The largest sampled vertical step was 0.24 m at 30 Hz. Keyboard checks covered view changes, recovery, reduced motion and map controls at 4:3, 16:9 and ultrawide. The first drive reached the waterfront without contact and saved eight explored links.

The visual checks used WebKit with a software OpenGL bridge. This tests the game scripts, meshes and shaders. Hardware WebGL performance and human keyboard feel remain unverified.

The same 384 × 240 chase views at 27% and 29% along links 77, 183 and 238 gave these medians over six draws per build. Times include mesh setup on the first frame and use software rendering. A separate shader limits the tunnel cut to the shore, ground and water when a crossing is visible. The extra chase draw projects the shadow beneath the car.

| Measure | Before | After |
| --- | ---: | ---: |
| Draw calls | 53 | 54 |
| Submitted vertices | 894,291 | 902,337 |
| Mesh buffer bytes | 91,205,088 | 91,587,360 |
| Software draw time | 3,938 ms | 4,061 ms |
