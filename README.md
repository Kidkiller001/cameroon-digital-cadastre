# Digital cadastre in Cameroon

A classroom presentation on a proposed public land-title verification service for Soa. It uses Vite, GSAP and Three.js.

## Run locally

```sh
npm ci
npm run dev
```

Use the arrow keys or the slide controls to present. The map advances with the same controls. Speaker notes contain references and additional detail for each slide.

`npm run build` writes the deployable site to `dist/`. GitHub Actions verifies the build. The production presentation is deployed with Vercel.

The opening story, case examples and parcel divisions are fictional. Published surveys supply context. Service targets are planning estimates from the ECE final assessment.

## Map data

Country outlines and city positions come from [Natural Earth](https://www.naturalearthdata.com/). The ten region polygons come from [geoBoundaries v6, Cameroon ADM1](https://www.geoboundaries.org/api/current/gbOpen/CMR/ADM1/), credited to geoBoundaries and Wikimedia under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Region boundaries are simplified for presentation.

Bundled roads come from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/), via the [OpenMapTiles](https://openmaptiles.org/) schema and the OpenFreeMap planet tileset dated 22 November 2026. Street geometry is simplified. The sample parcel polygons are drawn within a block defined by streets. The map uses no runtime map-service requests and has a Canvas 2D fallback.

## Regenerate downloads

The export menu serves the PDF and PowerPoint files in `public/exports/`. After editing the deck, run `npx playwright install chromium` once and then `npm run export` to refresh both downloads. PowerPoint uses full-slide images with speaker notes. The PDF preserves selectable text and freezes the map at each slide's camera position.
