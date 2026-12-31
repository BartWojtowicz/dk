# City design

Each route needs a shape that the driver can recognise before the next junction. On the waterfront, leave a clear view of the opposite shore. In shopping streets, use balconies, signs and low canopies to frame the road. On the hills, alternate rock walls with views across the water.

## Geography and scale

The [city graph](../city.js) has 292 nodes and 419 two-way links across 37 districts. The [Lands Department street maps](https://www.landsd.gov.hk/en/resources/mapping-information/ehkg.html) informed the district layout. Hong Kong Island runs along the south side of Victoria Harbour. The [Western Harbour Crossing, Cross-Harbour Tunnel and Eastern Harbour Crossing](https://www.td.gov.hk/en/transport_in_hong_kong/tunnels_and_bridges_n/location_map/index.html) connect the two shores. The game uses level tunnel interiors and adds a fictional bridge for an open view of the fireworks. Exit boards count down in 200 m steps to the last 100 m. Blue light marks the western exit, green marks the central exit and amber marks the eastern exit.

The [Transport Department Road Network](https://data.gov.hk/en-data/dataset/hk-td-tis_15-road-network-v2) informed the street directions and connections. [Nathan Road](https://www.gohk.gov.hk/en/spots/spot_detail.php?spot=Nathan+Road) runs north from Tsim Sha Tsui to Boundary Street. Lai Chi Kok Road turns northwest through Sham Shui Po. Waterloo Road continues uphill through Kowloon Tong. Temple Street starts at Austin Road. Jordan Road crosses both streets and continues towards West Kowloon. On the island, Man Kwong Street follows the ferry berths and connects back to Man Cheung Street. The game compresses distances and changes junctions to make room for turns.

The northern roads climb from the flat harbour to 74 m on the ridge. The [Kai Tak site plan](https://www.ktd.gov.hk/photo/environmentalmonitoringworks/html/MA14008_BMR_M10_v1.2.pdf#page=11) informed the long southeast runway and the channel behind it. The game places the tunnel portals on the Island Eastern Corridor and Cha Kwo Ling Road. The elevated deck beside Hoi Bun Road is scenery.

The reference data comes from [DATA.GOV.HK](https://data.gov.hk/en/terms-and-conditions). The Government of the Hong Kong Special Administrative Region and the relevant organisations retain all intellectual property rights in the source data and copies.

The [Peak Tower](https://www.thepeak.com.hk/en/heritage/history-of-the-peak-tower) and views from the [Peak Circle Walk](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-peak-circle-walk.html) inspired the summit. The fictional driving loop links the stone arches of the Peak Lookout, the upper [Peak Tram](https://www.thepeak.com.hk/en/heritage/history-of-the-peak-tram) platform and the green roof of [Lions Pavilion](https://lcicon.lionsclubs.org.hk/guide.pdf#page=18). The tram at the platform is stationary.

The southern hillside uses a 16 m grid. The forest follows the triangles of the ground mesh. The road cuts and villa sites interrupt the slope. The highest junction on the Peak is 167 metres above the harbour. The road surface, traffic, player and cameras follow the same slope. Short curves flatten the road at each junction. On Hong Kong Island, the grade does not affect acceleration or braking.

Mount Davis Road is a fictional coastal route. It starts beside a container port, climbs through a series of short turns and joins High West Road. Sassoon Road gives the driver an earlier exit to Pok Fu Lam Road. The eastern ridge lifts Tai Hang Road above the flats in North Point.

## Road network audit

The audit compared the Transport Department centre lines with the game. It counted routes between every pair of road midpoints and checked access to the 47 landmarks present at the time. These counts measure the choices of the route planner. Players can take other routes. A street with few through trips can still offer a market, a view, a drift or a different surface.

The changes reduced the number of junctions with three or more exits from 173 to 149. On the revised map, a distance-only search used an average of 196 m of narrow city streets per trip. With [road preferences](handling.md#streets-and-navigation), the average fell to 64 m. The average trip grew from 3,789 m to 3,811 m. This comparison covers all 77,815 pairs. The narrow street count includes only intermediate links under 14 m wide outside the western extension.

| Districts | Driving decision |
| --- | --- |
| Central, Sheung Wan, Sai Ying Pun | Remove the parallel Wellington Street route, the cut across the pier loop and the lower part of Hill Road. Keep the tram corridor and the short Li Yuen West market. |
| Wan Chai, Causeway Bay, North Point, Quarry Bay | Connect Connaught Road to Harcourt Road and Gloucester Road, then continue past the typhoon shelter. The [surface route towards Causeway Bay](https://www.td.gov.hk/filemanager/en/content_4926/route_4_eb_to_causeway_bay_and_kln_%28c%29.pdf#page=3) informed the alignment. Keep the side roads that reach markets and Taikoo Place. |
| Mount Davis, Pok Fu Lam, The Peak | Distinguish the western climb from the summit. Keep the coastal turns, the shorter Sassoon Road exit and the summit loop. |
| Happy Valley, Tai Hang, Mount Parker | Keep the circuit around the racecourse. The ridge road and the short descent offer two ways back to the tram line. |
| Victoria Harbour, Hung Hom, Kowloon Tong | Continue north from the tunnel on Princess Margaret Road to Waterloo Road. The [Route 1 corridor](https://www.hyd.gov.hk/en/road_and_railway/road_network/kowloon.html) inspired the drive. The game uses surface junctions. Keep the open bridge for views of the fireworks. |
| West Kowloon, Tsim Sha Tsui, Jordan, Yau Ma Tei | Remove Cultural Drive and Reclamation Street. Run Austin Road West towards Canton Road and Jordan Road west to Nga Cheung Road. End Kowloon Park Drive at Austin Road. Keep the central section of Middle Road beside the park. |
| Mong Kok, Sham Shui Po | Widen Prince Edward Road West. Replace the diagonal shortcut with Tung Choi Street east of Nathan Road. Argyle Street separates the [clothing stalls](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-ladies-market.html) from the [aquarium shops](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-goldfish-market.html). Keep the Apliu Street electronics row. |
| To Kwa Wan, Kowloon City, Kai Tak | Preserve the first left from the driveway, the workshop loop and the park approach. Keep the runway turn and concentrate the terminal roof near the tip. End the Kai Tak district below the ridge. |
| Kowloon Bay, Kwun Tong | Three cross streets each carried 4 to 13 through trips in the original 85,491 pairs. Remove them. Wang Chiu Road and Hoi Yuen Road still connect the waterfront to the inland route. |
| Tsing Yi, Ma Wan, North Lantau, Tung Chung | Keep the uninterrupted bridge run. The first major choice comes at the town, where the road splits towards the cable car and the mountain pass. |
| Pak Kung Au, Cheung Sha, Shek Pik, Nei Lak Shan, Ngong Ping | Keep the long paved approach despite low through traffic. It offers high-speed bends and a dam crossing. The gravel trail and the summit circuit serve different driving styles. |

## Reading the route from the street

On Kowloon City Road, the green shop awnings lead to the first left. The yellow paving gives way to an open view of the harbour at Salisbury Road. The return through Nathan Road runs between the park arcade and Chungking Mansions. Temple Street has food counters, Apliu Street has trestles and cable racks, and fish bags hang outside the aquarium shops on Tung Choi Street.

Five pedestrian spans mark city crossings. At Kowloon Station the stairs turn down beside the road. The trams pass an office gallery in Central and a curved span in Wan Chai. The market walk in Kwun Tong and the arch at Taikoo Place end the two eastern runs. Two glass footbridges link the estates in Tung Chung across North Lantau Highway. Their decks step down with the road. On Lugard Drive the two downhill sections beside the pavilion share a slope through the bend. High West has a trail gate, steps and an opening towards the port.

The three harbour tunnels descend 14 m. A 64 m open cut separates each roof from the junction. The [lane signals](https://www.td.gov.hk/en/road_safety/road_users_code/index/chapter_8_the_language_of_the_road/tunnel_area_and_expressway_signals/index.html) face incoming traffic. Green bands mark Cross-Harbour, blue marks Western and amber marks Eastern. Signs count down to the far portal. See the [road checks](road-checks.md) for traffic and route comparisons.

## Lantau

The [western extension](../lantau.js) has 14.97 km of roads. The [Lantau Link](https://www.hyd.gov.hk/en/road_and_railway/road_network/airport.html) sets the order of the suspension bridge, viaduct and cable-stayed bridge. On Ma Wan the ship-shaped hall faces the viaduct. The [waterfront ark](https://www.travelchinaguide.com/attraction/hongkong/noahs-arch.htm) inspired its curved hull. The [airport terminal](https://hkie.org.hk/ea/en/project/9) has a scalloped roof. Both buildings sit closer to the highway in the game. A floodlit load under a crane marks Tsing Yi. A bus entrance and a covered walk mark the approach to the cable station.

The arched gate and six guns of [Tung Chung Fort](https://www.amo.gov.hk/filemanager/amo/common/download-area/pamphlet/relics_in_tung_chung.pdf#page=4) mark the turn inland. From Tung Chung the paved drive follows the [route 23 corridor](https://www.legco.gov.hk/yr2025/english/subleg/negative/2025ln075-e.pdf#page=11). Road and terrain samples informed the two climbs. In the game the pass reaches 125 m. The road drops to 6 m near the cafés at [Cheung Sha](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-cheung-sha-beach.html) and follows the dam at [Shek Pik Reservoir](https://www.wsd.gov.hk/en/customer-services/other-customer-services/fishing-in-reservoirs/brief-introduction-of-reservoirs/shek-pik-reservoir/index.html).

A 2.62 km detour leaves Keung Shan Road below the pass and returns higher up. The fishing village of [Tai O](https://www.gohk.gov.hk/en/spots/spot_detail.php?spot=Tai+O) inspired the stilt houses and the shrimp paste and salted fish stalls. The market crossing and Sham Wat Ridge are fictional driving routes.

The [Ngong Ping cable car](https://www.np360.com.hk/en/cable-cars) inspired the angle station across Tung Chung Bay and the cabins above the ridge. The lower span crosses Tat Tung Road so drivers can see the cabins before the highway fork. Cable Ridge Trail is a fictional 2.07 km gravel road. It climbs from 10 m to 194 m. Trees shelter the lower turns. Above the cloud layer, gaps in the scrub give views back towards the runway. Reflector posts and grass mark the edge of the gravel. The real [Ngong Ping Trail](https://www.np360.com.hk/en/things-to-do/nearby-attractions/ngong-ping-trail) is a hiking and rescue route. The game omits [vehicle access restrictions](https://www.td.gov.hk/en/public_services/licences_and_permits/lantau_closed_road_permit/driving_on_lantau_island/index.html).

The [village](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-ngong-ping-village.html) and the [Pai Lau at the piazza](https://www.tourism.gov.hk/resources/english/paperreport_doc/press/2010-08-02/eng_annex_factsheet_of_ngong_ping_piazza.pdf) frame the approach at [Ngong Ping](../ngongping.js). The [Bodhi Path](https://www.tourism.gov.hk/resources/english/paperreport_doc/press/2010-08-02/eng_annex_factsheet_of_ngong_ping_piazza.pdf#page=2) inspired the twelve stone guardians and lotus lanterns along the central avenue. The game places a pavilion and a covered gallery over a pond east of Lotus Terrace. Two towers flank the monastery. The 38 posts of the [Wisdom Path](https://www.np360.com.hk/en/things-to-do/nearby-attractions/wisdom-path) form a figure of eight on the opposite slope.

The real [Tian Tan Buddha](https://www.gohk.gov.hk/en/spots/spot_detail.php?spot=Po+Lin+Monastery+and+The+Big+Buddha) measures 34 m including the base. In the game the figure and the lotus rise about 49 m above the upper terrace. The 268 steps form a fictional drive with a smooth wheel surface under the treads. Lotus Court circles the pedestal at 223 m above sea level. The wider Lotus Terrace loop passes the monastery and the wooded slopes below.

## Districts at street level

[Hong Kong’s Lunar New Year displays](https://www.discoverhongkong.com/eng/culture/the-ultimate-guide-to-chinese-new-year-in-hong-kong.html) and [knot pendants sold in Sham Shui Po](https://www.chinadailyhk.com/hk/article/372035) inspired the red and gold decorations. Look for alternating knots and lanterns above the tram tracks on Des Voeux Road Central and Hennessy Road. Smaller groups hang under commercial canopies. Pendant lamps light individual lobby bays. Shop shelves lose their colour detail with distance.

The [street generator](../streets.js) leaves space for driveways, promenade gates and landmark entrances before it fills a block. Most small lots span 10–19 m and take two bays. Commercial lots can span 39 m. Keep smaller lots on Nathan Road, Hankow Road and Li Yuen West. Follow the road grade at the threshold and keep the roof level.

Three fictional double-decker routes have matching shelters. Look for red **88 Mong Kok** on Nathan Road, blue **18 North Point** on King’s Road and gold **28 Kwun Tong** on Hoi Bun Road. The [round stop flag at Fu Tip](https://commons.wikimedia.org/wiki/File:Fu_Tip_Bus_Terminus_KMB_74_bus_stop_flag_15-07-2024.jpg) and [bilingual bus displays](https://doc.irasia.com/listco/hk/transport/annual/ar158393-e111.pdf#page=1) informed the signs. The shelters occupy recessed shop bays on the left of the route. They are scenery. Buses follow the [traffic simulation](handling.md#streets-and-navigation) without stopping for passengers.

The [trade lists and displays](../shops.js) group businesses by street and district. A specialist row can occupy just one side of a link. The [building generator](../scenery.js) uses a separate random sequence for tenants. It puts recent choices at the back of the list and avoids them for up to four selections. Reloading a link gives it the same tenants. A shutter covers the stock and hides the shop sign. Estate gates, stairs and service bays interrupt the row.

Build displays into the road mesh. A driver should recognise the trade from its stock before the lettering is clear. Keep counters, lifts and shelves behind the pavement edge. Use a short market canopy to frame an entrance. Leave space above the tram wires and keep the edge of a turn in view. See the [survey](neighbourhoods.md) for block locations, comparisons and exceptions.

The [M+ sign archive](https://www.mplus.org.hk/en/collection/archives/photographs-neon-signs-hong-kong-ca13-4/) informed the mix of horizontal and vertical signs. The game keeps more projecting signs than a contemporary street would have. The [sign generator](../signs.js) draws Traditional Chinese and English on a single sheet at startup. It uses the Chinese fonts installed on the device. Each projecting panel has one surface. The shader reverses the texture coordinates when the driver approaches from the other direction.

The green [double-decker tram](https://www.discoverhongkong.com/eng/attractions/everything-to-know-about-the-city-beloved-ding-ding.html) gives the island a different traffic pattern from Kowloon. The game joins Des Voeux Road West, Des Voeux Road Central, Hennessy Road and King’s Road into one fictional service from Sai Ying Pun to Quarry Bay.

| Area | What to look for |
| --- | --- |
| Central and West Kowloon | Stone frames and glass lobbies in Central. Trees open onto the harbour along Museum Drive, inspired by [Art Park](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-art-park.html) |
| Wan Chai | Blue plaster and overhanging verandas inspired by the [Blue House cluster](https://www.heritage.gov.hk/filemanager/heritage/en/content_101/ResourceKit_BlueHouseCluster.pdf#page=49). The circular [Hopewell Centre](https://www.hopewellcentre.com/eng/hc_introduction.htm) rises above the shorter buildings |
| Sheung Wan and Sai Ying Pun | Warm shop interiors and green roof tiles at [Man Mo Temple](https://www.discoverhongkong.com/eng/themed-travel/hong-kong-good-take/sheung-wan-heritage-landmarks-cinematic-tales.html). The temple faces Des Voeux Road West in the game |
| Causeway Bay and Tsim Sha Tsui | Curved video screens over department stores. The [Space Museum dome](https://hk.space.museum/en/web/spm/about-us.html) breaks the line of towers on Salisbury Road |
| North Point, Quarry Bay, Hung Hom and Kowloon City | Projecting window bays, drainpipes and air conditioners. The connected fronts of [Quarry Bay’s apartment blocks](https://www.canon.com.hk/en/club/article/itemDetail.do?itemId=10442) give way to a [glass footbridge at Taikoo Place](https://ir.swireproperties.com/en/ir/presentations/esgq3investorday2019.pdf#page=16) |
| Jordan, Yau Ma Tei, Mong Kok and Sham Shui Po | [Temple Street gates](https://www.discoverhongkong.com/content/dam/dhk/intl/plan/traveller-info/e-guidebooks/yau-ma-tei-en.pdf#page=8), food stalls, watch dealers on Nathan Road and electronics along Apliu Street |
| To Kwa Wan | Food stalls line both sides of Pak Tai Street. The glass canopy and green awnings mark the turn from Kowloon City Road. |
| Kowloon Tong and Kowloon City | Tree-lined slopes above Boundary Street. Carpenter Road passes the walled garden and tiled roofs of [Kowloon Walled City Park](https://www.lcsd.gov.hk/en/parks/kwcp/common/attachment/kwcp_leaflet_english.pdf#page=5). |
| Kowloon Bay and Kwun Tong | The red podium, round glass wall and twin towers of [MegaBox](https://www.wongtung.com/en/projects/enterprise-square-5-megabox/) face the runway. Follow the elevated bypass along the [Kwun Tong promenade](https://www.lcsd.gov.hk/en/parks/ktp/index.html) or climb to the inland workshops on Kwun Tong Road. |
| Kai Tak | The faceted shell of [Kai Tak Stadium](https://www.kaitaksportspark.com.hk/venues-spaces/4) leads to the long, low terminal roof |
| Happy Valley | Track rails, paddock lights and a covered grandstand on Wong Nai Chung Road |

On the island, the sheltered boats off Causeway Bay give way to the tram tracks on King’s Road. At Quarry Bay, look for the recessed courtyards on King’s Road and laundry on Model Lane. The [Taikoo Square plan](https://www2.taikooplace.com/-/media/files/taikooplacebrochurev4.ashx#page=3) inspired the pools, trees and elevated walkway. The [Alexander Grantham](https://hk.history.museum/en/web/mh/about-us/fireboat-alexander-grantham-exhibition-gallery.html) sits in a dry berth beside the Island Eastern Corridor.

## Building references

The references below include local data from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), architects and Hong Kong heritage guides. The [street models](../architecture.js) use original geometry. A building faces its driving approach in the compressed city. The game does not fetch articles, images or map tiles.

| Reference | In-game approach | Visible features |
| --- | --- | --- |
| [The Arch](https://www.agcdesign.com.hk/en/projects/details/14/11/) | Nga Cheung Road near Austin Road West | Copper window frames and four residential towers with a high club floor above the harbour opening |
| [The Center](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-the-center.html) | Des Voeux Road West near Pedder Street | Triangular glass facets, bands of coloured light and a spire |
| [Lippo Centre](https://paulrudolph.org/project/lippo-center/) | Harcourt Road | Two blue octagonal shafts with offset projecting bays above a glazed walkway |
| [Western Market](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-western-market.html) | Des Voeux Road West near Morrison Street | Red brick, striped corner towers and arched windows |
| [Blue House](https://www.gohk.gov.hk/en/spots/spot_detail.php?spot=The+Blue+House) | Queen’s Road in Wan Chai | Four storeys with open balconies and thin metal railings above the shops |
| [Hong Kong Coliseum](https://www.lcsd.gov.hk/en/hkc/aboutus/abouthongkongcoliseum.html) | Salisbury Road in Hung Hom | A ribbed inverted pyramid with a recessed entrance below the roof |
| [One Island East](https://www.wongouyang.com/projects/taikoo-place/) | Quarry Bay Street near Taikoo Place | Rounded glass corners, four bright vertical ribs and trees beside the lobby |
| [Cattle Depot Artist Village](https://en.wikipedia.org/wiki/Cattle_Depot_Artist_Village) | Ma Tau Kok Road | [Brick sheds](https://fpf.ccidahk.gov.hk/en/location/detail.php?id=277), pitched roofs and a low wall on the bend before Kai Tak Stadium |
| [Lui Seng Chun](https://en.wikipedia.org/wiki/Lui_Seng_Chun) | Lai Chi Kok Road near Tong Mi Road | [Curved verandas](https://www.heritage.gov.hk/filemanager/heritage/en/content_56/Resource_kit_Lui_Seng_Chun.pdf#page=10) and pale pillars |
| [Langham Place](https://en.wikipedia.org/wiki/Langham_Place_%28Hong_Kong%29) | Argyle Street | [Rounded glass tower](https://www.wongouyang.com/projects/langham-place-hong-kong/) above a bright shopping arcade |
| [Chungking Mansions](https://en.wikipedia.org/wiki/Chungking_Mansions) | Nathan Road opposite the Peninsula | Recessed entrance, guest house signs and rows of air conditioners |
| [Jardine House](https://en.wikipedia.org/wiki/Jardine_House) | Pedder Street | Round windows on a silver facade above an open colonnade |
| [HSBC Building](https://en.wikipedia.org/wiki/HSBC_Building_%28Hong_Kong%29) | Des Voeux Road Central | Stepped banks of floors, exposed braces and escalators under the atrium |
| [Central Plaza](https://en.wikipedia.org/wiki/Central_Plaza_%28Hong_Kong%29) | Gloucester Road | [Triangular tower](https://www.skyscrapercenter.com/building/central-plaza/277), gold ribs and a four-colour mast |
| [Monster Building](https://en.wikipedia.org/wiki/Monster_Building) | King’s Road | A narrow court with shops under tall, tightly spaced flats |

## Victoria Harbour

The [waterfront](../waterfront.js) uses the same quay outlines for the seawalls and the atlas. The roads, harbour width and building footprints are compressed for driving. The bridge divides the Clock Tower from the Cultural Centre in the game. The game adds 25 fictional vehicle entrances to the promenades. Each entrance uses the same width for the gap in the railing, the collision boundary and the map symbol. The quays stay clear of through traffic. Timber rails, inset plaques and bands of darker stone follow the water. The trellises cast narrow bands of shade along the Avenue of Stars.

Follow Salisbury Road east from the Star Ferry pier. The [Cultural Centre site plan](https://www.lcsd.gov.hk/en/hkcc/common/b5/hiring/files/HKCC%20Site%20Map%20%28Jun%202024%29.pdf) sets the order of the plaza, Space Museum, Museum of Art and Avenue of Stars. The [Clock Tower](https://www.amo.gov.hk/en/historic-buildings/monuments/kowloon/monuments_43/index.html) has a 44-metre brick shaft and turret with a seven-metre rod. The [Cultural Centre](https://www.hkculturalcentre.gov.hk/en/hkcc/aboutus/reports/2016-2018_Biennial%20Report_Eng.pdf) has a curved roof. The [foyer exterior](https://www.lcsd.gov.hk/en/tech/common/pdf/en/hkcc-ch-lfe.pdf#page=1) inspired the sloping tiled columns, broad entrance steps and lights under the eaves. Across the road, two wings frame the courtyard of [The Peninsula](https://www.peninsula.com/-/media/01-hong-kong-property/meetings-and-events-factsheet-14012024.pdf).

Beyond the dome, folded panels face the water at the [Museum of Art](https://www.archsd.gov.hk/media/reports/past-sustainability-reports/report2019/pdf/en/fosterting_sustainability.pdf#page=4). The [Rosewood tower](https://www.kpf.com/project/rosewood-hong-kong) steps back above the [K11 terraces](https://www.kpf.com/project/k11-musea). The lit edge and trellises follow the [Avenue of Stars design](https://www.fieldoperations.net/project/avenue-of-the-stars).

The ferry crosses to the [Central piers](https://www.tpb.gov.hk/en/papers/MPC/HK/A_H24_26/A-H24-26%20MPC%20Paper.pdf#page=4) west of the Observation Wheel. The two piers share a clock tower. Farther east, [Tamar Park](https://www.lcsd.gov.hk/en/parks/tp/) opens onto the harbour in front of the government offices.

## Sightlines

The [Hong Kong Observatory’s photographs of low clouds](https://www.hko.gov.hk/en/education/earth-science/optical-phenomena/00349-colours-of-clouds.html) show how street lights colour the cloud base. The [sky shader](../graphics.js) samples a small noise texture at two scales. The light changes from warm over the harbour to cool over western Lantau. Look across the water from Cable Ridge for the moon reflection.

From Lugard Drive, look for groups of lit windows below the ridge. The shader draws these on the mountain mesh, so they do not have the parallax of nearby towers. They fade towards Lantau, where only scattered lights remain.

The [cityscape](../hongkong.js) and atlas use the same plots. The [Planning Department’s urban design guidance](https://www.pland.gov.hk/file/tech_doc/hkpsg/full/pdf/ch11.pdf) informed the changes in height between small blocks, office towers and the ridges. Lower roofs keep the [Bank of China Tower](https://www.pcf-p.com/projects/bank-of-china-tower/) in view from Kowloon. The [M+ facade](https://www.mplus.org.hk/en/mplus-facade/) faces the water. The [ICC](https://www.kpf.com/project/international-commerce-centre) and [Convention Centre](https://www.tourism.gov.hk/symphony/english/participating/participating_hk_05.html) mark the western approach and Wan Chai.

Keep the main approach clear when adding a landmark. Reserve the plot or remove any generated blocks that overlap it. Leave a gap in the nearest row of shopfronts. For a park or stadium, open the adjacent streets on the side that faces the site. Check both directions from the chase camera and inspect the label on the zoomed map.

The north skyline takes its shape from the steep western face and long back of [Lion Rock](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-lion-rock-country-park.html). Look north from the ridge near Victoria Gap. The mountain profile follows the camera. The buildings stay fixed. In eastern Kowloon and beyond the runway, groups of flats share a roof line. Each block has four wings around a central core based on a [Housing Authority floor plan](https://www.housingauthority.gov.hk/common/pdf/global-elements/estate-locator/standard-block-typical-floor-plans/07-NewCruciform.pdf). Recesses between the wings cast dark vertical bands across the windows.

## Street references

The blue lights and long turn at the end of the Kai Tak peninsula refer to the [former runway](https://www.info.gov.hk/gia/general/201408/10/P201408080520.htm) and [cruise terminal](https://www.gohk.gov.hk/en/spots/spot_detail.php?spot=Kai+Tak+Cruise+Terminal). Apron numbers count down towards the terminal. At the stadium, a dashed curve joins the left lanes of Kai Tak Approach and Shing Kai Road. The [automated driver](../tests/drives.js) uses the same curve.

The [State Theatre appraisal](https://www.aab.gov.hk/filemanager/aab/common/historicbuilding/en/N46_Appraisal_En.pdf) describes the concrete arches above the auditorium. Look for them on King’s Road. [North Point street photography](https://tahusa.co/guides-and-tips/best-places-for-street-photography-in-hong-kong-north-point/) informed the shop signs, awnings and tram wires. The yellow crossings and kerb lines follow the [Transport Department’s road marking examples](https://www.td.gov.hk/en/road_safety/road_users_code/index/chapter_8_the_language_of_the_road/road_markings_giving_orders_/index.html).

See [Driving and rendering](handling.md) for navigation, traffic and the harbour show. See [game checks](visual-checks.md) for the test commands.
