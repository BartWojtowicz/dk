# Drift King city playtest

Baseline and retest · 24 December 2026 · [Drive records](qa-drives.csv) · [Test driver](../tests/drives.js)

**Keep the contrasts. Work on the time between them.** My favourite stretch is Des Voeux Road West through Sheung Wan. You get two very different buildings at the same junction, a row of smaller shops and then a ladder of lanterns. Even a slow drive has a beginning, middle and end. The weakest stretch is Pok Fu Lam Road. With a vehicle in front, a lit retaining wall, a fence and one row of trees have to carry almost a minute.

These are my visual judgements from game renders and my interpretation of automated keyboard drives. There was no human play panel. The recordings measure how the car and traffic responded to one driving strategy. They cannot establish how often players crash, how steering feels in the hands or whether people will choose to overtake.

## City retest

The retest covered 634.04 km on the same 1,317 routes. Each node sequence matched the baseline. The test driver followed the revised traffic lanes and the dashed curve at Kai Tak. These changes affect the starting position and steering, so the results measure the combined changes to the game and driver.

| Measure | Baseline | Retest |
| --- | ---: | ---: |
| Drives that finished | 1,316 | 1,317 |
| Grouped impacts across all drives | 90 | 64 |
| Short traffic drives with an impact, out of 419 | 47 | 44 |
| Short traffic drives with a hit rounded to 1.0 | 16 | 8 |
| Median short traffic drive | 22.6 s | 22.8 s |
| Mean of the ten long traffic drives | 209.7 s | 188.9 s |
| Total time following traffic on those ten drives | 1,484.5 s | 1,269.9 s |
| Drives with more than 6 cm of kerb lift | 4 | 12 |

**Junctions.** All five T80 starts finished without contact. All five T218 starts cleared the original conflict on Shing Kai Road. T218+15 still hit traffic earlier on link 94. In 42 separate approaches at 50 and 80 km/h, four drives hit traffic. No wall hit occurred in the main retest. The original kerb contacts cleared, but the wider line introduced brief contacts elsewhere. The longest lasted 1.1 s on F364.

**Traffic.** The drive from To Kwa Wan to Salisbury Road fell from 171.6 to 112.3 s and the Kai Tak loop from 315.1 to 254.6 s. The eastern route to Kwun Tong took 36.7 s longer. On the coast road to Lotus Terrace the driver still followed traffic for 416.1 s. The main driver never overtakes. A separate trial on 24 roads in both directions produced 29 attempts. The driver completed 24 without contact during the pass, made contact on three and abandoned two. The clean passes took a median 3.0 s to pull 10 m ahead and another 1.3 s to return left. Six controlled passes beside buses, minibuses and trams were clear.

**Views and navigation.** The comparison used 155 paired views in 37 districts. Both cameras cleared the Lotus Terrace bend and kept the statue in view at the crest. In WebKit, a scripted drive from To Kwa Wan reached the waterfront without contact. Reloading restored eight explored road segments. Draw calls stayed the same in six matched views. The local OpenGL bridge cannot establish device frame rates or audio quality.

The remaining sections record the original playtest.

## Coverage

The [ledger](qa-drives.csv) contains **1,317 drives**, 633.27 km of simulated travel, 7 h 58 min 35 s of driving and 6,389 position and speed samples. Distance includes repeats. The network itself covers 107.09 km.

- **838 isolated passes** covered each of the 419 links in both directions. All reached the other end. The [survey](../tests/survey.js) checks speed, height steps, impacts, deck entry and endpoint error. It resets at every link. These passes are separate from the drive records.
- **1,257 short drives** covered 838 directed routes through two junctions each. All 419 clear stock runs and all 419 faster reverse runs finished without a recorded impact. 418 of 419 stock traffic runs finished. 47 traffic runs recorded 60 grouped impacts. On 16 runs at least one impact rounded to 1.0. No wall impact registered. Only C149, T149 and T393 recorded any kerb time at the chosen threshold.
- **418 matched finishes** had a median traffic delay of 1.8 s. The median hides a long tail. 80 pairs lost at least 10 s, 21 lost at least 20 s and five lost at least 30 s. The driver followed slower cars and never chose to pass. Use the delays to find stretches that deserve a second look.
- **20 longer drives** finished, including a complete climb, circuit and descent at the Buddha. Three traffic journeys recorded impacts. None of the ten clear journeys did.
- **40 further drives** changed only the starting phase of traffic at ten selected locations. These are targeted repeats and stay out of the citywide rates.
- **212 images** cover all 37 districts. The review used 152 initial street views, 16 follow-ups and 44 frames reconstructed at specific times in nine drives. The staged views place the car 2.7 m left of centre, usually 28% into the link. Traffic is still in its initial positions. The replay views use the simulated car and traffic positions with a fresh chase camera at each timestamp. All images use the game scene and shaders in a WebKit test harness with a local OpenGL bridge. HUD and sound were off. No device frame-rate, audio, input latency or continuous camera-smoothing conclusions follow from these images.

## Drive diary

![Replay frames for Kai Tak, Chatham Road South, Lotus Terrace and two queues. Each frame shows the run ID and time in seconds.](qa-replays.png)

### Kai Tak Approach to Shing Kai Road · T218

Follow Gascoigne Road → Kai Tak Approach → Shing Kai Road, nodes 59 → 60 → 117 → 38. At the last junction the driver must almost double back. At 29 s the stadium fills the windscreen. At 30 s the car is already facing down Shing Kai Road at 29.5 km/h, but it is 9.1 m to the wrong side of the centre line. The intended line on exit is 3.7 m to the left of centre in this direction. The oncoming white car stops by 30.5 s. The test car continues towards it, scrapes past, then meets a second vehicle at 33.6 s. It reaches the correct lane position at 37 s.

Two diagnostic replays with lower corner targets of about 20 and 14 km/h still ran wide and recorded three and two impacts respectively. These probes are outside the ledger. The driver steers towards a point several metres ahead. It struggles to follow this tight bend. Repeat with a human driver and check whether the intended exit is obvious from the entry. The evidence does not justify changing all traffic behaviour.

### Chatham Road South · T80 and C80

From Salisbury Road towards Princess Margaret Road, nodes 25 → 52 → 31 → 53. At 3 s the car is doing 92 km/h. The first intersection appears very open. At 3.7 s a green vehicle fills the right side of the line. The first hit registers at the end of Middle Road, link 106, 316 m. At 5 s the traffic run is at 25 km/h and the clear run is at 96. By 10 s the traffic car has recovered to 98. At 14 s a red taxi is moving across the next junction. The second hit comes at 14.5 s, link 80, 215 m. At 15 s the car is sideways at 11 km/h. At 16.8 s it is moving again but back towards the preceding junction. The line follower stops at 16.9 s. C80 finished in 16.3 s.

The controller can follow a vehicle ahead but cannot plan around a taxi crossing its path. This is a useful recovery and visibility test. It does not show that the junction is impassable.

### Pedder Street to Lung Wo Road · T0

At 5 s the ferry building and the illuminated wheel sit directly beyond the turn. At 6.2 s the player is alongside another car, down to 19 km/h. Two soft contacts occur at 6 and 7 s. By 10 s the wheel moves to the left edge and the lead vehicle pulls the drive into a straight line. At 20 s fireworks are visible past the bridge. The opening is excellent, but the yellow box, the crossing vehicle and the brightest landmark compete at exactly the same moment. Check the visibility of the approaching headlights before adding more light.

### Two ways to spend time in a queue · T141 and T152

On T141, speed falls to 4 km/h at 5 s. At 15 s the car passes between temple and market at 53. At 25 s a side opening and smaller shops replace the market at 34. At 40 s the drive runs under lanterns. The journey takes 45.4 s against 17.7 clear. I would keep this view even if traffic were faster.

T152 runs from Sassoon Road to High West Road. The car follows a red vehicle. At 10 s it is at 8 km/h entering the turn. Every five-second sample from 20 through 65 s reads 34 km/h. The lit wall stays on the right, with a fence and scattered buildings on the left. At 70 s it drops to 4 km/h before turning. The drive takes 89.0 s against 31.9 clear. The view at 25 s and 45 s is almost interchangeable. Check for a passing opportunity first. Then try a framed look back at the city around 200–300 m on link 152.

### Summit and terrace · C395 and F329

C395 turns from the pavilion at 3 s. The full Buddha appears between lit rails at 5 s. At 7 s it is still framed by two flags. A separate staged view 86% up the steps clips the top of the head. Check the framing near the summit in motion before changing the camera. The descent is particularly good because the stairs point directly at the distant gate.

F329 shows a stronger issue. At 2.7, 2.9, 3.0 and 3.1 s green angular surfaces cross below the car. They clear by 3.2 s. A second view at 34% from node 224 shows the same obstruction across most of the bottom edge. No hit registered. A corner artifact on 401 did not repeat in the two reverse replay views. A blocked staged view on −143 cleared at 49% and 81% of the road. A car also overlapped the staged camera position on 264 at 72%. Treat those isolated traffic overlaps as capture limitations.

## Ten longer journeys

Each row pairs JC and JT with the same number. Times are seconds. The car starts on the first street and ends partway down the last. The first route begins on Kowloon City Road and stops on Salisbury Road before the promenade. The garage and driveway are outside this run.

| Pair | Route | Clear s | Traffic s | Added s | Notes |
| --- | --- | --- | --- | --- | --- |
| 0 | To Kwa Wan to Salisbury Road | 91 | 171.6 | 80.6 | Strong start and finish. The middle drags. At 50, 110 and 140 s the car is at 4 km/h. Two light touches at 49.4 and 111.6 s. At 150 s the road finally opens up to 98 km/h. |
| 1 | Harbour Bridge to Nathan Road | 96.7 | 141.2 | 44.5 | Bridge cables give way to a dense street canyon. Check the full-strength hit at 57 s, link 73, 10 m. By 120 s the car has slowed to 4 km/h on Nathan Road. |
| 2 | Peak and Lugard Drive | 66.4 | 101.1 | 34.7 | The skyline reveal survives traffic. Just 0.2 s below 18 km/h. A good control for checking the other hill routes. |
| 3 | Kai Tak runway loop | 146.1 | 315.1 | 169.0 | Three contacts in 3.3 s near the approach. From 120 to 300 s the half-minute samples stay at 44–45 km/h. The runway promises speed and the queue takes it away. |
| 4 | East corridor to Kwun Tong | 163.6 | 216.1 | 52.5 | The Eastern Harbour Crossing holds 97–98 km/h at every five-second sample from 60 through 100 s. Speed is fine. The stripe and overhead lights give little sense of distance. |
| 5 | Mount Davis and High West | 72.8 | 180.3 | 107.5 | A useful test of whether a view can carry a slow drive. The cranes and water do it at the start. The wall on the return does less. |
| 6 | Route 8 to Tung Chung | 108.3 | 211.5 | 103.2 | At each half-minute sample from 30 to 180 s the car is doing 48 km/h. Gold cables changing to cyan make this much more readable than the tunnels. |
| 7 | Cable ridge and Buddha circuit | 140.4 | 140.4 | 0.0 | Same time to a tenth. A good reference run for steering and surface transitions. The samples show 83 km/h on gravel, 50 uphill on the stairs and 52 on the descent. |
| 8 | Coast road to Lotus Terrace | 230.3 | 481.9 | 251.6 | Longest run. 424.9 s with a reduced target. Long periods around 43 km/h make the forest and dam feel much longer than their distance suggests. Speed returns in the village. |
| 9 | Tai O and Sham Wat Ridge | 117.8 | 137.4 | 19.6 | A satisfying change of pace after the paved coast. But the driver still passes the market at 97–98 km/h. Telegraph the waterfront before the lantern canopy. |

## Traffic timing checks

These use the same car, route and starting position. Each cell lists the original result, then four repeats with traffic advanced by 2, 5, 9 and 15 seconds. Two trial starts placed a vehicle on the car. I excluded those setups and used 3 s for T80 instead of 2 and 12 s for T125 instead of 9. All 40 valid repeats finished. No retained drive had an impact in the first second.

| Run | Middle street | Grouped impacts | Seconds added to clear |
| --- | --- | --- | --- |
| T80 | Chatham Road South | 2 / 0 / 0 / 0 / 0 | out / 10.0 / 8.0 / 4.0 / 0.0 |
| T107 | Jordan Road | 3 / 3 / 1 / 0 / 0 | 5.3 / 3.2 / 0.2 / 15.4 / 9.5 |
| T122 | Typhoon Shelter | 2 / 0 / 0 / 0 / 0 | 1.7 / 10.0 / 7.2 / 3.3 / 0.0 |
| T123 | Typhoon Shelter | 1 / 1 / 1 / 0 / 0 | 15.8 / 13.8 / 10.8 / 6.8 / 1.0 |
| T125 | Kowloon Station | 1 / 1 / 1 / 0 / 0 | 7.2 / 5.2 / 2.3 / 12.1 / 9.1 |
| T152 | Pok Fu Lam Road | 0 / 0 / 0 / 0 / 0 | 57.1 / 55.1 / 52.1 / 48.1 / 42.1 |
| T217 | Shing Kai Road | 1 / 0 / 0 / 0 / 0 | 3.9 / 8.2 / 5.4 / 1.7 / 0.0 |
| T218 | Kai Tak Approach | 3 / 4 / 3 / 4 / 5 | 14.8 / 13.1 / 7.6 / 6.2 / 5.6 |
| T225 | Shing Fung Road | 0 / 0 / 0 / 0 / 0 | 40.2 / 38.2 / 35.2 / 31.2 / 25.2 |
| T254 | Wong Nai Chung Road | 0 / 0 / 0 / 0 / 0 | 36.2 / 34.2 / 31.2 / 27.2 / 21.2 |

- **Check Kai Tak first.** T218 had impacts on Shing Kai Road in all five starts. They cluster at 246–273 m on link 216, leaving node 117. T217 also had one there at 275 m in the initial sweep. The extra phase tests make this a stronger candidate for investigation than T80.
- **Check Kowloon Station next.** T107 and T125 both registered impacts within 24 m of the start of link 126. T122 and T123 also met traffic within 15 m of the start of Typhoon Shelter link 123. Inspect the entries from both approaches.
- **Separate timing from layout.** The T80 failure did not recur. For T152, T225 and T254, advancing traffic by 15 seconds cuts the delay by exactly 15 seconds in each case. The tests are catching the same traffic pattern. Try passing before changing the roads or reducing traffic everywhere.

## All districts

The first number is the number of short traffic runs assigned by middle link. Delay is the median paired change in seconds across **finished** short drives. Hits counts runs with one or more impacts anywhere along that route. It does not assign a fault to the middle link. View numbers are zero-based links for this build. A minus sign means travel from B to A. The [older street survey](neighbourhoods.md) used a different network.

| District | Runs | Delay s | Hits | Keep | Polish or investigate |
| --- | --- | --- | --- | --- | --- |
| Central | 31 | 2.2 | 3 | Keep the wheel and bus framing Lung Wo (0) and the plunge towards the lit bracing (24). | 99 and 133 read as one shuttered office block. Put recessed entrances at the pier turns. Keep the open water side dark. |
| Wan Chai | 12 | 3.2 | 0 | The roof in 2 breaks the horizon. Red and cyan walls flank the footbridge in −7. The low blue corner in 13 is a good turn cue. | The lit shops on 101 merge with the apartments above. Close a few bays and set the service doors back. |
| Causeway Bay | 15 | 3.6 | 3 | The park edge beside the shopping frontage in 9 gives the eyes a rest. | The red ribbon on 4, 44 and −122 also shows up in Tsim Sha Tsui. Give the shelter its own identity with mast lights and a dark waterside gap. |
| The Peak | 20 | 1.4 | 2 | −117 puts the tower over the crest. 119 gives a long, legible descent into the city. | 16, −34 and 153 feel like the same fenced arterial. Break up the long wall with a lookout parapet and a tram-side retaining cut. |
| Tsim Sha Tsui | 18 | 1.5 | 3 | The angled supports beside the road in 47 and the clock tower approach in 45 sell the waterfront at car height. | The museum gaps look like more pavement. Mark the turn through the buildings with a pair of distinctive paving bands. Test T80 separately. |
| Hung Hom | 15 | 0.3 | 3 | 50 opens to the water. 81 gives a good first view of the hillside flats. | −91 and 113 put nearly identical shop strips on both sides. Give the Ma Tau Wai approach one long station canopy or bus bay. |
| Jordan | 7 | 2.1 | 1 | The green roof, lanterns and bright signs line up perfectly at −70. Keep that sight line free. | 109 has little to show where to turn for the market. Repeat the roof colour on the near corner one block earlier. |
| Yau Ma Tei | 11 | 2.0 | 2 | 71 has bright shop fronts, a dark mountain and hanging signs. The overhead sign at −75 helps navigation. | 57, 71 and 84 use almost the same shop height and spacing. Expose a dark loading court on Waterloo Road. |
| West Kowloon | 23 | 3.9 | 4 | 124 gives a strong sense of scale under the glass bridge. −127 releases the view towards the bay. | 173 copies the station corridor. −176 has very little at eye height. Try a station taxi rank and a lower park entrance on opposite approaches. |
| Mong Kok | 27 | 4.4 | 6 | The blue tanks in −206 identify Goldfish Market immediately. −197 has a useful break in the street wall. | 77, 180 and 192 are almost continuous rows of equal signs. Cluster projecting signs by side street and leave the crossroads clear. |
| Kowloon City | 12 | 3.0 | 0 | 384 sets the park against the flats. −372 is a welcome quiet stretch. | The shop walls at 209 and 387 swallow the turn into the food streets. Use a short run of open kitchens and lower awnings at that corner. |
| Victoria Harbour | 4 | 3.0 | 1 | 95 frames the Cultural Centre between cables. The bridge gives a clear destination. | −96, 164 and 358 differ mainly by stripe colour. Put distinct distance boards, service recesses and a visible exit light change in each bore. |
| Sheung Wan | 10 | 0.8 | 1 | 141 pairs temple eaves with the brick market. 159 has a strong lantern canopy. 135 lets the view breathe. | The street is worth seeing slowly, but the queue can dominate. Preserve the buildings and test a clear passing opportunity before the market. |
| Sai Ying Pun | 12 | 3.0 | 1 | Cranes beyond the open edge give 137 a working waterfront. | 150 and 155 could be a single corridor. Reveal a cross-hill stair or a steep side street. Retest the tram with moving traffic before changing camera clearance. |
| Pok Fu Lam | 3 | 9.9 | 1 | The trees and hill lights are a useful pause between city and mountain. | 151, −152 and 160 are broad, similar and fenced. T152 makes this especially costly. Put a distinctive hillside entrance and a view break near mid-link. |
| Sham Shui Po | 17 | 2.8 | 3 | The rows of blue screens and parts shops on 189 and −190 are excellent. The transition to trees at 368 feels deliberate. | 183 and 204 lose the electronics district in a wall of light. Thin the upper signs near Apliu and keep the counters bright. |
| To Kwa Wan | 6 | 0.3 | 0 | 322 has a useful red wall. | 208 and 215 look equally important. Carry one recognisable corner awning from To Kwa Wan exit to the first left. |
| Kai Tak | 16 | 3.9 | 5 | 216 shows the faceted stadium close up. 221 opens up and the terminal spans the right edge of 225. | The long blue runway lights are beautiful initially. The return in −227 has few distance cues. Put numbered apron marks near the end and test overtaking on 225. |
| North Point | 8 | 0.8 | 1 | The tram rails in −236 and the footbridges in 240 and 241 give the district a strong axis. | The two bridge approaches look too similar. Let a street market project under one bridge and give the other a wider ferry-side opening. |
| Quarry Bay | 10 | 1.1 | 1 | A ship in 231, the stone sign in 245 and the curved glass link in 246 make three distinct spaces. | −238 still looks like North Point. Frame the entrance to the denser housing with deeper shadows and a visible inner courtyard. |
| Happy Valley | 8 | 10.6 | 1 | 250 and 254 put the ridge behind the open green side. The trees are a welcome change. | The racecourse reads as a park from −252 and 259. Give the far turn a lit grandstand edge and furlong boards. Check the three slow traffic runs together. |
| Tai Hang | 4 | 11.8 | 1 | The towers ahead on 263 contrast well with the tree canopy. | 260 and −262 could be any mountain feeder. Break the brick wall with an old stone stair and a pair of low street lamps at the bend. |
| Mount Parker | 1 | 29.7 | 0 | The view down into the tower canyon at 264 gives a strong sense of scale. | The return looks much like Tai Hang. Mark the ridge junction with a distinct trailhead and retain the city view. |
| Mount Davis | 15 | 2.7 | 0 | The orange cranes on 265 become a distant water view on −268. One of the best short changes of scale. | The wall resumes on 272, −277 and 279. Open one sight line back to the cranes to tie the climb to its start. |
| Tsing Yi | 3 | 14.6 | 0 | 280 sets up the port, −281 gives a dense skyline on return and 282 aims straight at the tower. | The port edge reads as flat silhouettes. Add sparse working lights under the gantries, keeping the bridge brighter. |
| Ma Wan | 2 | 6.5 | 0 | 283 is a strong speed reference in both directions. 284 sets up the change from gold to blue. | The gold spans are almost symmetrical. Give each landing a distinct low silhouette so the return is easy to recognise. |
| North Lantau | 1 | 13.0 | 0 | The converging cyan stays on 285 are the payoff after Ma Wan. Keep the deck uncluttered. | At 79% the exit resolves into a single tall block. Bring the station approach sign into the gap between the last stays. |
| Tung Chung | 4 | 7.0 | 0 | 287 compresses the space between apartment clusters. 288 opens it again at the route choice. | −336 is a wide road by a bank of trees. Show the cable line and cabins over the fork earlier so the gravel route advertises itself. |
| Pak Kung Au | 11 | 0.9 | 0 | The white compound at 289 and the shelter in −292 set a human scale. 298 gives the first sense of the coast. | The green roofs recur in quick succession. Keep one shelter prominent and vary the next stop with a cut rock face and a trail marker. |
| Cheung Sha | 5 | 4.3 | 0 | The slope, sign and water at 300 make a strong arrival. | 302 and −304 show identical boxy flats. Give the beach a low open terrace with a break to see the sea from the road. |
| Shek Pik | 8 | 2.7 | 0 | −307 puts the mountain lights beyond a quiet dip. The warm pool on 309 is a good contrast. | 305 and 312 feel empty. The reservoir is easy to miss. Put the dam edge and one lit intake tower in the forward view. |
| Ngong Ping | 26 | 0.0 | 0 | The warm street in 316 leads to the axial reveal in 317. The descent in −395 is as strong as the ascent. | Green geometry crosses the bottom of the view on F329. Recheck the camera clearance and the statue framing at the top of the steps. |
| Nei Lak Shan | 15 | 0 | 0 | 338 shows cabins above the gravel and −341 uses the trees to frame the road. | The bright rock faces in 346 and −349 flatten the shoulder. Reduce the repeated amber spill and make the outside edge easier to follow. |
| Kowloon Bay | 6 | 2.8 | 1 | The red mall at 352 and the elevated road at 353 instantly place the driver. | −365 and 374 return to the same glass bridges. Carry the red facade around the corner as a reflection or a smaller entrance. |
| Kwun Tong | 8 | 2.1 | 2 | The viaduct and double-decker on 355 give a good industrial scale. −357 opens towards the water. | 362 and 366 share a narrow strip of lit shops. Let Hoi Yuen show more shutters, loading bays and factory lettering. |
| Kowloon Tong | 10 | 1.8 | 1 | −375 frames the towers with trees. 378 gives a pleasant park edge. | 370 repeats the retaining wall from 368. 382 needs a lower campus entrance or a long garden wall to distinguish it from the retail grid. |
| Tai O | 15 | 0.0 | 0 | The descent at 406 and canopy at 409 make a satisfying arrival. −410 frames the bridge with lanterns. | The stilt houses are easy to miss looking straight ahead. Put a little reflected light below the deck on the outside of the bend. Keep 416 dark. |

## Reading and repeating the records

Use the [CSV](qa-drives.csv) to locate a run by ID, street, node or district. Each row gives the ordered street names, node IDs and link IDs. The first and last links are partial. An impact can register on a crossing road while the car is inside a junction. Use the recorded position for the incident and the node sequence for the approach.

- **C** is clear and **T** has traffic. Both use the stock car and the same start and route. **F** uses Stage 1 with no traffic, reverses the middle link and may use different side streets. **JC** and **JT** are the long pairs. A suffix such as **+5** gives the traffic warm-up in seconds.
- The driver starts at 36 km/h. It chooses digital steering, accelerator and brake states at 30 Hz. The game runs physics at 120 Hz. Clear cruising targets are about 97 km/h on roads, 83 on gravel and 50 on temple links. The faster test raises targets by 33%. Bends lower the target. No nitrous, handbrake, drift scoring, free pavement exploration or reset is part of this test.
- A finish requires reaching the last three guide points within 9 m of the goal. The run stops if the line is more than 18 m away, progress stops for eight seconds or the time limit expires. The limit is 100 s for short drives and 600 s for journeys.
- Distances are metres. Times are simulated seconds. Slow time counts speeds below 18 km/h. Following time counts a traffic target reduction over 1 m/s. Kerb time counts car lift over 6 cm. Steering counts new nonzero input directions, including after a release. It reflects the controller's corrections.
- Sample groups are **link, metres from A, km/h** at 0, 5, 10 s and so on. Impact groups are **type, seconds, link, metres from A, strength**. A vertical bar separates groups. The game must update its hit timer. Repeated hits of the same type within half a second count together. Strength is rounded to tenths on a 0–1 scale. Very light hits can round to zero.

The test driver now includes **R** runs with stock power and traffic on the reverse route. Run this command from the project root on macOS. Compare matching run IDs and node sequences with the saved ledgers. The full sweep can take several minutes.

```sh
cat rally.js city.js waterfront.js hongkong.js traffic.js tests/drives.js | osascript -l JavaScript > /tmp/drift-king-drives.json
```

For a quick replay, replace the final expression in a local copy of the test with `JSON.stringify(drives(80,1))`. That returns C80, T80, F80 and R80.
