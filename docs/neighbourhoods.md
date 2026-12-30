# Neighbourhood survey

## Street comparison on 31 December 2026

[Six matched views](night/city-survey.jpg) · [Results by road](city-survey.csv) · [Network and landmarks](city.md)

The [automated driver](../tests/drives.js) ran for 129,607,660 physics steps at 120 Hz, or 300.02 simulated hours. Five batches covered about 25,200 km. Each trip used an approach, a target road and an exit. Each target had 135 to 141 attempts. The survey alternated directions, varied both turns and cycled through the three tunes. It scaled the target speed from 63% to 137%. The clear-road runs limited road lookup to a box 60 m beyond the trip nodes. There was no live rendering during these runs.

The driver finished 57,790 of 57,831 trips. A repeat check on the eight affected links showed missed lines and stalls. The most common miss was the approach from node 176 through 104 onto Waterloo Road, link 85. These are limits of the driving test. In a separate check with moving traffic, the driver finished one trip per district and recorded six contacts across three trips.

I reviewed a High Chase frame from each target road. Each pair uses the same recorded car position, the initial traffic layout and a 512 × 288 WebGL canvas. The CSV counts draw calls and vertices submitted across the whole frame. Across 419 pairs, calls went from 28,849 to 28,879 and vertices from 285,472,791 to 285,247,473. The junk and wake add two calls within 650 m. These counts do not measure frame time.

| Area | Finding and change |
| --- | --- |
| Central and West Kowloon | The same dark glass filled both sides of the street. Central now has diagonal braces on selected lobbies and lit displays at shops. The [M+ façade](https://www.mplus.org.hk/en/mplus-facade/) inspired the moving light panels in West Kowloon. |
| Wan Chai and Kowloon | Two balcony meshes overlapped at corners. Keep one and hang fabric above the signs. The [Blue House cluster](https://www.heritage.gov.hk/filemanager/heritage/en/content_101/ResourceKit_BlueHouseCluster.pdf#page=49) informed the blue verandas in Wan Chai. Warmer and greener window bays separate adjacent apartment blocks in Kowloon. |
| Hill roads | Long walls hid the tree bases. [Stonewall trees](https://www.greening.gov.hk/filemanager/greening/en/content_91/UF_Pamphlet_3-Tree-Care_EN.pdf#page=13) inspired the roots that spread across the masonry on the island and Lantau. |
| North Point | The coast had few moving landmarks between ferry crossings. A red-sailed junk inspired by [Dukling](https://dukling.com.hk/en/order/) now passes the Island Eastern Corridor. Its route is fictional. Keep the open views from the runway and bridges. |

## How to read the earlier survey

This survey records the 368 links in the city before the Kowloon expansion. See [City design](city.md) for the current network. The numbers below are comparison views. A minus sign means travel from junction B to A. Left and right in the street notes refer to travel from A to B. A shop on a substitute street represents a local trade. Its position and trading name are fictional.

Sources checked on 24 December 2026 include neighbourhood walks, street photographs, shop directories and the [public market goods list](https://www.fehd.gov.hk/english/pleasant_environment/tidy_market/market_goods.pdf#page=49). Use the photographs to compare the width of a bay, its stock, the floors above it and its relation to the road. They are separate from the game artwork. A directory can confirm a trade at one address. It cannot establish the opening hours of a whole street.

The scene represents the [fireworks at 8 pm on 18 February 2026](https://www.info.gov.hk/gia/general/202602/11/P2026021100371p.htm). The [New Year fairs closed at 7 am on 17 February](https://www.info.gov.hk/gia/general/202602/17/P2026021700553p.htm). Keep food counters and some department stores bright. Close some wholesalers and workshops. Keep lanterns near markets and red paper at apartment doors. These are art decisions. Individual holiday hours vary.

## Findings across the map

The street inventory grouped each link by district, name, junctions and side. It included 26 openings and the approaches to 45 destinations. 29 street names crossed district boundaries. The largest errors came from applying one business mix to a district or one building type to a whole street. Signs also covered bays that a separate shader had closed.

Link 213 now represents To Kwa Wan Road. The comparison counts below include road signs and projecting panels generated with each road. A shop can have two signs. The counts exclude separate landmark meshes.

| Measure | Before | After |
| --- | ---: | ---: |
| Panels on all roads | 7,525 | 5,944 |
| Mong Kok | 1,269 | 945 |
| Sham Shui Po | 1,323 | 767 |
| Bank and plaza panels in Central | 174 | 30 |
| Bank and plaza panels in West Kowloon | 210 | 28 |
| Bank and plaza panels in Kai Tak | 22 | 0 |
| Road and lamp vertices across all links | 13,068,147 | 11,492,619 |

In Central the total panel count rose from 182 to 217. Smaller shops on Li Yuen West explain the increase. In the first close views, a continuous 76 cm wall hid the bottom of the displays. A 26 cm edge and tiled thresholds now connect the pavement to the shops. The water and hill barriers retain their height.

## Kowloon and the harbour

| Area | Links | Views | What changed or stayed |
| --- | ---: | --- | --- |
| To Kwa Wan | 6 | 219, 213, 220, −338 | Pak Tai Street looked like a second Temple Street. Food counters now share the block with fruit shops. [Ma Tau Kok Road workshops](https://www.kinkeecar.com/workshop/VMW003386/) inspired hoists, tyres and tool drawers between printers and shutters. Keep the canopy and the [Cattle Depot](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-cattle-depot-artist-village.html) brickwork visible. |
| Kowloon City | 5 | 214, −215, 216 | Bakery signs repeated under the flats. The left side of Prince Edward Road stands in for [South Wall Road and the food streets](https://kowlooncitywalk.hk/wp-content/uploads/2025/09/KC_Map-01_20250922_Digital_EN.pdf#page=2). Put [Thai groceries](https://www.timeout.com/hong-kong/shopping/ruamjai-thai-grocery) near [Chiu Chow and Thai kitchens](https://www.discoverhongkong.com/eng/neighbourhoods/kowloon-city/your-guide-to-kowloon-city.html). Laundry and tea shops break up the opposite side. |
| Kai Tak | 14 | −217, 225, 230 | The stadium approach was lined with banks. Café, sports and dessert displays now sit behind the silver frames. [Dining Cove](https://www.kaitaksportspark.com.hk/venues-spaces/dining-cove) overlooks the water. Keep the stadium sight line, low terminal roof and blue runway lights clear. |
| Hung Hom | 17 | 50, −85, 91 | The inland blocks repeated florist signs. [Whampoa’s arcades and station access](https://www.thewhampoa.com/contact.html) and a [restaurant with evening service](https://www.winglaiyuenhk.com/) suggest food, laundry and everyday services between estate entrances. Keep the Salisbury Road waterfront open. |
| Tsim Sha Tsui | 20 | 45, −71, 72 | Glass malls crowded out small entrances. [A ground-floor exchange at Chungking Mansions](https://ksme.hk/home_eng/) informed the rate boards. Curry counters and guest houses sit under narrower Nathan Road lots. Keep the larger hotel forecourts and the low view across the Cultural Centre. |
| Victoria Harbour | 3 | 94, −95, −169 | The bridge already frames the Cultural Centre and [ferry crossing](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-star-ferry-pier.html). Keep the pier lights, jade Cross-Harbour panels, blue Western panels and lit service doors. Neither crossing needs commercial signs in the fireworks view. |
| Jordan | 8 | 69, 73, −111 | [Temple Street](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-temple-street-night-market.html) lost its edge when nearby blocks had the same lanterns. Close-spaced lanterns and bright seafood counters now stop at the market. Tailors, watch dealers and guest houses lead back to Nathan Road. |
| Yau Ma Tei | 11 | 57, −58, 60, 70 | The [fruit market](https://www.gohk.gov.hk/en/spots/spot_detail.php?spot=Yau+Ma+Tei+Wholesale+Fruit+Market) sits by the theatre, [south of Waterloo Road](https://www.lcsd.gov.hk/ls/tender/en/list/forms/LCSD-YMTT-SS-2018-1.pdf#page=92). Keep crates and handcarts on the right of 57–58 to suggest [night deliveries](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-yau-ma-tei-fruit-market.html). End the cluster before the eastern blocks. The theatre helps locate the market. |
| Mong Kok | 19 | 203, −212, 188, −342 | The game omits Fa Yuen Street. Carry the [sports shops](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-sneakers-street.html) onto the right of Argyle Street. Keep phones and cosmetics on Sai Yeung Choi, a smaller [cookware](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-shanghai-street-kitchenware.html) cluster at the Mong Kok end of Shanghai Street and services on Tong Mi Road. |
| Sham Shui Po | 15 | 197, −192, 209 | Uniform stalls hid the difference between [Apliu Street](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-apliu-street.html) and [fabric suppliers](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-sham-shui-po-fabric-market.html). Speakers and screens now contrast with fabric rolls and [sewing supplies](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-ki-lung-street.html) on the right of Lai Chi Kok Road, a substitute for Ki Lung Street. Keep [Pei Ho Street](https://www.discoverhongkong.com/content/dam/dhk/market-site/seasia/e-guidebook/pdf/Sham%20Shui%20Po%20-%20Self-guided%20Walks.pdf#page=17) for food. |
| West Kowloon | 30 | 127, 130, −170, 172 | The same bank plates appeared at the station and the park. Station windows now display fashion and café stock. The [Art Park lawns and waterfront cafés](https://newsletter.westk.hk/newsletter/whatson/20190726_1/edm_en.html) informed the quieter edges. Preserve the sails on Museum Drive and clear highway gantries. |

## Hong Kong Island

| Area | Links | Views | What changed or stayed |
| --- | ---: | --- | --- |
| Central | 31 | 0, −5, 96, 138 | The same glass podiums ran from the banks to [Li Yuen West](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-li-yuen-street-east-and-west.html). Narrow fabric, fashion and tailoring stalls now stop at the Central boundary. Keep the stone lobbies, covered walks and sight lines to the wheel and piers. |
| Sheung Wan | 13 | 144, −145, −166 | Red awnings alone did little to distinguish the tram road. A [ground-floor wholesaler at 72 Des Voeux Road West](https://www.discoverhongkong.com/eng/travel-guide/qts/shops-results/shops-details.id3756.yau-lee-seafood.html) informed the dry goods, drawers and partly closed rows. Keep the temple approach clear. |
| Sai Ying Pun | 13 | 140, −159, 161 | The slopes resembled the wholesale district. Hill Road stands in for small [High Street cafés](https://cafe.qualitylife.coffee/cafe/indigo-coffee). Pendant lamps and menu boards contrast with produce and local services on Eastern Street. Steps reach recessed lobbies on the slopes. Leave the water side open. |
| Wan Chai | 14 | 7, 12, −101 | Tram wires and shop signs competed with the balconies. Use [Lockhart Road electrical shops](https://www.se.com/hk/en/residential/campaign/local/buy-wiser-zh/) and [Tai Yuen Street toys](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-tai-yuen-street.html) as occasional trades among the restaurants. Some electrical shops close at 6 pm. Keep the blue verandas visible above the shutters. |
| Causeway Bay | 14 | 43, 125, −9 | The [department store on Hennessy Road](https://www.sogo.com.hk/en/support/contact-us) and smaller Percival Street shops called for different displays. Fashion rails, cosmetics shelves and dessert signs now sit beneath the video screens. Keep sails, palms and a clear park edge after the fair. |
| Happy Valley | 8 | 266, −274 | Too many street lanterns suggested a race meeting. The [holiday meeting was at Sha Tin](https://www.hkjc.com/english/pressrelease/mcs01_showhtml.asp?SelType=NEWS&filename=20260215_105759_E_NEWS.htm). Keep track pennants and gates. Use small [Sing Woo Road cafés](https://www.openrice.com/en/hongkong/r-hft-life-happy-valley-western-soup-r708965) as a reference for the bakeries and coffee counters on Leighton Road. |
| Tai Hang | 4 | 276, −279 | The wooded road lacked a built-up end. A short strip of [garage bays](https://zolimacitymag.com/forgotten-hong-kong-icon-tai-hang-last-garages/) and [street food](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-bing-kee.html) sits at the foot of the last bend. Preserve the trees and retaining walls above it. |
| North Point | 8 | 233, −241, 245, 246 | Generic marine signs spread inland. Keep cooked food near Java Road. Use North Point Road for the produce and fish displays of [Chun Yeung Street](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-chun-yeung-street-wet-market.html). Leave the tram turns, State Theatre and open corridor clear. |
| Quarry Bay | 10 | 243, 248, −251 | Under the bridge, the office glass lacked detail. [Taikoo Place cafés](https://www.taikooplace.com/en/our-community/eat-drink) inspired lit counters behind the columns. Keep the deep King’s Road court and laundry under the washing on Model Lane. |
| The Peak | 23 | 15, −117, 124 | Long retaining walls looked alike. Timber pointers mark Findlay Road. Keep the climb dark and let the existing [Peak Tower](https://www.thepeak.com.hk/en/the-peak-experience/the-peak-tower-overview) identify the visitor area. Preserve the Lugard Drive skyline gaps. |
| Mount Parker | 1 | 280, −280 | This short ascent resembled Tai Hang. Timber signs and a drainage edge join the green stone and upper rail. The [country park](https://www.afcd.gov.hk/tc_chi/country/cou_vis/cou_vis_cou/cou_vis_cou_tt/cou_vis_cou_tt.html) justifies stopping the shops at the junction. |
| Mount Davis | 15 | 281, 287, −291, 295 | The high bends lacked a landmark between glimpses of the coast. A low observation slit in the uphill wall recalls the [former batteries](https://www.discoverhongkong.com/tc/tours/mt-davis-military-history-tour.html). Keep Sassoon Road and the view towards the cranes free of stalls. |

## Western crossings and Lantau

| Area | Links | Views | What changed or stayed |
| --- | ---: | --- | --- |
| Tsing Yi | 3 | 296, −298 | The cranes stood alone in the dark. Cool floodlights give depth to the container stacks below Route 8, inspired by [Kwai Tsing port operations](https://www.hkmpb.gov.hk/publications/03.pdf#page=2). Keep the viaduct clear. |
| Ma Wan | 2 | 299, −300 | High flats dominated the crossing. Lower pastel roofs and a warm line of windows recall [Ma Wan’s old village](https://www.discoverhongkong.com/tc/place-to-go/travel.guide-ma-wan-1868.html) below the span. Look sideways between the towers. The village is scenery. |
| North Lantau | 1 | 301, −301 | The teal stays of [Kap Shui Mun Bridge](https://www.hyd.gov.hk/en/information_corner/hyd_factsheets/doc/e_Kap_Shui_Mun_Bridge.pdf#page=1) already distinguish it from Tsing Ma. Keep the open transition to wooded slopes and airport lights. Thin cables break up at low resolution. |
| Tung Chung | 4 | 302, −304, 352 | The lower station stood apart from the estate towers. The [outlets on Tat Tung Road](https://www.citygateoutlets.com.hk/en/about/) inspired a covered pickup area with benches beside the station. Preserve the direction boards at the road and trail fork. |
| Pak Kung Au | 11 | 305, 310, −314 | Similar rock cuts made the summit easy to miss. A shelter and timber marker identify [the hiking access](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-sunset-peak.html). Preserve the wide pools of light and open ridge above the descent. |
| Cheung Sha | 5 | 316, −319, 320 | Three identical seafood and cycle pairs became a cycle stop and café, a [board hire shop](https://www.discoverhongkong.com/eng/place-to-go/travel.guide-cheung-sha-beach.html) beside a seafood kitchen and two smaller places to eat. Leave gaps between the palms to see the sea. |
| Shek Pik | 8 | 321, −323, −325 | Keep the low parapet, aqua lamps and access bridges in view. The [reservoir works](https://www.wsd.gov.hk/en/customer-services/other-customer-services/fishing-in-reservoirs/brief-introduction-of-reservoirs/shek-pik-reservoir/index.html) already separate the dam from the beach. Keep Keung Shan Road quiet beyond the bus shelter. |
| Nei Lak Shan | 15 | 353, 361, 365 | The [walking trail](https://www.np360.com.hk/en/things-to-do/nearby-attractions/ngong-ping-trail) is the reference for steps, grass and cable towers. The driveable gravel route is fictional. Keep its reflectors, clear shoulders and first view of the bay. |
| Ngong Ping | 17 | 331, 332, 333, 345, 350 | Mirrored rows now have ten different signs. [Village dining](https://www.np360.com.hk/en/things-to-do/np-village), tea and [souvenirs](https://www.discoverhongkong.com/eng/travel-guide/qts/shops-results/shops-details.id18105.ngong-ping-360-limited.html) inform the mix. Crafts, books and photography have shutters down. The end wall has windows and the southwest row sits farther from the bend. The gate, monastery and Buddha circuit stay clear. Night cable service is fictional. |

## Survey results

These results cover the original 368 links. Use the [game checks](visual-checks.md) to test the current network.

### Visual comparison

The comparison uses a fixed chase view 28% along each link in each direction, 2.7 m left of centre, at 14 m/s. The HUD is hidden. The clock reads 15 seconds and the show time is 27 seconds. Traffic starts from the same positions. A vehicle can overlap a camera placed this way, as on Museum Drive and Shing Fung Road.

Close views at 4–5 m/s exposed the low wall, repeated names and gaps that showed water behind Lai Chi Kok Road and Prince Edward Road. The survey build used rear windows there. The streets now continue inland. With signs hidden, the visible cues were a wheel and lift on 338, food counters on 220, fabric rolls on 193 and speakers on 197. A first pass used one screen layout and looked too uniform. Compare the speaker cones, upright phones and low shelves in the final row.

The 192 × 120 views show the overall silhouette and glare. Larger views up to 1280 × 800 show the projecting panels and their reverse faces. The Chinese names are easier to read than the small English lines at speed. Shops still share display models and fictional names. Some residential streets need a junction or landmark to identify them.

All 736 before and after pairs decoded at the expected resolution. A comparison of brightness and changed pixels flagged four final views with more than 2% near-white pixels. In all four, the camera was close to a traffic vehicle. The review also checked street rows, district boundaries and quiet controls in both directions. It did not include a blind identification test with other players.

### Rendering cost

Across all views, median submitted vertices fell from 671,876 to 637,197. The 95th percentile fell from 974,751 to 898,746. The median number of draw calls was 51.5 in both passes. Live buffer peaks depend on the order in which the camera visits roads.

WebKit used the game shaders through a software OpenGL bridge on the same Mac. Each visit below used six draws at 192 × 120. Times are medians after discarding the first draw. Startup took 2.05 s before and 2.08 s in the final run. Buffer sizes count live vertex buffers only. They exclude JavaScript, textures and framebuffers.

| View | Draw calls | Submitted vertices | Live buffer MiB | Software draw time |
| --- | ---: | ---: | ---: | ---: |
| Apliu Street 197, before | 64 | 831,915 | 52.35 | 2,228 ms |
| Apliu Street 197, final | 64 | 716,187 | 48.91 | 1,979 ms |
| Tung Chung Road 308, before | 47 | 439,797 | 39.87 | 1,275 ms |
| Tung Chung Road 308, final | 47 | 443,661 | 39.98 | 1,285 ms |

The open road submits 0.9% more geometry with the new island details. During parallel capture the median draw took 2.10 s before and 2.78 s after, with more workers in the second pass. The table uses separate runs with the other workers stopped. These figures do not predict frame rates or loading pauses on a browser GPU.
