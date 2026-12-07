const lots = [
  { id: 'A', owner: 'Nadia', start: [[700,145],[1110,120],[1145,485],[710,495]], end: [[740,180],[1060,150],[1065,430],[720,440]], from: [925,315], to: [890,305], fill: '#93b971', stroke: '#d0e7ab' },
  { id: 'B', owner: 'Samuel', start: [[1000,190],[1430,155],[1490,505],[1020,535]], end: [[1060,150],[1420,200],[1460,470],[1065,430]], from: [1240,345], to: [1260,325], fill: '#81bca0', stroke: '#bde7ce' },
  { id: 'C', owner: 'Amina', start: [[725,385],[1125,370],[1160,780],[710,785]], end: [[720,440],[1065,430],[1080,745],[760,730]], from: [930,590], to: [895,600], fill: '#a8bd75', stroke: '#dbe6b2' },
  { id: 'D', owner: 'Joseph', start: [[1005,455],[1465,425],[1485,815],[1030,805]], end: [[1065,430],[1460,470],[1410,770],[1080,745]], from: [1245,635], to: [1260,615], fill: '#76a38e', stroke: '#acd8c0' },
]
const points = (ring) => ring.map((point) => point.join(',')).join(' ')
const morph = (lot) => `data-start="${points(lot.start)}" data-end="${points(lot.end)}" points="${points(lot.start)}"`
const overlaps = [[0,1],[0,2],[1,3],[2,3]]

export function closingPanel() {
  return `<section class="closing-layout" data-closing data-resolution>
    <figure class="closing-map">
      <svg class="closing-context" viewBox="0 0 1600 1000" aria-hidden="true">
        <defs>
          <pattern id="closing-grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="#a9caba" stroke-opacity=".14" stroke-width="1"/></pattern>
        </defs>
        <g class="closing-viewport">
          <g transform="rotate(-4 1080 480)">
            <rect x="-1600" y="-1200" width="4800" height="3400" fill="url(#closing-grid)"/>
            <g fill="#89ac83" fill-opacity=".035" stroke="#a4bea4" stroke-opacity=".23" stroke-width="2">
              <path d="M180-240 675-210 710 80 255 110ZM720-210 1085-250 1075 55 755 90ZM1120-250 1535-170 1480 105 1120 55ZM1590-170 1980-110 1910 220 1535 110Z"/>
              <path d="M235 175 630 150 650 465 190 500ZM185 550 650 530 680 820 225 870ZM215 925 705 875 730 1240 170 1280Z"/>
              <path d="M1530 195 1940 270 1980 565 1560 530ZM1560 590 1990 625 1920 990 1510 890ZM800 850 1100 870 1140 1230 760 1240ZM1160 885 1460 920 1490 1270 1180 1230Z"/>
            </g>
            <g fill="none" stroke="#a4bea4" stroke-opacity=".3" stroke-width="3">
              <path d="M-1600 135 180 140 690 105 1095 85 1510 140 2050 220 3200 250M-1600 920 200 900 710 840 1125 835 1500 890 1990 1040 3200 1110"/>
              <path d="M665-1200 685 110 680 485 710 840 690 1200 720 2200M1550-1200 1510 140 1530 550 1500 890 1560 1300 1590 2200"/>
            </g>
          </g>
        </g>
      </svg>
      <svg class="resolution-drawing" viewBox="0 0 1600 1000" role="img" aria-label="Illustrative neighborhood with four fictional land claims">
        <defs>
          <pattern id="closing-hatch" width="14" height="14" patternTransform="rotate(35)" patternUnits="userSpaceOnUse"><path d="M0 0V14" stroke="#efb287" stroke-width="4"/></pattern>
          ${overlaps.map(([, b], index) => `<clipPath id="closing-overlap-${index}"><polygon points="${points(lots[b].start)}"/></clipPath>`).join('')}
          ${lots.map((lot) => `<marker id="closing-corner-${lot.id}" viewBox="-6 -6 12 12" refX="0" refY="0" markerWidth="12" markerHeight="12" markerUnits="userSpaceOnUse"><circle r="5" fill="${lot.stroke}" stroke="none"/></marker>`).join('')}
        </defs>
        <g class="closing-viewport">
          <g class="closing-cartography">
            ${lots.map((lot, index) => `<polygon class="resolution-plot" data-plot="${lot.id}" ${morph(lot)} data-fill="${lot.fill}" data-stroke="${lot.stroke}" data-initial-fill="${index % 2 ? '#d99b76' : lot.fill}" data-initial-stroke="${index % 2 ? '#efb38c' : lot.stroke}" fill="${index % 2 ? '#d99b76' : lot.fill}" fill-opacity=".24" stroke="${index % 2 ? '#efb38c' : lot.stroke}" stroke-width="3" stroke-dasharray="${index % 2 ? '10 7' : '0'}" marker-start="url(#closing-corner-${lot.id})" marker-mid="url(#closing-corner-${lot.id})" marker-end="url(#closing-corner-${lot.id})"/>`).join('')}
            ${overlaps.map(([a], index) => `<polygon class="resolution-overlap" points="${points(lots[a].start)}" fill="url(#closing-hatch)" clip-path="url(#closing-overlap-${index})" opacity=".55"/>`).join('')}
            <g fill="none" stroke="#e9f3bc" stroke-width="4" stroke-linecap="round">
              <path class="resolution-boundary" d="M1060 150 1065 430 1080 745" opacity="0"/>
              <path class="resolution-boundary" d="M720 440 1065 430 1460 470" opacity="0"/>
            </g>
            ${lots.map((lot) => `<g class="resolution-identity" transform="translate(${lot.to.join(' ')})" text-anchor="middle">
              <text class="resolution-question" y="10" fill="#fff0db" font-family="Bricolage Grotesque Variable,sans-serif" font-size="58" font-weight="650">?</text>
              <text class="resolution-name" data-owner="${lot.owner}" y="0" fill="#f2f6df" font-family="Bricolage Grotesque Variable,sans-serif" font-size="40" font-weight="700"></text>
              <text class="resolution-label" y="31" fill="#c6d9bb" font-family="IBM Plex Mono,monospace" font-size="13" opacity="0">PARCEL ${lot.id}</text>
            </g>`).join('')}
          </g>
        </g>
      </svg>
      <canvas class="closing-motion" aria-hidden="true" hidden></canvas>
      <svg class="coverage-drawing" viewBox="0 0 1600 1000" role="img" aria-label="Proposed expansion from Soa through Yaoundé to Cameroon" hidden></svg>
    </figure>
    <div class="closing-shade" aria-hidden="true"></div>
    <div class="closing-copy"></div>
    <p class="closing-caption">Illustrative parcels and fictional owners</p>
  </section>`
}
