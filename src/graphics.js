export const icon = (name, className = '') => `<i data-lucide="${name}" class="${className}" aria-hidden="true"></i>`

export const parcelMark = `<svg viewBox="0 0 34 34" fill="none" aria-hidden="true"><path d="m5 7 15-3 9 7-2 15-15 4-7-8V7Z M20 4l-3 24M5 17l23-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`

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
