# Digital cadastre in Cameroon

A classroom presentation on a proposed public land-title verification service for Soa. It uses Vite and GSAP.

## Run locally

```sh
npm ci
npm run dev
```

Use the arrow keys or the slide controls. The top bar opens the slide index, speaker notes and research sources. Each slide has a linkable URL. The case walkthrough and scenario charts have their own controls.

`npm run build` writes the deployable site to `dist/`. GitHub Actions builds pull requests and publishes the `main` branch to GitHub Pages.

The opening story and the demonstration records are fictional. Published surveys supply context. Service targets are planning estimates from the ECE final assessment, not measured outcomes.

## 3D map

Slide 2 uses Three.js and GSAP for a guided camera move from Cameroon to Yaoundé. The parcel model is fictional. Use the three stops to jump to a view or pause and replay the tour. The map uses a 2D renderer if WebGL2 is unavailable. Reduced-motion mode advances on demand.

National outlines and the city point come from [Natural Earth](https://www.naturalearthdata.com/). The bundled Yaoundé street extract is from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/), via the [OpenMapTiles](https://openmaptiles.org/) schema and the OpenFreeMap planet tileset dated 22 November 2026. Street geometry is simplified for the deck. The build makes no map service requests at runtime.
