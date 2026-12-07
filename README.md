# Digital cadastre in Cameroon

A classroom presentation on a proposed public land-title verification service for Soa. Citizen contributions, official review and specialist integration connect each response with reusable land-record evidence. It uses Vite, GSAP and Three.js.

## Run locally

```sh
npm ci
npm run dev
```

Use the arrow keys or the slide controls to present. The map advances with the same controls. Speaker notes contain references and additional detail for each slide.

`npm run build` writes the deployable site to `dist/`. GitHub Actions verifies the build. The production presentation is deployed with Vercel.

The 26-slide sequence opens with Earth, Africa and Cameroon, then introduces an imagined family and competing claims. Kenya and Rwanda provide dated, sourced lessons before the Cameroon evidence and proposed Soa workflow. The deck also covers accepted data updates, specialist fieldwork, inclusion, institutional responsibility and expansion conditions. A final Q&A follows the thank-you slide.

The opening story, case examples and parcel divisions are fictional. Published surveys supply context. The supplied *Cameroon cadastre pilot plan* (6 December 2026) informs the proposal and planning targets. No operational baseline or pilot results have been measured. Country comparisons describe published findings, not fieldwork by the project team or predicted effects in Soa.

## Map data

Country outlines and city positions come from [Natural Earth](https://www.naturalearthdata.com/). The ten region polygons come from [geoBoundaries v6, Cameroon ADM1](https://www.geoboundaries.org/api/current/gbOpen/CMR/ADM1/), credited to geoBoundaries and Wikimedia under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Region boundaries are simplified for presentation.

The opening flight uses [Natural Earth 1:110m country polygons](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_admin_0_countries.geojson), bundled with only map-related fields in `src/map/world-countries.json`. One Three.js canvas morphs Earth into a country-divided Africa map and follows Cameroon, Yaoundé and the illustrative parcels. More detailed local outlines fade in during the approach. No runtime map-service requests are needed.

Slide sections reveal in sequence. The recommendation and thank-you slides share one full-background neighborhood map. Advancing to the thank-you slide smoothly resolves four fictional overlapping claims and types the owner names into the same parcels. Going back reverses the sequence, including during an unfinished transition. These animations respect reduced-motion preferences, which show each slide's settled view immediately. The PDF and PowerPoint downloads capture those settled views.

The closing sequence lasts about 1.6 seconds. Static neighborhood details stay on their own SVG layer. A temporary Canvas draws the moving parcels, then hands back to SVG at either endpoint, preserving selectable text in exports. Cached viewport dimensions avoid layout reads during animation.

The Q&A continues from those parcels into an 11-second illustrative expansion through Soa, Yaoundé and Cameroon. The geographic layer loads only for that slide and uses cached paths with a maximum of 30 Canvas frames per second. It holds a static SVG country map when complete. Going back returns to the same parcels in about a second. Reduced motion shows the final country view immediately. Coverage circles illustrate the proposal rather than municipal boundaries or achieved deployment. The approximate Soa anchor comes from the [PNDP Soa Citizen Report Card, June 2022, p. 15](https://www.pndp.org/documents/RAPPORT_SOA.pdf#page=15).

Bundled roads come from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/), via the [OpenMapTiles](https://openmaptiles.org/) schema and the OpenFreeMap planet tileset dated 22 November 2026. Street geometry is simplified. The sample parcel polygons are drawn within a block defined by streets. The map uses no runtime map-service requests and has a Canvas 2D fallback.

## Regenerate downloads

The export menu serves the PDF and PowerPoint files in `public/exports/`. After editing the deck, run `npx playwright install chromium` once and then `npm run export` to refresh both downloads. PowerPoint uses full-slide images with speaker notes. The PDF preserves selectable text and freezes the map at each slide's camera position.

## Check the closing animation

After installing Chromium, run `npm run test:closing`. It checks shared-diagram continuity, completion time, SVG mutation and layout-read budgets, reversal, resizing, reduced motion and the SVG fallback when Canvas is unavailable. GitHub Actions runs it alongside the production build.

Run `npm run test:coverage` to check the Q&A's three geographic stages, continuity with the parcel scene, interrupted transitions, responsive country framing, reduced motion and the SVG fallback.
