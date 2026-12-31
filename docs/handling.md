# Driving and rendering

[Surfd’s credits](https://surfd.net/credits.html) describe an independent movement model checked against recorded runs and native game tests. They also list Three.js and explain how the team converted maps. [Surfd’s settings](https://surfd.net/) show a 66 Hz simulation and an option to smooth the camera between ticks.

Drift King uses a 120 Hz simulation. It advances the car before each change of key state so a short press between two frames can affect the car. A frame can advance up to 250 ms of simulation. This keeps the clock in step at five frames per second and limits catch-up after a stall. The car, traffic and race timer use the same steps. The game loads detailed street geometry within 290 metres of the car. It keeps those WebGL buffers until the car moves more than 600 metres away.

## Xbox controller

Use a controller with the standard browser mapping. A button press, trigger squeeze or steering input switches the prompts to Xbox controls. A key press switches back. If the active controller disconnects during a drive, the game pauses.

The left stick has a 14% centre dead zone. Steering increases gradually near the centre and reaches full lock at 96% travel. Both triggers use proportional force. Hold LT after stopping to reverse.

| Where | Controls |
| --- | --- |
| Garage | LB and RB change the build. X changes the tune. Y rotates the car. A starts. Menu opens help. |
| Driving | RT accelerates. LT brakes. A applies the handbrake. B uses nitrous. X recovers the car or retries a challenge. |
| Views | Y changes camera. Hold LB to look back or RB to look at a landmark. D-pad down toggles the HUD. |
| Free roam | View opens the map. D-pad up joins an event in the gold circle. |
| Map | Aim with the left stick or use the D-pad to highlight a trip. A selects. X clears the route. Y zooms. LB centres. B returns to driving. |
| Pause and results | Menu pauses. Use the D-pad to highlight an option and A to select it. B resumes or returns to free roam after a race. |

## Streets and navigation

See [City design](city.md) for the geography, grades, landmarks and district references.

The [Playground Games map interview](https://www.topgear.com/car-news/gaming/secrets-behind-a-forza-horizon-world-map-playground-games-spills-all) informed the use of distinct routes and views. The city view shows the shape of the road network. The region view keeps district names visible. The next two levels show landmarks and street names.

The atlas, traffic lanes and roads use the same coordinates. A pin selects a road position. The [route search](../city.js) starts at both ends of that road and works backwards through the network. For a city trip, the search reduces the cost per metre by 6% on main roads. It adds 6% on smaller roads and 26% on the narrowest streets. The Lantau routes use distance alone. The [atlas](../atlas.js) and [driving display](../navigation.js) use the same path length. A site pin ends at the road. The dotted link to the building adds no distance.

The atlas places labels in screen pixels when the view changes. It reserves space for the car, pin, route and visible symbols. It tries the selected site first, then other names and finally street names. The trip line keeps the name even if the label does not fit.

The minimap rotates with the direction of travel and shows more of the road at speed. Symbols stay upright. The selected landmark takes priority when symbols overlap. Each clickable footprint keeps its own link to a road approach, even when two buildings share a block. During a slide the arrow shows the direction the car faces.

On Hong Kong Island and in Kowloon the [traffic simulation](../traffic.js) places one vehicle on links shorter than 210 metres and one in each direction on longer links. Drivers queue for junctions, keep left and turn along quadratic curves. Opposing traffic can cross together when both drivers continue straight. Turning traffic waits for the previous vehicle to clear the junction. At junctions with three or more roads, approaching drivers use the direction of travel of the player and each rival to check for crossing traffic. They look 2.45 seconds ahead and extend this to 3.4 seconds at wide junctions and guided merges. Every 100 ms the simulation sorts traffic by position along one axis. Each driver checks only nearby vehicles when planning a move. Motion and contacts use the full simulation rate.

Traffic uses the outside lane on wide roads. The starting driveway has extra space along the kerb. Trams stay on the rails. Private cars pick up speed on the runway, western highways and selected through roads. They still slow for bends, junctions and traffic ahead.

Double-decker buses cross the harbour via the western and central tunnels. Two more lines serve eastern Hong Kong Island and the loop between Kai Tak and Kwun Tong. Green-roof minibuses take the Peak loop. Lantau has lighter traffic. Service 23 turns back before the junction at Ngong Ping Station, clear of the village shops. Through traffic stays off the village paving, summit loops, Tai O detour, Tat Tung Road and Cable Ridge Trail. These are fictional services. The traffic model allows more space for longer vehicles when braking and checking for contact.

On Lantau the two ends of each bend share a slope. A cubic curve joins the adjacent slopes on the straight. The wheels, camera and traffic use the same height at each position across the road. The car gains speed downhill and loses speed uphill. The effect tapers off below 6 m/s so the car can stop on the stairs. Gravel reduces tyre grip by 17% and increases rolling resistance.

Seven trams share the junction queues. The rails and vehicles use the same curve through each junction. Cars use the outside lanes on these streets. Each tram stops at the end of the line, changes direction and crosses to the departure track. A collision can slow the player but cannot push a tram off its track. A nearby tram rings twice and must move more than 60 metres away before it can ring again.

## Night driving

The renderer groups most buildings in 512 m squares and the main terrain in 1,024 m squares. Towers at least 120 m tall use separate 768 m squares. The camera can see these towers across 3 km of harbour while smaller blocks drop out beyond 1.75 km. It tests each group against the camera view, including the waterfront and traffic. The sky fills the remaining background after the opaque ground and water. See [visual checks](visual-checks.md) for measurements. Mist gathers at water level and thins towards the roofs. A faint glow from the city lights separates the distant ridges. The renderer measures horizontal distance from the camera so the brightness of a building stays consistent as the view turns. Distant windows lose fine detail as the panes become smaller than a pixel.

The main camera draws traffic and rivals within 290 m. Their lights stay visible through the mist and fade over the last 40 m. The mirror draws traffic within 155 m and skips terrain tiles more than 450 m away.

The [harbour show](../festival.js) uses six fixed barges between the two quays. The [2026 Lunar New Year programme](https://www.info.gov.hk/gia/general/202602/11/P2026021100371p.htm) inspired the eight scenes. The game also pairs [brocade crowns](https://www.info.gov.hk/gia/general/202402/07/P2024020600304p.htm) with a [Mid-Autumn fire dragon](https://www.discoverhongkong.com/content/dam/dhk/intl/corporate/newsroom/press-release/hktb/2024/09-firedragon-photo-release-E.pdf).

Each pattern reuses one mesh. The flowers and rings open along the harbour axis so the design reads from either bank. Crowns open twice, with a second colour inside the outer shell. The finale layers silver crowns, gold willows and red peonies over all six barges. The vertex shader applies drag and gravity to the sparks. Before each frame the show selects the strongest nearby flash. This lights the water and nearby façades in the same frame as the burst. Smoke catches the colour of its shell. Reflections follow the bearings of the towers across the harbour. The ferries leave two streaks of foam that fade as they slow down. The sound delay increases with distance from the burst.

The show lasts 23 minutes. It changes the order and timing of volleys on later cycles. The show runs throughout the drive. The clock stops when the game pauses. Drive through a green gate to either harbour promenade. Slow to walking speed and hold **L** to look towards the barges.

[Art director Habib Zargarpour](https://www.cgw.com/Publications/CGW/2004/Volume-27-Issue-9-September-2004-/Like-in-the-Movies.aspx) describes how the Underground team used pools of light, wet roads and camera motion to make a dark course easy to read at speed. Drift King stretches the lamp halos as they pass the camera. The asphalt shader projects broken reflections from shops, lamps and tail lights. A circular buffer records the path of the rear tyres during a slide. The headlights and the light under the car turn with the body. The paint and windows use separate highlights that move as the car passes each lamp. The chase view draws a short trail of mist behind the rear tyres during a slide. The camera follows the path through a slide. Each drive starts in high chase. Press **C** to switch to chase, close, cockpit and back to high chase. High chase moves the camera 1.5 m farther back and 1.1 m higher than chase. Both chase views and the close view lower and widen as speed increases.

The [vehicle models](../car.js) share a cabin profile with separate dimensions for each body style. The Kestrel uses separate wheel and brake light meshes. Traffic uses four car models, two buses and two versions of the tram with different destination boards. Within 48 metres of the player, a soft shadow anchors each traffic car to the road.

[Sound director Charles Deenen](https://designingsound.org/2010/02/23/charles-deenen-special-need-for-speed-exclusive-interview/) describes how his team combined the sound of individual car parts. Drift King uses separate engine, tyre, wind and turbo sounds. The engine level controls the exhaust, intake, turbo and engine echo. The music uses a separate volume control. On gravel the tyre noise changes with speed and distance. Each rival has a separate engine and stereo position. The nearest ordinary vehicle moves across the stereo field. Its pitch changes with relative speed. A short filtered echo builds up as the car enters a tunnel. The exhaust flashes on shifts and under boost.

The [R32 instrument cluster](https://www.gtrusablog.com/2019/09/1989-1994-nissan-skyline-instrument-or.html) inspired the black dial and the 10,000 rpm scale. The orange needle uses the same rev estimate as the engine sound. The red band starts at 8,000 rpm. The digital inset keeps speed and gear visible during a slide. The [cockpit](night/cockpit.jpg) pairs the tachometer with a 320 km/h speedometer. Its trip counter shows kilometres since the car left the garage. An amber turbo gauge sits to the left. The scale from 0 to 1 shows the fraction of available turbo thrust, including the dip during a shift.

The [1989 Skyline GT-R](https://www.nissan-global.com/EN/HERITAGE_COLLECTION/skyline_gt-r_1989.html) inspired the five ratios and twin-turbo straight-six sound. The game synthesises six firing pulses over two crankshaft turns. Engine speed changes the pitch of the exhaust and the intake resonance. Throttle and engine speed build turbo pressure. The same pressure adds thrust and raises the compressor whistle. A shift briefly cuts power. Lifting the throttle or shifting vents the remaining pressure. Nitrous and drift rewards use a separate boost system.

All three tunes share first gear and tyre grip. Each upgrade adds turbo thrust, reduces drag and lengthens the four upper gears. Stage 2 holds more power at high revs. Its fifth gear limits speed to 320 km/h. Nitrous helps the car reach that limit sooner. The tachometer and engine pitch use the selected ratios. Wind and tyre noise increase more slowly in the upper gears. Skids and impacts have separate levels.

## Cornering

[Game Developer’s comparison of racing controls](https://www.gamedeveloper.com/design/implementing-racing-games-an-intro-to-different-approaches-and-their-game-design-trade-offs) discusses the trade-off between grip and precision. [Turn 10’s steering guide](https://support.forza.net/hc/en-us/articles/21423900676371-Forza-Motorsport-Advanced-Wheel-Tuning) explains how steering assistance limits the effect of yaw inertia when the driver reverses direction. In Drift King a tap makes a small correction. Holding the key increases steering lock. Speed and surface grip limit how fast the car can turn. When the driver releases a key, the steering and turn rate settle. The game does not steer towards the road heading.

[Stanford’s drift study](https://ddl.stanford.edu/publications/thesis/dynamics-and-control-drifting-automobiles) describes how steering, drive force and yaw interact when the rear tyres reach their grip limit. Drift King approximates this with two quantities. The handbrake sets the demand for a slide. As the rear tyres lose grip, the rate of change slows to give the driver more time to release the key. A damped spring moves the body towards the corresponding angle relative to the path. This delay lets a short key press produce a small, smooth slide.

At rest, a burnout holds the front brakes and spins the rear wheels independently. The rear wheel speed drives the rev counter, engine sound and smoke. The rear tyres regain grip more slowly under power. Stationary wheelspin adds no drift distance or nitrous.

Above 29 km/h the handbrake can start a slide while turning. With the throttle down, a large slide loses angle slowly between steering taps. As the tyres regain grip, the remaining angle falls faster. A short countersteer reduces the angle. Lifting the throttle or braking unloads the rear more quickly.

During a controlled drift above 43 km/h, holding opposite steering on the throttle for 0.22 seconds transfers the slide to the other side. The handbrake can start this transfer immediately. The body leans into the load and rebounds as the rear swings across. The drift counter holds its value through the straight part of the transfer. Neither distance nor nitrous accumulates there. The second slide continues the same count. Contact cancels the chain.

A controlled slide adds turning force at speed. A long handbrake press can load the rear enough for continued steering and throttle to increase the angle. At about 26 degrees the car starts to lose drive and turning force. Wide slides and countersteering corrections keep the same drift distance and pending nitrous. The drift display shows the angle between the body and the direction of travel.

The cockpit puts the eye 37 cm right of centre and 1.19 m above the road. It uses a fixed 67° vertical field of view. The seat and steering wheel turn together with the road grade. A filtered glance of up to 13° follows the direction of travel during a slide. The driver's head can turn up to one radian towards a landmark. The camera filters road slope separately from kerb height. Reduced motion removes the glance, bank, impact kick and boost zoom in this view. The interior loads on the first forward cockpit frame. All four driving views have a live rear-view mirror. Hold **B** for the full rear view. **V** hides the mirror and leaves the cockpit dials and event clock visible. A new drive restores the HUD. Reduced motion also removes the impact kick and bank in both chase views and the close view.

All three cameras take the road height from the same physics step as the car. This keeps the view steady on a slope when the display draws two frames between steps. The camera smooths the road angle separately. At a wall, the camera moves in at once and eases back as the path clears. On the last part of the Buddha Steps, the camera tilts up and widens the view as the road flattens.

## Impacts

[Box2D’s simulation guide](https://box2d.org/documentation/md_simulation.html) explains friction, the effect of off-centre impulses and why slow impacts should have little rebound. [Forza Horizon 4’s wall contact changes](https://www.gtplanet.net/forza-horizon-4-series-9-preview-apollo-ie-maserati-mc12-four-minis-and-more/) address the time advantage of riding a wall. A side scrape redirects the car along the other vehicle. This prevents a single scrape from applying a new impact on each simulation step. A bumper impact transfers speed between vehicles. There is no separate time penalty for a crash.

Both [races](../race.js) keep the current traffic when the cars line up. Traffic and racers wait for the countdown. Racers can hit each other and ordinary vehicles. Two racers share the displacement from a collision. Traffic continues from its current position after the race.

The rivals use the same car physics and nitrous limits as the player. Each rival uses a separate [neural network](visual-checks.md#train-the-sprint-rivals) on both courses. It selects a target speed, steering distance, driving line and when to catch a slide. They can keep grip, drift through a turn or link slides to earn more charge. They release and press boost again after a cutout.

Gold arrows on the road trace the turn shown on the minimap. At a junction with several exits, drive between the gold posts under the downward arrow. The posts mark the route. You can use any lane. On the minimap, the white arrow is your car. White dots show traffic. Red markers identify Mei (M), Kai (K) and Jun (J). When cars are close together, a line connects each marker to its car.

The city uses the same curves for the pavement mesh and the collision boundary. The game blends the wall direction between sample points to prevent [false impacts at joins](https://box2d.org/posts/2020/06/ghost-collisions/).

Crossings use dropped kerbs based on the [Transport Planning and Design Manual, volume 2](https://www.td.gov.hk/filemanager/en/content_5055/V2_11_2025.pdf). The game spreads each tyre’s climb over a short distance to avoid a [sudden jump at a step](https://docs.unity3d.com/ja/2023.2/Manual/wheel-colliders-introduction.html). Four tyre heights control body lift, pitch and roll. A full climb of 13.5 cm reduces grip by 10 percent.

At a rail the game separates motion along the rail from motion into it. The inward speed sets the friction loss, rebound, sound and camera kick. The body turns towards the new path over several frames.

During a sprint, press **R** off course to return to the last checkpoint or the start. Rivals return to the last checkpoint after 1.5 seconds off course. The race clock keeps running. To start over, pause and select **Restart race**.

First place earns Gold, second earns Silver and third earns Bronze. After a lower finish, the results show the gap to the next medal. The map shows your highest medal for each race and tune, even if a faster run pushes it out of your top five.

Kai Tak Sprint records splits at the runway exit and the exit from the Eastern Harbour Crossing. Central Rush records splits as you turn from Pedder Street onto Des Voeux Road Central and from Arsenal Street onto Hennessy Road. Only the timer appears below the mirror during the race. The result screen shows the sector with the largest time difference from your personal best. A negative time means you were faster. Place and time lock at the line. During the short coast press **Space** for standings, **Enter** for a retry or **Esc** for free roam.

Recovery puts the car in the left lane and preserves the distance, longest drift and nitrous charge. Traffic cannot hit the car for two seconds after recovery.

## Nitrous

The car starts with 60% charge. A full tank lasts 2.5 seconds. A tap spends up to 0.2 seconds. Lifting, braking, using the handbrake, hitting an obstacle or sliding past 0.43 radians cancels thrust. A held key cannot restart it. The extra acceleration comes after the engine limit and falls with grip and slip. The gearbox speed cap still applies.

A clean same-direction pass at 72 km/h or more earns 10%. A corner of about 39° over at least 13 m can earn the same. A controlled drift earns 10% at 15 m. One 60 m drift earns about 31%, compared with 28% for two 30 m drifts. From 65 m, charge increases at a constant rate from 35% to a full tank. Stock needs 180 m in total, Stage 1 needs 320 m and Stage 2 needs 500 m. The game holds this amount through a transfer and banks it when the steering settles above 39.6 km/h. Boost use and impacts clear the pending amount. A continuous circle earns nothing. The [drive checks](road-checks.md) give the measured results.

## Map challenges

Select a clock on the map for directions to a solo start. With an event selected, only its start circle appears on the road. Clear the route to see all nearby starts. Drive into the gold circle, then press **Enter** or **D-pad up** to line up with fresh traffic. Press **R** or **X** to retry from that start. Each challenge stores one local best per tune. Use **Esc** and **End challenge** to keep driving at the current location.

- **Drift practice.** Approach Prince Edward Road at about 100 km/h. At the left cue, turn and tap **Space**. Hold the throttle through the slide. Cross the line with a drift of at least 15 m and no contact. The longest slide counts. The gauge shows the charge you banked or why you lost it.
- **Cable Ridge descent.** Follow the route for 1.8 km on gravel. The clock starts when the car moves. Brake before the tight bends. The fastest time counts.
- **Ngong Ping Climb.** Follow Cable Ridge Trail uphill, cross the village and finish on the Buddha Steps. The clock starts when you move. Drift for at least 15 m of new uphill progress in one slide or linked chain. Each 100 m takes one second off your time, including partial credit between hundreds. Finish a slide cleanly or cross the line to bank it. Contact costs the current slide. Driving back over the same ground earns nothing. The lowest adjusted time wins.

To earn a climb medal, meet both limits in one run. The time limit includes the drift bonus. The game saves the highest medal and the fastest adjusted time separately for each tune. Earlier records contain only the time.

| Medal | Minimum drift | Stock | Stage 1 | Stage 2 |
| --- | ---: | ---: | ---: | ---: |
| Bronze | 500 m | 1:30 | 1:25 | 1:22 |
| Silver | 1,000 m | 1:12 | 1:05 | 1:02 |
| Gold | 1,500 m | 1:00 | 0:53 | 0:50 |

## Checks

The [city tests](../tests/city.js) check acceleration without nitrous, tune selection after recovery, street connectivity, road slopes, barge clearance, ferry routes, plot clearance, street frontage, pavement joins, kerb transitions, steering release, the first left turn in traffic, drift exits onto Harbour Bridge, linked drifts on Lung Wo Road, left-hand traffic, tram and bus routes, impacts, clean passes and recovery. See [game checks](visual-checks.md) for the test commands.
