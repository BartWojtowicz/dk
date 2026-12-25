# Drift King interface study

[Driving view](night/ui-drive.jpg) · [City map](night/ui-city.jpg) · [Garage](night/ui-menu.jpg) · [Remaining checks](../TODO.md)

## Free roam

The street display identifies the current road and district. The space above the minimap stays clear so the driver can see the kerb and crossing traffic. A player-selected pin adds a gold route on the map and a destination and distance in the street display.

I used local WebKit and the [software rendering method](visual-checks.md) on macOS. The screenshots show the current interface at 1280 × 720. The layout comparisons below predate the current set of map shortcuts. The tests used scripted inputs. There was no human playtest, eye tracking or hardware frame timing.

The [browser check](visual-checks.md#check-the-interface) reached all 54 sights by keyboard and pointer at all three sizes. The controls, pause and map dialogs fit at the seven sizes below. At 1920 × 1080, a capital H in WebKit measured 18.4 px on the trip line and map zoom button and 18.6 px on the launch button. The pending charge stripes have 9.22:1 contrast. Stored charge against its track gives 8.82:1.

## The moving map

The [minimap and atlas](handling.md#streets-and-navigation) already agree on roads and symbols. The rotating map lets the driver compare a turn with the road ahead. North up gives a stable reference when planning a trip. In a [navigation experiment](https://pubmed.ncbi.nlm.nih.gov/22908682/), track up helped route following. In a [game maze study](https://www.yorku.ca/mack/ec2018.html), both minimaps beat a standalone arrow on completion time. Neither experiment tested this city. Both support the use of a rotating minimap while driving.

- **Shape.** I tried a rounded square in the same 184 × 184 SVG opening as the circle, with a corner radius of 17. I sampled a route to Salisbury Road at 1 m intervals from road midpoints, 2.7 m left of centre. I kept the 418 approaches that pointed along the route on their own road. The square showed a median 12 m more continuous route at scale 0.405 and 22 m more at 0.26. The 90th percentiles were 74 and 109 m. Straight ahead, both show 118 map units, about 291 or 454 m. The square covers about 26% more scene area and needs different compass and badge limits. The gain is mainly on diagonal routes.
- **Detail.** I checked both directions on all 419 links with the same route selected. At 14 m/s, one of 444 visible badge discs touched the gold stroke. At 52 m/s, 19 of 870 did. I used centre-to-segment distance below the badge radius of 9 plus half the route width. No centre was within 5 map units of the line. This test excludes outlines and traffic. It gives little reason to hide all landmarks.
- **Line weight.** At 1280 px wide the baseline gold line shrinks from 4.85 to 3.11 CSS px as the map zooms out. Traffic dots shrink from 3.53 to 2.26 px. The trial held them near 4.7 and 3.7 px and dimmed ordinary plots. Keep the dark edge. Gold against the main road is only 1.05:1, compared with 11.24:1 against its outline.

## The atlas and dialogs

The baseline City map had a 990 px dialog cap that left much of a large screen unused. I tried a wider map with all names enlarged, then a smaller set of names with adjusted positions. The table counts intersecting pairs of district text rectangles. It excludes text halos, roads, pins and the car. A label still crossed the gold line on the first sparse layout. I changed the eastern Kowloon label for the final view.

| Viewport | Baseline City type → trial, CSS px | Overlaps with 33 → 16 trial labels | Controls overflow, baseline → trial, px |
| --- | ---: | ---: | ---: |
| 800 × 600 | 6.0 → 15.0 | 14 → 0 | 148 → 0 |
| 960 × 540 | 5.4 → 15.0 | 16 → 0 | 208 → 6 |
| 1024 × 768 | 7.6 → 15.0 | 6 → 0 | 0 → 0 |
| 1280 × 720 | 7.7 → 15.4 | 3 → 0 | 21 → 0 |
| 1366 × 768 | 7.7 → 16.4 | 3 → 0 | 0 → 0 |
| 1920 × 1080 | 7.6 → 22.9 | 3 → 0 | 0 → 0 |
| 2560 × 1080 | 7.6 → 23.0 | 3 → 0 | 0 → 0 |

I multiplied SVG font size by the screen transform. Dialog overflow is scroll height minus client height. The trial used 96% of the viewport width up to 1920 px, a 15–23 px label range and a shorter controls list. The measurements do not show whether every command fits after all text is restored.

**Selection.** The map opens with keyboard focus on the street plan. Each arrow key moves the cursor by 2.3% of the view width. The cursor selects a sight within 1.7% of that width. At City zoom these distances are 237 m and 175 m. Check the Aim label before you set a pin.

From the starting position, I rounded each sight to the nearest keyboard step on both axes. Of 54 sights, the nearest step missed 10 at City zoom and two at Region zoom. It reached all 54 at District and Street zoom.

**Menus.** The [garage](night/ui-menu.jpg) pairs the launch action with the location and groups the car controls beside the model. The driver can select a swatch or engine stage directly. Help groups commands by task. The pause dialog fit at all seven sizes.

## Design references

- [The Crew Motorfest](https://news.ubisoft.com/en-ca/article/OUUpCEKxrkfv6I5sGAeWz/the-crew-motorfest-accessibility-spotlight) offers solid backing for moving HUD text. [Forza Horizon 5](https://support.forza.net/hc/en-us/articles/4409280058259-Forza-Horizon-5-Accessibility-Support) separates interface colour, notifications and text size. For this game the first experiment used solid backing and fewer simultaneous messages. The existing V shortcut still has a clear job.
- [Xbox text guidance](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101) uses an 18 px PC reference at 1080p and measures visible glyphs. CSS sizes alone cannot establish that result. [Contrast guidance](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102) gives 4.5:1 for normal text and 3:1 for large elements. The trial gold and mint on `#071922` give 12.18:1 and 11.75:1. The original pending and stored charge colours differ by only 1.17:1. These are solid sRGB colour pairs before blending.
- [Mapbox label placement](https://docs.mapbox.com/help/dive-deeper/optimize-map-label-placement/) explains priority and alternate positions. The existing SVG can use both. [W3C dialog guidance](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) explains focus entry, movement and return. Tab to drive is a game shortcut that conflicts with normal dialog navigation.
