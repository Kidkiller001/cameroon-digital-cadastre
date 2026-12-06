import storyImage from './assets/opening-story.webp'
import { cases, milestones, sources, steps, targets } from './content.js'
import { evidenceMap, icon, parcelDrawing } from './graphics.js'

const number = new Intl.NumberFormat('en')
const sourceLinks = (...keys) => `<div class="slide-sources">${keys.map((key) => {
  const { title, url } = sources[key]
  return `<a href="${url}" target="_blank" rel="noopener">${title}${icon('arrow-up-right')}</a>`
}).join('')}</div>`

const heading = (eyebrow, title, lead = '') => `<div class="slide-heading" data-reveal>
  <div class="eyebrow"><span></span>${eyebrow}</div>
  <h1 id="slide-title" tabindex="-1">${title}</h1>
  ${lead ? `<p class="lead">${lead}</p>` : ''}
</div>`

function facts(items) {
  return `<div class="fact-list" data-reveal>${items.map(([symbol, title, detail]) =>
    `<div class="fact"><div class="fact-icon">${icon(symbol)}</div><div><h2>${title}</h2><p>${detail}</p></div></div>`
  ).join('')}</div>`
}

function segmentButtons(group, labels, selected) {
  return `<div class="segments" role="group" aria-label="${group === 'case' ? 'Fictional case' : 'Target scenario'}">${labels.map((label, index) =>
    `<button type="button" data-choice="${group}" data-value="${index}" aria-pressed="${index === selected}">${label}</button>`
  ).join('')}</div>`
}

export function casePanel(index) {
  const item = cases[index]
  return `<div class="case-sheet">
    <div class="case-banner"><span>${icon('folder-open')}${item.ref}</span><span>Fictional request</span></div>
    <div class="case-body">
      <div class="case-evidence"><h2>Evidence reviewed</h2>
      ${item.evidence.map(([label, status]) => `<div class="file-line">${icon('file-text')}<span>${label}</span><strong class="status ${['Missing', 'Conflicts'].includes(status) ? 'flag' : ''}">${status}</strong></div>`).join('')}</div>
      <div class="case-outcome ${item.tone}">
        <div class="outcome-icon">${icon(item.icon)}</div><h2>${item.result}</h2><p>${item.detail}</p>
        <div class="next-action"><span>Next action</span><strong>${item.next}</strong></div>
      </div>
    </div>
  </div>`
}

export function targetPanel(index) {
  return targets.map(({ label, before, after, max, unit }) => `<div class="target-card">
    <h2>${label}</h2>
    <div class="target-pair"><strong>${number.format(before)}</strong>${icon('arrow-right')}<strong>${number.format(after[index])}</strong><small>${unit}</small></div>
    <div class="bar target-before" aria-hidden="true"><div class="bar-fill" style="--value:${before / max * 100}%"></div></div>
    <div class="bar target-after" aria-hidden="true"><div class="bar-fill" style="--value:${after[index] / max * 100}%"></div></div>
  </div>`).join('')
}

export const chapters = ['Problem', 'Evidence', 'Proposal', 'Outcomes']

export const slides = [
  {
    id: 'the-story', chapter: 0, name: 'She paid for the land',
    notes: 'Tell this as a fictional composite. Nadia believes she can start building. Then a stranger arrives with a different plan and points to the same corner. Both people have paperwork. At the office, one file is missing and the plans overlap. The question is how a citizen can find out what was actually checked and who can act next.',
    render: () => `<div class="hero-layout">
      <div class="hero-copy">
        ${heading('A fictional story near Yaoundé', 'She paid for<br>the land.<br><em>So did he.</em>')}
        <p class="lead" data-reveal>Nadia comes to mark out her future home. A stranger arrives with a different plan for the same plot.</p>
        <div class="hero-line" data-reveal>${icon('corner-down-right')} <span>At the registry, one file is missing.</span></div>
      </div>
      <figure class="story-image" data-reveal>
        <img src="${storyImage}" width="1536" height="1024" alt="Fictional illustration of a woman holding a document at a staked plot outside Yaoundé" fetchpriority="high">
        <figcaption><span class="live-dot"></span>Illustration of the opening scenario</figcaption>
        <span class="image-corner top" aria-hidden="true"></span><span class="image-corner bottom" aria-hidden="true"></span>
      </figure>
    </div>`,
  },
  {
    id: 'the-conflict', chapter: 0, name: 'Two claims. One plot.',
    notes: 'The diagram is schematic. An overlap is a reason for competent staff to examine the records. The ministry acknowledges overlaps and double allocations. The Supreme Court describes falsified records, ignored objections and contradictory decisions. These sources identify types of failure. They do not quantify how often each occurs in Soa.',
    render: () => `<div class="split-layout">
      <div class="split-copy">
        ${heading('Where verification breaks', 'Two claims.<br>One plot.')}
        ${facts([
          ['map', 'Boundaries overlap', 'A plan can point to the wrong plot.'],
          ['folder-x', 'Proof is hard to retrieve', 'A source file may be missing or held elsewhere.'],
          ['git-compare', 'Decisions disagree', 'A later decision might change only part of a title.'],
        ])}
        ${sourceLinks('ministry', 'court', 'soa')}
      </div>
      <figure class="dark-figure" data-reveal>
        <div class="figure-bar">${icon('scan-line')} <span>Parcel comparison</span><span>Illustrative</span></div>
        ${parcelDrawing()}
        <figcaption><span><b class="swatch plan-a"></b>Plan A</span><span><b class="swatch plan-b"></b>Plan B</span><span><b class="swatch overlap"></b>Needs review</span></figcaption>
      </figure>
    </div>`,
  },
  {
    id: 'national-evidence', chapter: 1, name: 'What households reported',
    notes: 'INS surveyed 8,738 households in 2021. These are weighted national estimates and the denominator is all households in the relevant population. Urban and rural rates differ by 9.9 percentage points. Other occupancy includes tenants and other situations. These are occupancy figures, so the survey cannot estimate the rate of disputed land records.',
    render: () => `<div class="stack-layout">
      ${heading('Cameroon · 2021 household survey', 'How common is a title?', 'The national survey asked households about the home they lived in.')}
      <div class="evidence-grid" data-reveal>
        <article class="chart-card national">
          <div class="chart-label">Share of all households</div>
          <div class="national-number">18.1<span>%</span></div>
          <p>Owned their home with a land title</p>
          <div class="stacked-bar" role="img" aria-label="18.1 percent owned with title, 47.7 percent owned without title, 34.2 percent other">
            <div class="bar-fill" style="--value:18.1%"></div><div class="bar-fill without" style="--value:47.7%"></div><div class="bar-fill other" style="--value:34.2%"></div>
          </div>
          <div class="national-legend"><span> <b>18.1%</b> With title</span><span><b>47.7%</b> Without title</span><span><b>34.2%</b> Other occupancy</span></div>
        </article>
        <article class="chart-card region">
          <div class="chart-label">Households owning with a title</div>
          <div class="region-row"><div><span>Urban</span><strong>22.3%</strong></div><div class="bar"><div class="bar-fill" style="--value:89.2%"></div></div></div>
          <div class="region-row"><div><span>Rural</span><strong>12.4%</strong></div><div class="bar"><div class="bar-fill" style="--value:49.6%"></div></div></div>
          <div class="chart-axis" aria-hidden="true"><span>0%</span><span>25%</span></div>
          <p class="fine-print"><strong>9.9 points</strong> between urban and rural households.</p>
        </article>
      </div>
      ${sourceLinks('ins')}
    </div>`,
  },
  {
    id: 'soa-evidence', chapter: 1, name: 'A closer look at Soa',
    notes: 'The 2025 phase III report counted 6,050 properties, 5,495 built and 555 unbuilt. This chart uses only the 3,473 built-property entries with a self-declared owner. It counts declarations, not validated titles or unique households. The earlier municipal and fiscal work documents practical barriers. It gives us a setting to learn from. Service participation and record access would still have to be arranged.',
    render: () => `<div class="split-layout">
      <div class="split-copy">
        ${heading('Soa · Published field survey', 'A closer look<br>at Soa.', 'Of 3,473 built-property records with a self-declared owner, 1,097 reported having a title.')}
        ${facts([
          ['map-pin', 'Why Soa?', 'Earlier municipal work documented archive and coordinate problems.'],
          ['focus', 'Proposed scope', 'One service journey for checking existing land titles.'],
        ])}
        ${sourceLinks('soa')}
      </div>
      <figure class="chart-card soa-card" data-reveal>
        <div class="chart-label">Declared title status · 3,473 records</div>
        <div class="soa-chart">
          <div class="donut" role="img" aria-label="31.6 percent title reported, 35.9 percent in progress, 24.9 percent no title reported, 7.6 percent did not disclose">
            <div><strong>31.6<span>%</span></strong><small>Reported a title</small></div>
          </div>
          <ul class="donut-legend">
            <li><b></b><span>Title reported</span><strong>1,097</strong></li>
            <li><b></b><span>In progress</span><strong>1,248</strong></li>
            <li><b></b><span>No title reported</span><strong>864</strong></li>
            <li><b></b><span>Did not disclose</span><strong>264</strong></li>
          </ul>
        </div>
        <figcaption class="fine-print">Title status was self-reported in the selected survey area.</figcaption>
      </figure>
    </div>`,
  },
  {
    id: 'workflow', chapter: 2, name: 'One request, one case file',
    notes: 'The citizen can start at an assisted desk or through a permitted digital channel. The case reference tracks service progress and links to the existing title and parcel references. Examiners record missing or conflicting evidence. The designated public authority approves a response, returns it for more work or refers the issue. Challenges link back to the same case.',
    render: () => `<div class="stack-layout">
      ${heading('Proposed verification workflow', 'One request, one case file.', 'Start at an assisted desk or through permitted digital access. Both channels lead to the same workflow.')}
      <div class="workflow" data-reveal>${steps.map(([symbol, name, detail], index) =>
        `<article class="workflow-step"><div class="step-top"><span class="node-icon">${icon(symbol)}</span><span>0${index + 1}</span></div><h2>${name}</h2><p>${detail}</p></article>`
      ).join('')}</div>
      <div class="workflow-loop" data-reveal>${icon('corner-down-left')} <span>Correction or challenge goes back to the original case.</span></div>
      ${sourceLinks('guide')}
    </div>`,
  },
  {
    id: 'case-demo', chapter: 2, name: 'What if the records disagree?',
    notes: 'Switch among the three tabs. In the first case, a designated reviewer approves an evidence-based response. In the second, the missing source stays visible and has a named next action. In the third, related and conflicting records are kept for competent review. Everything on this slide is fictional.',
    render: (state) => `<div class="stack-layout demo-layout">
      ${heading('Classroom demonstration', 'What if the records disagree?')}
      <div class="control-row" data-reveal>${segmentButtons('case', cases.map(({ label }) => label), state.case)}</div>
      <div id="case-panel" aria-live="polite" data-reveal>${casePanel(state.case)}</div>
    </div>`,
  },
  {
    id: 'expected-output', chapter: 2, name: 'What the service produces',
    notes: 'The deliverable for citizens is an understandable response and a way to ask for correction. The deliverable for staff is the traceable case record. Keep case progress, evidence completeness and legal status as separate fields. An issued response must identify the authorized approver and evidence basis, including referrals.',
    render: () => `<div class="split-layout output-layout">
      <div class="split-copy">
        ${heading('Expected service output', 'A result people<br>can check.')}
        ${facts([
          ['user-round', 'For the citizen', 'What was checked, what is unresolved and who can help next.'],
          ['landmark', 'For the institution', 'Evidence, findings and action history in one case file.'],
          ['shield-check', 'For every issued response', 'Name the authorized approver and cite the evidence used.'],
        ])}
      </div>
      ${evidenceMap()}
    </div>`,
  },
  {
    id: 'operating-model', chapter: 2, name: 'Who does what?',
    notes: 'This is a proposed business-to-government service model. The institution would commission and govern implementation and support through an appropriate agreement. The provider configures permitted tools and helps staff adopt them. The competent institution controls official records, access, decisions and corrections. Validate permissions, recovery and institutional procedures before live use.',
    render: () => `<div class="stack-layout">
      ${heading('Operating model · Business to government', 'Who does what?', 'The competent institution commissions the service and retains decision authority.')}
      <div class="role-grid" data-reveal>
        <article class="role-card"><span class="node-icon">${icon('landmark')}</span><h2>Public institution</h2><p>Own the procedure, approve responses and oversee corrections.</p></article>
        <article class="role-card"><span class="node-icon">${icon('settings-2')}</span><h2>Service provider</h2><p>Configure existing tools, train staff and support operations.</p></article>
        <article class="role-card"><span class="node-icon">${icon('headset')}</span><h2>Public-service team</h2><p>Assist requesters, examine evidence and route exceptions.</p></article>
      </div>
      <div class="control-strip" data-reveal><span>${icon('lock-keyhole')} Role-based access</span><span>${icon('history')} Protected source history</span><span>${icon('database-backup')} Tested recovery</span></div>
    </div>`,
  },
  {
    id: 'rollout', chapter: 2, name: 'Rollout in five stages',
    notes: 'Progress depends on demonstrated readiness. Confirm scope, authority and permitted access. Organize physical files and digitize active evidence when needed. Test difficult cases and verify staff can do their roles before opening citizen access. Apply ADKAR through co-design, role practice, feedback and quality reviews. Reuse existing identifiers and preserve required originals.',
    render: () => `<div class="split-layout rollout-layout">
      <div class="split-copy">
        ${heading('Pilot plan', 'Roll out only<br>when ready.', 'Start with one verification service in Soa. Expand after staff can run it and the data support it.')}
        <div class="rollout-note" data-reveal>${icon('users-round')} <div><strong>Help staff adopt the process</strong><p>Co-design the checklist, practise difficult cases and review errors together.</p></div></div>
        ${sourceLinks('fit', 'adkar')}
      </div>
      <ol class="roadmap" data-reveal>${milestones.map(([symbol, title, detail], index) =>
         `<li><span class="roadmap-num">0${index + 1}</span><div><h2>${title}</h2><p>${detail}</p></div>${icon(symbol)}</li>`
      ).join('')}</ol>
    </div>`,
  },
  {
    id: 'targets', chapter: 3, name: 'What should improve?',
    notes: 'The before bars are assumptions, and the after bars are planning targets. The base case assumes half of repeat-document cases can be prevented, four fewer new pages per request, and that 80% uptake times 75% visit deflection lowers status visits by 60%. A complete inventory names all required items, including gaps or conflicts with provenance and responsibility. Scenarios vary assumptions, not statistical confidence.',
    render: (state) => `<div class="stack-layout targets-layout">
      ${heading('Pilot targets · 200 comparable requests per cohort', 'What should improve?', 'A planning model for the pilot. The starting values are assumptions.')}
      <div class="control-row target-control" data-reveal>${segmentButtons('scenario', ['Conservative', 'Base', 'Stretch'], state.scenario)}
        <div class="mini-legend"><span><b></b>Assumed before</span><span><b></b>Target after</span></div>
      </div>
      <div class="target-grid" id="target-panel" aria-live="polite" data-reveal>${targetPanel(state.scenario)}</div>
    </div>`,
  },
  {
    id: 'evaluation', chapter: 3, name: 'How we test it',
    notes: 'Compare separate cohorts with the same eligibility and observation rules. Log eligible arrivals, cases observed, cases still open and outcomes unknown. Review case mix and avoidability independently. If 80 of 200 before and 40 of 200 after are observed, the improvement is 20 percentage points, with an approximate Newcombe interval of 11.1–28.5 points under independence. A before-and-after comparison by itself cannot establish causation.',
    render: () => `<div class="split-layout evaluation-layout">
      <div class="split-copy">
        ${heading('Measurement plan', 'How we test it.', 'Measure avoidable resubmission first. Count a repeat only if the requester already supplied usable evidence.')}
        ${facts([
          ['list-checks', 'Compare like cases', 'Use the same eligibility rules and compare case mix.'],
          ['circle-alert', 'Keep gaps visible', 'Report which cases are still open or have unknown outcomes.'],
        ])}
        ${sourceLinks('wilson')}
      </div>
      <figure class="dark-figure evaluation" data-reveal>
        <div class="figure-bar">${icon('clipboard-check')} <span>Evaluation design</span></div>
        <div class="cohort-row"><div><span>Before</span><strong>200</strong><small>fully observed cases</small></div>${icon('arrow-right')}<div><span>After</span><strong>200</strong><small>fully observed cases</small></div></div>
        <figcaption>Review evidence quality, staff adoption and citizen understanding before deciding whether to extend.</figcaption>
      </figure>
    </div>`,
  },
  {
    id: 'recommendation', chapter: 3, name: 'Start with one office',
    notes: 'Close by returning to Nadia. In this proposal, she receives a traceable answer about the missing file, who can look for it and how to follow up. The close is a request to validate scope with a competent institution and measure the baseline. This is a classroom proposal with fictional demonstration records. The project claims no confirmed institutional partner or measured field outcome.',
    render: () => `<div class="closing-layout">
      <div class="closing-map" aria-hidden="true">${parcelDrawing()}</div>
      <div class="closing-copy">
        ${heading('Recommendation', 'Start with<br>one office.', 'Agree who can act. Test how staff handle uncertain evidence. Measure what changes for citizens.')}
        <button class="closing-button" type="button" data-dialog="notes" data-reveal>${icon('book-open')} Read the research notes</button>
      </div>
      <div class="closing-foot" data-reveal>ECE · Digital Transformation and Business Models</div>
    </div>`,
  },
]
