export function mapPanel() {
  return `<figure class="geo-scene" data-map>
    <div class="geo-viewport" aria-hidden="true">
      <div class="geo-surface"></div>
      <p class="geo-loading">Loading map…</p>
      <div class="geo-labels"></div>
    </div>
    <div class="geo-copy"></div>
    <figcaption class="geo-attribution">
      <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a> ·
      <a href="https://www.geoboundaries.org/" target="_blank" rel="noopener">geoBoundaries</a> ·
      <a href="https://openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> ·
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>
    </figcaption>
  </figure>`
}
