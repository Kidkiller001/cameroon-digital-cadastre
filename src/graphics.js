export const icon = (name, className = '') => `<i data-lucide="${name}" class="${className}" aria-hidden="true"></i>`

export const parcelMark = `<svg viewBox="0 0 34 34" fill="none" aria-hidden="true"><path d="m5 7 15-3 9 7-2 15-15 4-7-8V7Z M20 4l-3 24M5 17l23-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`

export function parcelDrawing() {
  return `<svg class="parcel-drawing" viewBox="0 0 590 365" role="img" aria-label="Two illustrative plans overlap on the same plot">
    <defs>
      <pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#a9caba" stroke-opacity=".16"/></pattern>
      <pattern id="hatch" width="8" height="8" patternTransform="rotate(35)" patternUnits="userSpaceOnUse"><path d="M0 0V8" stroke="#f8a57e" stroke-width="3"/></pattern>
      <clipPath id="plan-b"><path d="M241 126 470 89 524 240 319 297Z"/></clipPath>
    </defs>
    <rect width="590" height="365" fill="url(#grid)"/>
    <g fill="none" stroke="#7ea091" stroke-opacity=".45" stroke-width="1.3">
      <path d="M12 88 122 95 164 112 326 78 504 42 585 64M51 322l78-30 115 24 113 12 147-21 77 17M91 96l-28 92 42 108M504 42l28 75 53 24M523 271l62-24"/>
      <path d="m114 126 263-57 43 171-247 57Z" fill="#a5ce8b" fill-opacity=".29" stroke="#c8eaa2" stroke-width="2.1"/>
      <path d="M241 126 470 89 524 240 319 297Z" fill="#eda17f" fill-opacity=".23" stroke="#f5ac89" stroke-width="2.1" stroke-dasharray="6 4"/>
      <path d="m114 126 263-57 43 171-247 57Z" fill="url(#hatch)" stroke="none" clip-path="url(#plan-b)"/>
    </g>
    <g fill="#c8eaa2"><circle cx="114" cy="126" r="4"/><circle cx="377" cy="69" r="4"/><circle cx="420" cy="240" r="4"/><circle cx="173" cy="297" r="4"/></g>
    <g fill="#f5ac89"><circle cx="241" cy="126" r="4"/><circle cx="470" cy="89" r="4"/><circle cx="524" cy="240" r="4"/><circle cx="319" cy="297" r="4"/></g>
    <g fill="#e1eadc" font-family="IBM Plex Mono,monospace" font-size="15" font-weight="500">
      <text x="143" y="185">PLAN A</text><text x="427" y="195">PLAN B</text>
      <text x="321" y="197" text-anchor="middle" fill="#fff3e1" font-size="34" font-weight="bold">?</text>
    </g>
    <path d="M48 51v28m-14-14h28m476 234v24m-12-12h24" stroke="#bfd3be" stroke-opacity=".6"/>
  </svg>`
}

export function evidenceMap() {
  return `<div class="evidence-map" data-reveal>
    <div class="evidence-node"><span class="node-icon">${icon('clipboard-list')}</span><div><strong>Case reference</strong><small>Who asked and what needs checking</small></div></div>
    <span class="evidence-connector">${icon('arrow-down')}</span>
    <div class="evidence-node"><span class="node-icon">${icon('layers')}</span><div><strong>Evidence and parcel links</strong><small>Source, location, related titles and gaps</small></div></div>
    <span class="evidence-connector">${icon('arrow-down')}</span>
    <div class="evidence-node"><span class="node-icon">${icon('book-open-check')}</span><div><strong>Findings and action history</strong><small>Who reviewed each issue and why</small></div></div>
    <span class="evidence-connector">${icon('arrow-down')}</span>
    <div class="evidence-node final-node"><span class="node-icon">${icon('file-check-2')}</span><div><strong>Authorized response</strong><small>Evidence basis, limits and next action</small></div></div>
  </div>`
}
