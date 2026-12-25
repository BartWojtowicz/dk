# Hong Kong after dark

Street review on 24 December 2026 · [Drive ledger](night-drives.csv) · [Earlier city playtest](qa.md)

**The most memorable roads give the driver something to approach, pass and look back at.** My picks are the westbound Cultural Centre approach, the State Theatre on King’s Road, the port cranes at Mount Davis and the lanterns leading to the Buddha. The weakest areas are the interchangeable overhead walks around Kowloon Station and the long, walled hillside roads. Even some busy shopping streets feel empty. They have plenty of signs but very little between the shop window and the car.

This review records the baseline before changes to the tunnels, traffic and test driver. See [road checks](road-checks.md) for the follow-up and [city design](city.md) for the current network.

## Read the evidence

Each sheet shows game views with the run ID, road, elapsed time and speed. I inspected 219 replay frames. The first seven sheets contain 140 views of 138 links across all 37 districts. The remaining sheets show key moments in sequence, including [all six tunnel approaches](night/portals.jpg).

| | | |
| --- | --- | --- |
| [To Kwa Wan, harbour and Nathan Road](night/kowloon.jpg) | [Markets and north Kowloon](night/markets.jpg) | [West Kowloon, Kai Tak and the east](night/east.jpg) |
| [Central to Pok Fu Lam](night/island.jpg) | [King’s Road, Happy Valley and hills](night/tram.jpg) | [Peak, port, bridges and south coast](night/ridge.jpg) |
| [Ngong Ping, Tai O and crossings](night/lantau.jpg) | [Traffic and missed turns](night/junctions.jpg) | [Pavement](night/pavement.jpg) and [tunnels, bridge, steps and Quarry Bay](night/details.jpg) |

The driver issued keyboard inputs at 30 Hz, with physics and traffic at 120 Hz. I reviewed selected game renders separately using local WebKit and an OpenGL bridge. The replay advanced the chase camera between captures and hid the HUD. The primary samples use the first camera update at or beyond 35% of the middle link in the direction of travel. Times in the captions round to tenths. The extra sequences use specified times. The sheets include the road the game assigned at that instant, which can change inside a junction. The separate close camera check used the C395 route.

These are my visual judgements. The tests do not measure human crash rates, controller feel, audio or device performance. They cover normal lane driving, with no passing, drift or top-speed routine. I used published street photo descriptions, local guides and site information for comparisons. The references span different years. They inform scale and street character. Tenants may have changed. The [city design](city.md) explains the fictional and compressed routes.

## What the drives showed

The main sweep covered **817.852 km in 1,736 runs**, with 1,734 finishes. It took 10 h 34 min of simulated driving. All 419 links were the centre of a short route in both directions, with and without traffic. The 1,317 runs shared with the last local retest matched its ledger. The new reverse traffic set exposed both misses. An additional 48 diagnostic runs covered 22.613 km. Filter the ledger on `batch` to separate them.

| Main set | Runs | Finished | Runs with contact | Grouped impacts |
| --- | ---: | ---: | ---: | ---: |
| Clear, including ten journeys | 848 | 848 | 0 | 0 |
| Stock with traffic, forward | 419 | 419 | 44 | 55 |
| Stock with traffic, reverse | 419 | 417 | 60 | 81 |
| Alternate traffic timings | 40 | 40 | 5 | 6 |
| Long journeys with traffic | 10 | 10 | 3 | 3 |

All 145 grouped impacts involved traffic. Sixteen reverse runs and eight forward runs recorded a strength rounded to 1.0. The entry and exit roads can differ by direction. Nineteen runs spent measurable time more than 6 cm up a kerb. F364 was longest at 1.1 s. The same turn deserves a camera check on R364 at 0.8 s of kerb travel. C357 and T357 both touched the edge, so include the Cha Kwo Ling approach.

### Junctions worth a manual drive

- **Central, node 0.** Seven of ten standard traffic routes through the junction had a contact within 26 m of it. See T23, T99, T131, R0, R99, R128 and R131. R0 repeated on link 99 at 26 m with traffic started 5 and 12 s earlier. T23 also made contact at both offsets. Check queues on the five arms, starting with the turns from Lung Wo and Pedder. Trace the lead vehicle before adding signs or reducing traffic.
- **Causeway Bay, node 4.** R3 at 4.7–5.4 s shows a red taxi crossing from the left while the driver holds 97 km/h. T4 at 7.3–8.2 s shows the conflict at only 24 km/h on entry. T42 also hit. Of six additional starts, only T4+5 hit. Check sight lines and the turn towards the Cross-Harbour Tunnel. The driver's sensor discounts opposing traffic, so compare with a person braking for the crossing taxi.
- **Jordan, node 56, and Yau Ma Tei, node 35.** T74 and T111 both reached 1.0 near Nathan and Jordan. JT1 hit there too, at 74.5 s. R71 and T59 came in from Sai Yeung Choi and hit near Waterloo. Both extra starts for each short route were clean. Keep the corners clear. These are lower priority for reconstruction.
- **The Peak and east portal.** JT2 had the only 1.0 hit on a long route at 80.9 s, link 120 near 170 m. JT4 touched traffic near the end of link 358 at 114.1 s. Check the crest and exit on approach. At the typhoon shelter, two of the four T122 timing variations reached 1.0 on different roads. Test the surrounding loop as well as the shelter.

### Two missed turns that looked like broken roads

**R150, Connaught Road West → Bonham Road → Hill Road.** The car followed traffic for 27.7 s. By 32.6 s it was 10.1 m from the test line and still applying throttle, with a taxi about 6 m ahead facing it. The car hit at 32.8 and 34 s and ended on link 149. R151 also hit near the same spot on Hill Road, and R149 and T155 had light contact close by. Keep this junction in manual testing.

**R325, Tong Mi Road → Yen Chow Street.** After a long queue, the car went straight towards Hing Wah Street without contact. It exceeded the driver's 18 m error limit at 47.5 s. The driver requested no turn from 45 to 47 s in samples taken every 0.2 s. The guide points around node 92 get as close as 0.2 m and then reverse direction. This explains why a car can leave the line inside an open junction. Also check T189 and R184 for separate traffic conflicts here.

| Same stock approach | R150 | R325 |
| --- | --- | --- |
| Standard driver, traffic offsets 0, 2, 5, 9 and 12 s | Five misses with contact | One miss without contact and four finishes with contact |
| Same start without traffic | Clean in 24.9 s | Clean in 22.2 s |
| Target 7 m/s inside 20 m of the turn, same five offsets | Five finishes with contact | One miss and four finishes with contact |
| Start the curve up to 30 m before this junction, same offsets | Five clean finishes | Five clean finishes |

The wider test changed only the line in a temporary copy of [the test driver](../tests/drives.js). It raised the 16 m cap on `reach` to 30 m at nodes 81 and 92, still limited by the junction trim. This also changes the driver's corner speed calculation. Check the same treatment on other acute turns before using it generally. There is no evidence here for widening the road or weakening impacts.

### Where a slow drive pays off

The ten long traffic runs spent 1,269.9 of 1,888.8 s with a lower speed target due to traffic. This measures the driver reacting to vehicles, including at crossings. It gives extra weight to the scenery a player sees while waiting.

| Journey | Clear / traffic | Following | Interpretation |
| --- | ---: | ---: | --- |
| JT0 · To Kwa Wan to Salisbury | 91 / 112 s | 33 s | Good opening length. Keep the shift from intimate shops to a long view. |
| JT1 · Bridge to Nathan | 97 / 119 s | 42 s | Strongest city orientation. Protect the first sight of the roof and change the park edge. |
| JT2 · Peak | 66 / 107 s | 67 s | The steep descent earns the climb. The upper straight lacks a destination cue. |
| JT3 · Kai Tak | 146 / 255 s | 241 s | The uninterrupted terminal roof lasts too long behind traffic. Change its silhouette partway along. |
| JT4 · Eastern corridor | 164 / 253 s | 186 s | Keep the red mall and viaduct. Differentiate the station and factory bridges after them. |
| JT5 · Mount Davis | 73 / 131 s | 97 s | The cranes make the wait worthwhile. A second glimpse would link the hillside to the port. |
| JT6 · Route 8 | 108 / 162 s | 154 s | Strong light sequence, weak foreground at Tung Chung. |
| JT7 · Cable ridge to Buddha | 140 / 140 s | 0 s | Best uninterrupted drive. Leave quiet stretches on the gravel. |
| JT8 · Coast to Lotus Terrace | 231 / 473 s | 416 s | Largest time cost. Test a passing opportunity before adding scenery to every bend. |
| JT9 · Tai O loop | 118 / 137 s | 34 s | The lamp canopy makes a good arrival. The village needs a clearer view of the channel. |

## Visual comparisons

Use the [detail frames](night/details.jpg) to compare the tunnel countdown on T164 at 16.8 s, the pavement on T93 at 5.5 s and the steps on C395 at 5–5.5 s. Compare the [six tunnel approaches](night/portals.jpg) with the current portals. Check both directions on links 96, 164 and 358.

## Kowloon from the driver's seat

### To Kwa Wan to the harbour

- **To Kwa Wan · T214, R214, T208, R215.** The long wall of flats is an effective backdrop but the first two shopping streets have almost interchangeable shop heights. Continue a cool reflection just past the driveway, then put a low, warm takeaway window, a bank of steamers and a recessed service alley together on Pak Tai.
- **Hung Hom · C94, T93, R91, T50.** Looking back down Ma Tau Wai, the bright station edge on the left leads directly to the dark hill ahead. Keep that. Going up the other side, nearly every ground floor sits on the same line. Break the row before the bend with one deep vehicle entrance and a lit stair behind it. The canopy should still be the brightest strip. T50 gives a useful breath of open water after the flats.
- **Tsim Sha Tsui · C45, C46, R47, T48, T49.** My best waterfront view is R47 at 14 s. The tiled supports sweep past on the left, the Clock Tower holds the distance, and a car in front sets the scale. In C46 the curved roof is already enough to tell me where I am. The [Salisbury Road photograph](https://commons.wikimedia.org/wiki/File:HK_TST_Salisbury_Road_Peninsula_Hotel_facade_KMB_bus_stop_sign_HKCC_香港文化中心_Cultural_Centre.JPG) shows a useful middle layer of bus furniture in front of the ornate hotel. Pick out a couple of projecting cornices, a striped shop canopy and two bus stop discs. Leave the mint turn and clock silhouette clear. T49 loses detail at eye height after the last large facade. Continue the promenade there with a short, low run of benches and pools of light, with dark gaps for water.

### Nathan Road from south to north

**C72 → R73 → T74 → T75 → R76 → C77 → T78** are separate views, with two looking back. The seven links all have 21 m of carriageway. The quickest way to change the experience along this axis is to change the edges.

- **Tsim Sha Tsui.** Chungking Mansions and the ridge work well in C72. The opposite kerb looks scraped clean. Compare the [banyans by Kowloon Park](https://commons.wikimedia.org/wiki/File:HK_TST_Nathan_Road_green_Sidewalk_Chinese_Banyan_trees_Aug-2015_DSC_(18).JPG) and the [night view opposite The ONE](https://commons.wikimedia.org/wiki/File:HK_TST_night_Nathan_Road_Banyan_tree_view_The_One_Sept-2012.JPG). Give the park side broad, uneven crowns over a low, continuous arcade. Let two bright gaps reveal stairs into the park. Keep the Mansions sign visible across the street.
- **Jordan and Yau Ma Tei.** On T74 a strong ridge profile sits over a road with very few cues to the crossing ahead. T75 has an excellent blue direction board and a much richer foreground. Put a short lit bus shelter and a setback at the near side of Jordan Road. Keep the far corner clear for crossing traffic. Check T74 at 8.8 s and T111 at 3.4 s before placing anything tall.
- **Mong Kok.** R76 and C77 give convincing distance, then T78 repeats the same bright strips and a shop shutter. Cluster two or three deeper vertical signs above a single junction. Use dim upper floors and a recessed stair at the next block. Test the sequence at 90 km/h with street names hidden.

### Three markets that should feel different

All three have 13 m of carriageway. Even with different names and stock, the same flat pavement and straight shop line dominate. Keep the driving width. Put the differences above head height or inside the shop line so the pavement stays usable.

| Place and evidence | What I recognise | What the reference adds and how to use it |
| --- | --- | --- |
| Jordan and Yau Ma Tei · R109, R70, T71 | The green roof and red columns on R70 are a strong payoff. On T71 the lanterns and canopies sit over an empty avenue. The turn off Jordan Road is easy to miss. | The [Temple Street market](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-temple-street-night-market.html) has a second row of temporary stalls. Pull alternating counters towards the shop line, overlap two fabric roofs, hang utensils and give one food stall a warm steam plume. Turn the end stall to face Jordan Road. Keep the arch visible from two blocks away. |
| Sham Shui Po · C189, R190, T203 | Apliu's illuminated blue displays and camera sign read immediately. Pei Ho has different goods but an almost identical outline. | [Apliu Street photographs](https://www.timeout.com/hong-kong/shopping/apliu-street) show hanging stock, low trestles and printed covers in front of permanent shops. Use dark, serrated rows of leads against two bright counters. Break up one canopy with a bare bulb. Give Pei Ho lower, stepped produce bins and a dark wet loading recess instead. |
| Mong Kok · T205, R206 | The switch from fabric to cyan tanks is legible even at speed. R206 has the strongest colour identity of the three. | Compare the [Goldfish Market](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-goldfish-market.html) and [hanging bags](https://worldoftrip.com/hongkong-kamwahcafe/). Keep the tanks. Add two backlit racks with little orange marks in clear bags at one corner. Give the next aquarium a different sign. The repeated blue signs currently suggest a single large shop. |

### Beyond the shopping streets

| District | What works | What breaks the spell and what to try |
| --- | --- | --- |
| Mong Kok | C197 puts a single cool, bright retail block opposite small shops. The change in scale works. T207 is especially good behind a car at 47 km/h with the lanterns reflected in the road. | R192 and T199 both lean on the same projecting rectangles. Carry the big retail block round just one Argyle Street corner. Try a tall, recessed escalator window and a taxi queue marking. Keep the signs on the smaller side streets. |
| Kowloon City | C384 splits cool park trees from warm flats. The trees give a reason to take Carpenter Road at night. | Even in T387 and R209, I have to read signs to identify the food streets. Use a short row of menu pictures and Thai and Chinese text like this [restaurant frontage](https://www.openrice.com/en/hongkong/r-thai-food-kowloon-city-thai-r842180). Light two open kitchens from inside. Give the next bay an unlit grille so their light stands out. |
| Kowloon Tong | The benches, garden edge and large tree at C375 make a good transition from T368's retaining wall. | R382 still shares half its frontage with a shopping street. Keep the red campus wall. Carry a lower hedge, gate lamp and a break for a school entrance down the opposite side. Show a dark garden behind it. |
| West Kowloon | C127 is a favourite. A huge animated facade over a row of trees gives way to water. T176 puts a small park entrance in shadow opposite the tall podium. | R124 and T126 are almost the same tunnel of glass and concrete. R173 repeats it again. Keep one bridge visible from the station turn. Give the other approach an open drop-off with illuminated bay numbers. T165 needs a distant view of that facade across the trees. Preserve the water. |
| Kai Tak | T216's faceted skin and R218's dense skyline set up a convincing change of scale. T222 and R225 let you run fast under a long, pale roof line. | In both directions the terminal resembles a long shed with an oversized white lid. The [terminal operator](https://www.kaitakcruiseterminal.com.hk/facilities/rooftop-park/) describes the lawn and viewing platform. Cut the roof silhouette with planted terraces, two small lookout rails and a lit stair stack at the landward end. Keep the runway lights unbroken. C227 already points back to the stadium. |
| Kowloon Bay | T352 hints at a red box. R353 pays it off with the huge blue circle beside the viaduct. Keep both views. | At T365 the district becomes anonymous again. Use a red ribbed service stair behind the glass walkway, angled so it can be seen when turning off the waterfront. Preserve the gap beneath the viaduct. |
| Kwun Tong | T355 has a good industrial scale. R357 gives a well timed opening to the water. | T366 has shutters, but the road still has the same footbridge and lighting as R362. Give Hoi Yuen one pale industrial block with exposed pipes, large vertical building lettering and a recessed loading ramp. Put the brighter offices behind it. Keep the ramp visibly out of the travel lane. |

## Hong Kong Island

### A tram ride at car height

**Central · R5, T6, T21, C10, R24, C0, T133.** C0 is a strong opening shot. The wheel fills the left edge, the street stays dark and a row of white columns pulls you towards the next bend. T133 loses that shape and the pier side becomes a flat line. Use a ferry berth number and a short roof over the waiting area. Keep the low view across the water.

The proportions change too little between Des Voeux Road, Queen’s Road and Garden Road. T6, C10 and R24 all put a blue Central board in a white truss between the same cool podiums. Compare the [tram stop at HSBC](https://commons.wikimedia.org/wiki/File:HK_Central_德輔道中_Des_Voeux_Road_Central_tram_stop_HSBC_HQ_Serious_Play_March-2012.jpg) with the [night view on Pedder Street](https://www.pic2map.com/ecnwxd.html). Try a slim island shelter beside the tracks on Des Voeux where a clearance test allows it, a deep warm display window and a taxi rank stripe on Pedder, and an open uphill view past trees on Garden. Keep the exposed bank structure by R5. The strongest change would be to remove the Garden Road truss for the first comparison.

**Wan Chai · T2, R7, C8, T102.** R7 is the best tram street. Two colours of tenement, rails, wires and the bridge all lead the eye the same way. The [Hennessy Road street view](https://guides.zuzuche.com/c/p/10000003/t/0/i/26204/bc/) suggests an arched overpass and a stronger contrast between its underside and the lit road. Use a shallow curved fascia with a warm strip under it. On T2 the long roof and diagonal ribs work at speed. Keep the distant view open on T102.

**Causeway Bay · T9, T44, R122.** T9 has a welcome dark park edge across from the shopping strip. On T44 I would expect the shopping intensity to build towards the crossing, yet the last building falls into a dim gap. A projecting corner window with a lit escalator would mark the turn. On R122 the dark gap belongs there. Put two or three irregular clusters of mast lights below the skyline and leave the water between them black.

**Sheung Wan · T141.** One of the best places to get stuck behind a car. At 38 km/h the layered red eaves on the left and shops on the right fill the windscreen at different heights. Even the rails are easy to follow. The whole approach took 43.8 s against 17.7 s clear. Preserve the low roof, the dark area behind it and the cross-street gap. A brighter sign here would compete with the roof.

**Sai Ying Pun · R143, C150, T155.** The sage-green signs, narrow blocks and tram wires make a good transition out of Sheung Wan. The stair on Hill Road sits far to one side. Make it visible from Bonham with a shaft of light down the treads and an interruption in the awning. Keep the base of the junction open pending the R150 driving check.

**North Point · T236, R237, C240, R241.** The State Theatre's arches are recognisable in a second. The [historic street photograph](https://www.scmp.com/comment/opinion/article/3105266/why-conservation-state-theatre-landmark-project-hong-kong) shows how the relief and small shops under the auditorium connect it to the street. Break the solid lower band with shallow shop windows and a textured relief. Keep the arch silhouette. The three nearby trusses make the theatre feel exceptional and the rest interchangeable. Retain the bridge with the lantern approach on North Point Road. Give Java Road an open break towards the ferry and a deeper market canopy.

**Quarry Bay · C238, R238, T239, T245, C246.** King’s Road compresses around the car beautifully. The most useful contrast is the release into the arch, steps and glass at Taikoo Place. The [real redevelopment](https://www.swireproperties.com/en/media/press-releases/2024/20241108_tp-redevelopment-completion/) pairs raised walks with gardens. Let a few irregular crowns show above the lower link. The [Monster Building court](https://thingstodoinhk.com/article/monster-building) has protruding air conditioners, weathered colour bands and shop awnings. The game already models a court on link 238. In both forward views I see the street wall first and cannot pick out the entrance quickly. Carry a faded green canopy out to the road edge of the building, darken one passage and light the rear wall through it. Test for a glimpse at 50 km/h. Keep the deep courtyard view for drivers who turn to look.

### Hills and racecourse

| District | Where the drive works | What I would change |
| --- | --- | --- |
| Happy Valley | T252 is unmistakable. The lit stand, marker 4 and buildings opposite give a strong sense of speed even at 50 km/h. | At T254 the number 2 stands alone against the hill. T253 and T254 took about 47 s each with traffic, against about 20 s clear. Carry a lit far rail through the open section and set a low service gate into the near side. Leave the green centre dark. |
| Tai Hang | R263 puts a small garage and a steep bank in the same frame. | C261 is a wall and lamps. Expose one cross-hill stair in the middle of the climb with a thin strip of light up its side. A second row of shops would spoil the climb. |
| Mount Parker | R264 puts towers right against the trees, a convincing boundary between town and hill. | The long fence looks like an extension of Tai Hang. T264 spent 48.7 s following. Open a diagonal view between the trees and show the trail gate side-on from the road. |
| Pok Fu Lam | T152 has a fine skyline through the trees. The hill lights on R151 are a welcome pause. | The two links stretch nearly a kilometre and share a wall, trees and rail. Take the [historical Pokfulam Road bus stop](https://arthistory.hku.hk/HKinTransition/search_only_keyword.php?txtS0=Pokfulam+Road) as a cue. Insert a curved lay-by, bilingual road paint and a covered stair into the village halfway along 152. Keep one side of 151 quiet. |
| Mount Davis | T265 is excellent. The orange crane arms recede into mist at different distances. T277 has an inviting turn between villas. | R272 is nearly black behind the car ahead. Carry just the top of a gantry and three work lights into the gap at the railing. Separate T277 from T121 with a closer villa entrance and a sea view. |
| The Peak | R15 frames the descent with flats. T119 at 5 s puts the pavilion beside a steep fall into the lights. It is worth driving slowly. | C117 faces a nearly anonymous line of lamps. At T119 7.8 s the far road appears to kick upwards even though links 119 and 120 both descend. Check the grade and camera at node 63 together. Add a low stone lookout framing the city and a short run of tram station lighting. Keep Findlay Road's long view. |

## Across the harbour and out to Lantau

| District | What to keep | Next visual test |
| --- | --- | --- |
| Victoria Harbour | C95 frames the Cultural Centre in bridge stays. The three coloured tunnel strips give each crossing its own identity. | The open bridge should remain the scenic choice. Test the six portals above before putting more objects on the promenade. R358 took 88.9 s with 62.1 s following. Give the long bore a recognisable middle section. |
| Tsing Yi | C280 sets up the port, T281 passes the cranes, R282 looks back into a wall of flats. | The tanks and gantries look unoccupied. Put a small lit service building between the tanks and a single working pool of light beneath one crane. |
| Ma Wan | T283 gives an exceptional sense of speed from the rhythm of gold suspension cables. R284 shows an island landing and the next bridge in the same frame. | Preserve darkness under the cables. A ferry wake or one low beacon on the landing would give the water scale. Leave the deck clear. |
| North Lantau | Cyan stays on T285 clearly announce the change of span. | The tower frames a dark rectangle at the exit. Check one lit airport approach sign inside that frame. No new roadside walls. |
| Tung Chung | T287 has convincing tower density. C336 shows the cable cars crossing over the station, one of the best unprompted route hints. | R288 at 8.5–11.5 s has a long podium that reads as a horizontal cut through the shops. Add recessed bus doors, stair breaks and a warm pool at the station end. The cabins should stay visible above the fork. |
| Pak Kung Au | The lamps fall away nicely in T290 and the slope opens at R296. | Tall trees at even spacing and similar retaining stones flatten the climb. Vary one shoulder with exposed rock and a dark cut behind a bus shelter. |
| Cheung Sha | The low structure and water beyond C300 make a strong arrival. | T303 and R304 show similar square, bright boxes. Give one a recessed sea-facing terrace with slatted shades and break the next frontage with a path to the sand. Keep a view through the building. |
| Shek Pik | C305 and R306 pick out the intake tower, a good reason to leave the surrounding ridge dark. | T309 and C312 lose the water behind repeated trees and grey cuts. Adapt the [Keung Shan trail stop](https://www.hiking.gov.hk/trail/info/id/d1E5STBlOVVkcmNTeks3cHM5Zm9BQT09/map_type/1) with a route disc, hydrant and painted stop at one bend. Let the next reveal a short reflection across the dam. |
| Nei Lak Shan | C338 puts gondolas over gravel. F345 alternates a lamp with a dark opening. | By C349 the repeating amber shoulder and rocks look continuous. Thin the outside lights, expose a cable pylon and make the approaching bend visible in the headlamps. |
| Ngong Ping | R316, C317 and C395 show a rich change from a warm village to pale stone, then a monumental silhouette. C401 reveals the monastery around the bend. | Several village fronts use the same height, trim and brightness. Give one a recessed courtyard and another a dark timber shutter. Keep the central view of the statue clear. Check the bottom edge of the camera on the steps. |
| Tai O | C406 has a lovely quiet descent. The lanterns on C410 form a tunnel without a roof. C416 lets the eyes rest. | In R409 the shops read before the water. The [village channels, stilt houses and drying racks](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-tai-o-village.html) are what make the place distinct. Open a gap under a deck, silhouette a sampan and hang one drying rack just inside a stall. Check that the channel reads without the look key. |

## Compare the drive records

Use the [recording conventions and replay command](qa.md#reading-and-repeating-the-records) for the standard runs. The 48 additional probes in this ledger used separate traffic timings, clear roads or the [modified turn approaches](#two-missed-turns-that-looked-like-broken-roads). Compare those probes separately.
