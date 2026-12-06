import { icon } from '../graphics.js'

export function mapPanel() {
  return `<figure class="geo-card" data-reveal data-map>
    <div class="geo-head"><span>${icon('scan-line')} <span class="geo-caption">Cameroon</span></span><span class="geo-north" aria-hidden="true">↑ N</span></div>
    <div class="geo-viewport" role="group" aria-label="Animated map from Cameroon to Yaoundé and a fictional subdivision">
      <div class="geo-surface" aria-hidden="true"></div>
      <p class="geo-loading">Loading the map…</p>
      <span class="city-marker" aria-hidden="true" hidden><i></i><b>Yaoundé</b></span>
      ${Array.from({ length: 6 }, (_, index) => `<div class="parcel-question" aria-hidden="true" hidden><span>?</span><small>P-0${index + 1}</small></div>`).join('')}
      <h2 class="ownership-heading" aria-hidden="true">Who owns what?</h2>
    </div>
    <div class="geo-controls" role="group" aria-label="Map zoom stops">
      ${['Cameroon', 'Yaoundé', 'Parcels'].map((name, index) => `<button type="button" class="geo-step" data-map-step="${index}" aria-pressed="${index === 0}" disabled>${name}</button>`).join('')}
      <button class="geo-play" type="button" aria-label="Replay map tour" title="Replay map tour" disabled>
        ${icon('rotate-ccw', 'geo-replay')}${icon('pause', 'geo-pause')}${icon('play', 'geo-resume')}
      </button>
    </div>
    <figcaption class="geo-attribution">
      <span>Fictional parcel boundaries</span>
      <span><a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> · <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a></span>
    </figcaption>
    <span class="geo-announcement sr-only" aria-live="polite"></span>
  </figure>`
}
