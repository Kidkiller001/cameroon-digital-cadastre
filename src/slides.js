import { cases, milestones, sources, steps, targets } from './content.js'
import { evidenceMap, icon } from './graphics.js'
import { mapPanel } from './map/panel.js'
import { closingPanel } from './closing.js'

const number = new Intl.NumberFormat('en')
const sourceLinks = (...keys) => `<div class="slide-sources">${keys.map((key) => {
  const { title, url } = sources[key]
  return `<a href="${url}" target="_blank" rel="noopener">${title}${icon('arrow-up-right')}</a>`
}).join('')}</div>`

const heading = (eyebrow, title, lead = '', extra = '') => `<div class="slide-heading" data-reveal>
  ${eyebrow ? `<div class="eyebrow"><span></span>${eyebrow}</div>` : ''}
  <h1 id="slide-title" tabindex="-1">${title}</h1>
  ${lead ? `<p class="lead">${lead}</p>` : ''}
  ${extra}
</div>`

const planSource = (pages) => `<p class="fine-print source-note">Source: Soa pilot plan, 6 December 2026, ${pages}</p>`
const storyNotes = (script, context) => `${script}\n\nPresenter context\n${context}`

function columns(items) {
  return `<div class="editorial-columns" data-reveal>${items.map(([label, title, detail]) =>
    `<article><div class="chart-label">${label}</div><h2>${title}</h2><p>${detail}</p></article>`
  ).join('')}</div>`
}

function facts(items) {
  return `<div class="fact-list" data-reveal>${items.map(([symbol, title, detail]) =>
    `<div class="fact"><div class="fact-icon">${icon(symbol)}</div><div><h2>${title}</h2><p>${detail}</p></div></div>`
  ).join('')}</div>`
}

function targetChart() {
  const change = (before, after) => Math.round((after / before - 1) * 100)
  return `<div class="target-chart" data-reveal>
    <div class="chart-key"><span class="key-before">Assumed baseline</span><span class="key-after">Pilot target</span></div>
    ${targets.map(({ label, before, after: [, base], max, unit }) => {
      const delta = change(before, base)
      return `<div class="target-row">
        <h2>${label}<small>${unit}</small></h2>
        <div class="target-bars">
          <div class="target-track"><span class="sr-only">Assumed baseline </span><div class="bar-fill target-before" aria-hidden="true" style="--ratio:${before / max}"></div><strong>${number.format(before)}</strong></div>
          <div class="target-track"><span class="sr-only">Pilot target </span><div class="bar-fill target-after" aria-hidden="true" style="--ratio:${base / max}"></div><strong>${number.format(base)}</strong></div>
        </div>
        <strong class="target-delta" aria-label="${Math.abs(delta)} percent ${delta >= 0 ? 'increase' : 'decrease'}">${delta >= 0 ? '+' : '−'}${Math.abs(delta)}%</strong>
      </div>`
    }).join('')}
  </div>`
}

const mapSlide = (id, name, mapStep, eyebrow, title, lead, notes) => ({
  id, name, mapStep, notes,
  render: () => mapPanel(),
  mapCopy: () => heading(eyebrow, title, lead),
})

export const slides = [
  {
    id: 'the-story', name: 'A family is building its future',
    mapStep: -2,
    notes: storyNotes(`[Earth appears.]

Somewhere on this planet, a family is building its future.

From here, we cannot see them.`, 'This is an imagined family, not a reported individual case. Advance through Africa and Cameroon toward the imagined home.'),
    render: () => mapPanel(),
    mapCopy: () => heading('Digital cadastre transformation in Cameroon', 'Somewhere,<br>a family is building<br>its <em>future.</em>', 'From here, we cannot see them.'),
  },
  {
    id: 'africa', name: 'Africa',
    mapStep: -1,
    notes: storyNotes('[Zoom through Africa into Cameroon.]', 'The highlighted country is Cameroon. Advance into the national map. Natural Earth supplies the land outlines.'),
    render: () => mapPanel(),
    mapCopy: () => heading('Moving toward Cameroon', 'Africa', 'Follow the highlighted country.'),
  },
  mapSlide('the-conflict', 'Cameroon', 0, 'Cameroon', 'Come closer', '',
    storyNotes('Come closer.', 'Continue toward Yaoundé. The national map shows the ten regions. Soa, the proposed test site, is northeast of the capital.')),
  mapSlide('yaounde', 'Imagine their home', 1, 'An imagined family near Yaoundé', 'Imagine<br>their home',
    'A doorway marked with a child’s height. A folder kept safe.',
    storyNotes(`Imagine their home.

On a doorway, pencil marks show how much a child has grown.

In a safe place, a folder holds the documents they believe protect that home.`, 'This is a fictional scene. The map provides a geographic setting, not a validated property location. Advance to reveal the illustrative parcel outlines.')),
  mapSlide('parcels', 'Two people. Two folders.', 2, 'Fictional claims and parcel outlines', 'Two people.<br>Two folders.',
    'Who can give them an answer they can trust?',
    storyNotes(`[Parcel outlines appear.]

Then another person arrives.

They have documents too.

For the same land.

Perhaps they also have a family waiting to build a future there.

[Pause.]

Two people. Two folders.
Who can give them an answer they can trust?`, 'The parcel outlines are illustrative. Multiple documents may legitimately concern one parcel. The issue is incompatible evidence, not the mere existence of two folders.')),
  {
    id: 'why-hard', name: 'Why a trusted answer is difficult',
    notes: storyNotes(`An official wants to help.

But the evidence may be scattered across files and offices, with records that disagree.`, 'The plan identifies inaccessible sources, incompatible records, falsification and contradictory decisions. The Soa report adds practical archive and coordinate problems. Repeated paperwork and status-only visits are service problems the pilot will measure, not established local rates. Sources: pilot plan pp. 2–3 and 5–6, Soa report pp. 17–19, MINDCAF overlaps article and Supreme Court opening address. These establish failure types, not prevalence in Soa.'),
    render: () => `<div class="stack-layout">
      ${heading('The problem behind the story', 'Why is an answer difficult?', 'An official wants to help. The evidence and the next responsible office may be hard to find.')}
      <div class="problem-grid" data-reveal>
        <article><span>01</span><h2>Scattered sources</h2><p>Files across offices can be incomplete or inaccessible.</p></article>
        <article><span>02</span><h2>Conflicting records</h2><p>Overlaps, falsification and contradictory decisions need competent review.</p></article>
        <article><span>03</span><h2>Uncertain geography</h2><p>Plans and coordinates may require qualified checks in the field.</p></article>
        <article><span>04</span><h2>Repeated effort</h2><p>Resubmitting documents and visiting for updates are burdens to test locally.</p></article>
      </div>
      ${sourceLinks('soa', 'ministry', 'court')}
    </div>`,
  },
  {
    id: 'the-proposition', name: 'Help one family, improve the next case',
    notes: storyNotes(`Our idea begins here.

What if helping one family verify its records could also improve the system for the next family?

Citizens bring information they already hold.

Officials examine the sources and follow a clear process when evidence conflicts.

Specialist teams integrate reviewed information and investigate the remaining gaps.

Each case can leave behind an accountable response—and evidence someone else can reuse.

We propose to test this approach in Soa before expanding it.

[Pause.]

Because behind the next parcel on the screen—

there is another family waiting for an answer.`, 'End of the opening story. The initial service concerns verification of existing titled parcels. First registration, transfer and subdivision remain separate procedures. The cadastre describes parcels and geography. The land registry records legal rights. Source: pilot plan pp. 1–3. Transition to the international lessons that inform the proposal.'),
    render: () => `<div class="stack-layout proposition-layout">
      ${heading('The proposed Soa pilot', 'Help one family.<br>Improve the next case.', 'What if verifying a record could also improve the system for the next family?')}
      ${columns([
        ['For the person asking', 'An accountable response', 'Explain what staff checked, what remains uncertain and who can act next.'],
        ['For the next request', 'Evidence others can reuse', 'Specialists integrate reviewed information into the institution’s data foundation.'],
      ])}
      <p class="takeaway" data-reveal><strong>Start with existing titled parcels in Soa.</strong> Registration, transfer and subdivision follow separate procedures.</p>
      ${planSource('pp. 1–3')}
    </div>`,
  },
  {
    id: 'kenya-lessons', name: 'What Kenya teaches us',
    notes: 'Kenya offers a useful comparison. Ardhisasa lets people submit land-service applications and receive government responses online. In March 2025, the Ombudsman linked incomplete digitization and platform shortcomings to delays. In May 2025, the land ministry acknowledged continued manual processes and low digital literacy. Our lesson for Soa is to test source readiness and maintain assisted access. These are dated institutional observations, not a claim that every Kenyan transaction fails or a prediction of Soa results. Sources: Ardhisasa official portal, CAJ 21 March 2025, State Department for Lands 20 May 2025.',
    render: () => `<div class="stack-layout country-lesson">
      ${heading('Learning from Kenya', 'A portal still needs reliable records')}
      ${columns([
        ['Ardhisasa', 'Government services online', 'Citizens can submit land applications and receive official responses through one platform.'],
        ['Official observations in 2025', 'Delays and access barriers remain', 'The Ombudsman linked delays to incomplete digitization. The ministry acknowledged manual processes and low digital literacy.'],
      ])}
      <p class="takeaway" data-reveal><strong>For Soa</strong> Check the underlying sources and offer help before opening digital access.</p>
      ${sourceLinks('kenyaPortal', 'kenyaReview', 'kenyaMinistry')}
    </div>`,
  },
  {
    id: 'rwanda-lessons', name: 'What Rwanda teaches us',
    notes: 'A 2016 World Bank study with Rwanda’s Natural Resources Authority examined how to maintain the gains from land registration. Local land managers increased registered sales. Refresher training strengthened the effect for agricultural land. The study found no increase in inheritance registration, showing that effects differed by transaction. Our adaptation for Soa is to fund local assistance, staff practice and continuing updates alongside initial digitization. This evidence does not establish an effect size for Cameroon. Source: Ali, Deininger and Duponchel, 2016, republished by FCDO in 2019.',
    render: () => `<div class="stack-layout country-lesson">
      ${heading('Learning from Rwanda', 'Records need continuing updates')}
      ${columns([
        ['World Bank / RNRA study, 2016', 'Local support helped register sales', 'Sector land managers increased registered sales. Refresher training strengthened the effect for agricultural land.'],
        ['An important limit', 'Inheritance registration did not rise', 'The study found no increase in inheritance registration. Different services can need different support.'],
      ])}
      <p class="takeaway" data-reveal><strong>For Soa</strong> Support people and staff through each transaction so records stay useful.</p>
      ${sourceLinks('rwanda')}
    </div>`,
  },
  {
    id: 'national-evidence', name: 'What households reported',
    notes: 'INS surveyed 8,738 households in 2021. These are weighted national estimates and the denominator is all households in the relevant population. Urban and rural rates differ by 9.9 percentage points. Other occupancy includes tenants and other situations. These are occupancy figures, so the survey cannot estimate the rate of disputed land records.',
    render: () => `<div class="stack-layout">
      ${heading('Cameroon · 2021 household survey', 'How common is a title?')}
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
      <p class="fine-print">Housing occupancy figures describe households, not land coverage or the frequency of disputes.</p>
      ${sourceLinks('ins')}
    </div>`,
  },
  {
    id: 'soa-evidence', name: 'A closer look at Soa',
    notes: 'The 2025 phase III report counted 6,050 properties, 5,495 built and 555 unbuilt. This chart uses only the 3,473 built-property entries with a self-declared owner. It counts declarations, not validated titles or unique households. The earlier municipal and fiscal work documents practical barriers. It gives us a setting to learn from. Service participation and record access would still have to be arranged.',
    render: () => `<div class="split-layout">
      <div class="split-copy">
        ${heading('Soa · Published field survey, 2025', 'A closer look<br>at Soa', '6,050 properties surveyed. This breakdown covers 3,473 built properties with a self-declared owner.')}
        ${sourceLinks('soa')}
      </div>
      <figure class="chart-card soa-card" data-reveal>

        <div class="soa-chart">
          <div class="donut" role="img" aria-label="31.6 percent title reported, 35.9 percent in progress, 24.9 percent no title reported, 7.6 percent did not disclose">
            <div><strong>31.6<span>%</span></strong><small>Reported a title</small></div>
          </div>
          <ul class="donut-legend">
            <li><b></b><span>Title reported <small>31.6%</small></span><strong>1,097</strong></li>
            <li><b></b><span>In progress <small>35.9%</small></span><strong>1,248</strong></li>
            <li><b></b><span>No title reported <small>24.9%</small></span><strong>864</strong></li>
            <li><b></b><span>Did not disclose <small>7.6%</small></span><strong>264</strong></li>
          </ul>
        </div>
        <figcaption class="fine-print">Title status was self-reported in the selected survey area.</figcaption>
      </figure>
    </div>`,
  },
  {
    id: 'existing-reforms', name: 'Build on Cameroon’s existing reforms',
    notes: 'Cameroon is already pursuing digitization. The pilot plan cites procurement for approximately 510,000 Yaoundé and Douala files and the October 2026 MINDCAF/Orange scoping workshop. The announcement describes an intended shared platform, not verified coverage. Inventory existing programmes, repositories and identifiers before choosing integration work. The Soa field work also means the proposed site is not a blank starting point. Sources: pilot plan p. 2, references S2–S3, MINDCAF announcement 16 October 2026. Do not equate an announced project with a live system.',
    render: () => `<div class="stack-layout">
      ${heading('Cameroon already has digitization initiatives', 'Build on the work already under way')}
      ${columns([
        ['Published in October 2026', 'A shared platform is planned', 'MINDCAF and Orange Cameroon held a workshop to scope land digitization and modernize procedures.'],
        ['Before the Soa pilot', 'Inspect what already exists', 'Identify usable repositories, parcel references and receiving systems. Agree how reviewed updates would enter them.'],
      ])}
      <p class="takeaway" data-reveal>Confirm actual implementation and access before defining the pilot’s contribution.</p>
      ${sourceLinks('reforms')}
    </div>`,
  },
  {
    id: 'workflow', name: 'One request, one case file',
    notes: 'The citizen can start at an assisted desk or through a permitted digital channel and contribute documents, parcel references and claim history. Staff preserve the source, then check the link to official title and parcel references. A name match alone is insufficient. Examiners record findings, uncertainty and missing or conflicting evidence. The designated public authority approves a response or reasoned referral. Specialist staff submit approved, versioned updates and record the receiving institution’s acceptance or rejection. Later cases check currency before reusing evidence. Challenges link back to the same case. Sources: pilot plan p. 3, MINDCAF user guide pp. 111–112.',
    render: () => `<div class="stack-layout">
      ${heading('Proposed verification workflow', 'One request, one case file', 'Assisted desk or approved online access')}
      <div class="workflow" data-reveal>${steps.map(([symbol, name, detail]) =>
        `<article class="workflow-step"><div class="step-top"><span class="node-icon">${icon(symbol)}</span></div><h2>${name}</h2><p>${detail}</p></article>`
      ).join('')}</div>
      <div class="workflow-loop" data-reveal>${icon('corner-down-left')} <span>Correction or challenge goes back to the original case.</span></div>
      ${sourceLinks('guide')}
    </div>`,
  },
  {
    id: 'case-demo', name: 'What if the records disagree?',
    notes: 'In the first case, a designated reviewer approves an evidence-based response. In the second, the missing source stays visible and has a named next action. In the third, preserve related and conflicting records for competent review. A referral cannot resolve a dispute. Closing a service case cannot clear an unresolved legal question. Everything on this slide is fictional. Source: pilot plan p. 3.',
    render: () => `<div class="stack-layout demo-layout">
      ${heading('Fictional cases', 'What if the records disagree?')}
      <div class="case-comparison" data-reveal>${cases.map((item) => `<article class="case-example ${item.tone}">
        <div class="outcome-icon">${icon(item.icon)}</div>
        <h2>${item.label}</h2><p>${item.detail}</p>
        <div class="case-result">${item.result}</div>
      </article>`).join('')}</div>
      <p class="fine-print">A referral leaves the dispute open until the competent authority resolves it.</p>
    </div>`,
  },
  {
    id: 'reusable-foundation', name: 'How each case improves the data foundation',
    notes: 'Keep four layers distinct: citizen submission, verified evidence, authorized outcome and integration record. Preserve document issuer, source location, relevant dates, official references, checked attributes, examiner, conflicts, decision reasons and scope, and version history. Retain the geographic source, coordinate system and precision where available. The receiving institution accepts or rejects each reviewed update. Later users check currency before reuse. Sensitive corrections require independent authorized review. Measure unique reviewed parcel records, evidence reuse and accepted integration updates. Count repeated requests for one parcel only once when measuring unique parcel coverage. Source: pilot plan pp. 3–4 and 6.',
    render: () => `<div class="stack-layout foundation-layout">
      ${heading('The reusable data foundation', 'A response is only part of the output')}
      <ol class="evidence-layers" data-reveal>
        <li><span>01</span><h2>Submission</h2><p>What the citizen supplied, with its source and original reference.</p></li>
        <li><span>02</span><h2>Verified evidence</h2><p>What staff checked, with findings, conflicts and uncertainty.</p></li>
        <li><span>03</span><h2>Authorized outcome</h2><p>Who decided, why, and the exact scope of that decision.</p></li>
        <li><span>04</span><h2>Accepted update</h2><p>What the institution accepted, with version history and a currency check before reuse.</p></li>
      </ol>
      <p class="takeaway" data-reveal>Track unique reviewed parcels, evidence reuse and accepted updates alongside service requests.</p>
      ${planSource('pp. 3–4, 6')}
    </div>`,
  },
  {
    id: 'expected-output', name: 'What the service produces',
    notes: 'The deliverable for citizens is an understandable response and a way to ask for correction. The deliverable for staff is the traceable case record. Keep case progress, evidence completeness and legal status as separate fields. An issued response must identify the authorized approver and evidence basis, including referrals.',
    render: () => `<div class="split-layout output-layout">
      <div class="split-copy">
        ${heading('Expected service output', 'A result people<br>can check')}
        ${facts([
          ['user-round', 'For the citizen', 'What was checked, what is unresolved and who can help next.'],
          ['landmark', 'For the institution', 'Evidence, findings and action history in one case file.'],
          ['shield-check', 'Authorized response', 'Name the approver and cite the evidence.'],
        ])}
      </div>
      ${evidenceMap()}
    </div>`,
  },
  {
    id: 'specialist-work', name: 'What still requires specialist work',
    notes: 'Checking documents cannot establish boundary accuracy. Unreliable plans, unclear boundaries and missing geography require qualified technical checks and targeted fieldwork. Keep survey provenance, coordinate systems and precision. The cadastre describes parcel geography, whereas the land registry records rights. Review the actual scope of parent-title decisions before modifying related or derivative records. Legal disputes require competent adjudication. Source: pilot plan pp. 2–3. The resource-efficiency hypothesis is to reuse valid evidence and focus qualified fieldwork on the remaining gaps, not to eliminate surveys.',
    render: () => `<div class="split-layout">
      <div class="split-copy">
        ${heading('Technical and legal limits', 'Some gaps need<br>specialist work', 'Document checks can reveal a problem. Qualified teams must investigate uncertain geography and unresolved rights.')}
        ${planSource('pp. 2–3')}
      </div>
      ${facts([
        ['scan-line', 'Unclear boundaries', 'Survey teams check unreliable plans and fill geographic gaps in the field.'],
        ['git-compare', 'Related titles', 'Examine the scope of a parent-title decision before changing derivative records.'],
        ['landmark', 'Unresolved rights', 'Keep competing evidence and refer disputes to the competent authority.'],
      ])}
    </div>`,
  },
  {
    id: 'operating-model', name: 'Who does what?',
    notes: 'This is a proposed business-to-government service model. The institution would commission and govern implementation and support through an appropriate agreement. The provider configures permitted tools and helps staff adopt them. The competent institution controls official records, access, decisions and corrections. Validate role-based access, protected source histories, recovery and institutional procedures before live use.',
    render: () => `<div class="stack-layout">
      ${heading('Operating model · Business to government', 'Who does what?', 'The competent institution commissions the service and retains decision authority.')}
      <div class="role-grid" data-reveal>
        <article class="role-card"><span class="node-icon">${icon('landmark')}</span><h2>Public institution</h2><p>Own the procedure, approve responses and oversee corrections.</p></article>
        <article class="role-card"><span class="node-icon">${icon('settings-2')}</span><h2>Service provider</h2><p>Configure tools, train staff and support approved data integration.</p></article>
        <article class="role-card"><span class="node-icon">${icon('headset')}</span><h2>Service and specialist teams</h2><p>Assist citizens, examine evidence and investigate technical gaps.</p></article>
      </div>
      <p class="fine-print">Proposed institutional agreement. Procurement eligibility, staffing and commercial feasibility still require validation.</p>
    </div>`,
  },
  {
    id: 'inclusion-and-trust', name: 'Access, protection and institutional continuity',
    notes: 'Citizen protection and adoption are part of the operating model. Provide an assisted desk for people without digital access. Individual accounts and role permissions should limit disclosure. A case reference alone must not expose private records. Preserve source and earlier versions, record attributable actions, independently review sensitive corrections, and test recovery and reconciliation of outage records. Agree hosting, disclosure and retention with the institution before using real cases, including review of applicable personal-data requirements. Name a public service owner and technical support responsibility, keep documented procedures and usable exports. Apply ADKAR through explanation, staff involvement, role training, practice and feedback. These are proposed controls, not demonstrated production security. Source: pilot plan p. 4.',
    render: () => `<div class="stack-layout">
      ${heading('Conditions for a service people can use', 'Access and trust need daily support')}
      ${columns([
        ['People and adoption', 'Keep an assisted route', 'Help citizens without digital access. Involve staff in the process, practice difficult cases and review feedback.'],
        ['Protection and continuity', 'Make every action accountable', 'Use individual permissions, protect source histories and test recovery. Name the public service owner and support team.'],
      ])}
      <p class="takeaway" data-reveal>A case reference tracks progress. Access to sensitive evidence requires authorization.</p>
      ${planSource('p. 4')}
    </div>`,
  },
  {
    id: 'rollout', name: 'Rollout in five stages',
    notes: 'Progress depends on demonstrated readiness. Confirm scope, authority and permitted access. Organize physical files and digitize active evidence when needed. Test difficult cases and verify staff can do their roles before opening citizen access. Apply ADKAR through co-design, role practice, feedback and quality reviews. Reuse existing identifiers and preserve required originals.',
    render: () => `<div class="split-layout rollout-layout">
      <div class="split-copy">
        ${heading('Pilot plan', 'Roll out only<br>when ready', 'Start with one verification service in Soa. Expand after staff can run it and the data support it.')}
        ${sourceLinks('fit', 'adkar')}
      </div>
      <ol class="roadmap" data-reveal>${milestones.map(([symbol, title, detail], index) =>
         `<li><span class="roadmap-num">0${index + 1}</span><div><h2>${title}</h2><p>${detail}</p></div>${icon(symbol)}</li>`
      ).join('')}</ol>
    </div>`,
  },
  {
    id: 'targets', name: 'What should improve?',
    notes: 'The before bars are assumptions, and the after bars are planning targets. The base case assumes half of repeat-document cases can be prevented, four fewer new pages per request, and that 80% uptake times 75% visit deflection lowers status visits by 60%. A complete inventory names all required items, including gaps or conflicts with provenance and responsibility. The conservative, base and stretch estimates are respectively 60 / 40 / 20 repeat cases, 2,000 / 1,600 / 1,400 pages, 225 / 120 / 84 status visits and 160 / 190 / 196 complete inventories. These are planning assumptions.',
    render: () => `<div class="stack-layout targets-layout">
      ${heading('Soa pilot · Per 200 comparable requests', 'What should improve?')}
      ${targetChart()}
      <p class="fine-print">Planning hypotheses. Measure the local baseline first. A complete inventory names gaps and conflicts as well as available evidence.</p>
    </div>`,
  },
  {
    id: 'evaluation', name: 'How we test it',
    notes: 'Compare separate cohorts with the same eligibility and observation rules. Log eligible arrivals, enrolled and observed cases, cases still open and outcomes unknown. Unknown outcomes never count as successes. Review case mix and avoidability independently. Record case complexity, missing archives, disputes, channel and examiner. Track paper, visit purpose, evidence inventories, unique reviewed parcel records, evidence reuse, accepted updates, unresolved conflicts and geographic gaps. Every issued response must identify its authorized approver and evidence basis, including referrals. This denominator is issued responses, not all enrolled requests. If 80 of 200 before and 40 of 200 after are observed, the improvement is 20 percentage points, with an approximate Newcombe interval of 11.1–28.5 points under independence. A before-and-after comparison alone cannot establish causation. A concurrent comparison would strengthen attribution. Sources: pilot plan pp. 5–6 and NIST confidence intervals.',
    render: () => `<div class="split-layout evaluation-layout">
      <div class="split-copy">
        ${heading('Measurement plan', 'How we test it', 'Measure avoidable resubmission first. Count a repeat only if the requester already supplied usable evidence.')}
        ${facts([
          ['list-checks', 'Compare like cases', 'Use the same eligibility rules and compare case mix.'],
          ['circle-alert', 'Keep gaps visible', 'Report open cases and unknown outcomes. Track unresolved conflicts and geographic gaps.'],
        ])}
        ${sourceLinks('wilson')}
      </div>
      <figure class="dark-figure evaluation" data-reveal>
        <div class="figure-bar">${icon('clipboard-check')} <span>Evaluation design</span></div>
        <div class="cohort-row"><div><span>Before</span><strong>200</strong><small>fully observed cases</small></div>${icon('arrow-right')}<div><span>After</span><strong>200</strong><small>fully observed cases</small></div></div>
        <figcaption>Audit the approver and evidence basis in every issued response. Review adoption and citizen understanding before extending.</figcaption>
      </figure>
    </div>`,
  },
  {
    id: 'expansion', name: 'From Soa to wider coverage',
    notes: 'Soa tests a method, not nationwide performance. Expand only when source associations, public approval, integration acceptance, staff capability and citizen communication are reliable. Replicate across Cameroon only where institutions can reproduce the procedure and support. International adaptation requires local tenure rules and standards. Service-led collection gives uneven coverage. Assisted participation, outreach and targeted surveys remain necessary. Measure staffing sufficiency and resource savings. Preserve unfavorable findings and limitations. Source: pilot plan p. 6.',
    render: () => `<div class="stack-layout">
      ${heading('A staged ambition', 'Soa first. Then earn wider coverage.')}
      ${columns([
        ['Replicate within Cameroon', 'Carry the procedure with the tools', 'Require reliable source links, public approval and accepted updates. Confirm staff capability and clear citizen communication.'],
        ['Adapt internationally', 'Fit local tenure rules', 'Reuse the method and data model where appropriate. Adapt authority, rights and standards to each setting.'],
      ])}
      <p class="takeaway" data-reveal>Requests reach only part of the population. Outreach and targeted surveys must address the remaining gaps.</p>
      ${planSource('p. 6')}
    </div>`,
  },
  {
    id: 'recommendation', name: 'Start with one office',
    closingStep: 0,
    notes: 'We propose to test this approach in Soa before expanding it. Ask a competent institution to validate the scope and measure the baseline. [Pause.] Because behind the next parcel on the screen, there is another family waiting for an answer. Return to the imagined families without claiming their dispute has been resolved. This is a researched classroom proposal with fictional demonstration records. No confirmed institutional partnership, live outcomes, verified savings or national coverage are claimed.',
    render: () => closingPanel(),
    closingCopy: () => heading('Start by testing the approach in Soa', 'Another family<br>is waiting for<br>an answer', 'Each case should leave an accountable response and evidence the next case can reuse.'),
  },
  {
    id: 'thank-you', name: 'Thank you',
    closingStep: 1,
    notes: 'The same neighborhood map continues from the preceding slide. Four overlapping fictional claims become separate parcels for Nadia, Samuel, Amina and Joseph. This represents an intended outcome after competent review, not actual disputes resolved by this proposal. Advance to the Q&A for the proposed expansion from Soa through Yaoundé to Cameroon.',
    render: () => closingPanel(),
    closingCopy: () => heading('', 'Thank you<br>for your<br>attention', 'Digital Cadastre Transformation in Cameroon',
      `<section class="team-credits" aria-label="Presentation team">
        <p class="team-credits-label">Group 5</p>
        <ul class="team-names">
          <li>Keabou Nguemabio Thomson</li>
          <li>Takem II Emmanuel Tobie</li>
          <li>Umar Muhamad Sani</li>
          <li>Abdoullahi Bello</li>
          <li>Kamelieu Ngameni Joris</li>
        </ul>
      </section>`),
  },
  {
    id: 'questions', name: 'Questions and answers', closingStep: 2,
    notes: 'Invite questions while the parcel illustration pulls back to Soa, then Yaoundé, then Cameroon. Green coverage represents the proposed ambition, not measured deployment or validated land records. Local coverage circles are illustrative, not municipal boundaries. Expansion depends on demonstrated source associations, public approval, accepted integration updates, staff capability and citizen communication. The four starting parcels remain fictional. Geographic sources: Natural Earth country outlines, geoBoundaries regions and OpenStreetMap roads. Approximate Soa anchor: PNDP, Soa Citizen Report Card, June 2022, p. 15, 3°59 N / 11°36 E: https://www.pndp.org/documents/RAPPORT_SOA.pdf. Pilot plan pp. 1–3 and 6 supply the staged ambition. End of presentation.',
    render: () => closingPanel(),
    closingCaption: 'Illustrative expansion, subject to readiness. Map: <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>, <a href="https://www.geoboundaries.org/" target="_blank" rel="noopener">geoBoundaries</a>, <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>',
    closingCopy: () => heading('Discussion', 'Questions<br>&amp; answers', 'A proposed path from Soa to nationwide coverage',
      `<ol class="coverage-stages" aria-label="Proposed expansion stages">
        <li class="coverage-step" data-place="soa" aria-current="step"><strong>Soa</strong><span>Pilot</span></li>
        <li class="coverage-step" data-place="yaounde"><strong>Yaoundé</strong><span>Extend</span></li>
        <li class="coverage-step" data-place="cameroon"><strong>Cameroon</strong><span>Replicate</span></li>
      </ol>`),
  },
]
