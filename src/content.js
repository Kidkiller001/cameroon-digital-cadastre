export const sources = {
  ins: {
    title: 'INS · EESI3 housing data',
    detail: '2021 survey, table 2.10, PDF page 46. Weighted national household estimates.',
    url: 'https://ins-cameroun.cm/wp-content/uploads/2023/11/EESI3_Rapport-principal_Emploi_VF_28_09_2023_1.pdf#page=46',
  },
  soa: {
    title: 'Plateforme Urbaine · Soa phase III report',
    detail: '2025, figures 2–3 on page 11. Operational observations on pages 17–19.',
    url: 'https://plateforme-urbaine.cm/files/rapport-phase-iii-light-67b5bef70d17f046643093.pdf#page=11',
  },
  ministry: {
    title: 'MINDCAF · Overlaps and double allocations',
    detail: 'Ministry acknowledgment of parcel overlaps, double allocations and double demarcations.',
    url: 'https://mindcaf.gov.cm/fr/publications/371/',
  },
  court: {
    title: 'Supreme Court · Opening address',
    detail: '25 February 2026. Judicial observations on conflicting records and decisions.',
    url: 'https://coursupreme.cm/publication/detail/ND/ALLOCUTION%20DU%20PREMIER%20PRESIDENT%20DE%20LA%20COUR%20SUPREME%20-%20AUDIENCE%20SOLENNELLE%20DE%20RENTREE%20DE%20LA%20COUR%20SUPREME%20DU%2025%20FEVRIER%202026',
  },
  guide: {
    title: 'MINDCAF · Guide de l’usager',
    detail: '2022 edition, pages 111–112 on the existing-title information certificate.',
    url: 'https://www.mindcaf.gov.cm/media/filer_public/1f/30/1f3022e0-2d40-44bd-9e7d-c8d576217e63/guide_de_lusager.pdf#page=111',
  },
  fit: {
    title: 'FIG and World Bank · Fit-for-Purpose Land Administration',
    detail: '2014, section 3. Incremental implementation adapted to institutional needs.',
    url: 'https://www.fig.net/resources/publications/figpub/pub60/figpub60.pdf#page=10',
  },
  adkar: {
    title: 'Prosci · The ADKAR model',
    detail: 'Awareness, Desire, Knowledge, Ability and Reinforcement.',
    url: 'https://www.prosci.com/methodology/adkar',
  },
  wilson: {
    title: 'NIST · Confidence intervals for binomial proportions',
    detail: 'Wilson method used in the report’s conditional worked example.',
    url: 'https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm',
  },
}

export const cases = [
  {
    label: 'Consistent', icon: 'circle-check', ref: 'SOA-DEMO-014', tone: 'good',
    evidence: [['Register extract', 'Linked'], ['Survey plan', 'Linked'], ['Title reference', 'Agrees']],
    result: 'Authorized response', detail: 'The reviewer signs off and cites the register extract and survey plan.',
    next: 'Receive the response and its evidence basis.',
  },
  {
    label: 'Missing archive', icon: 'archive', ref: 'SOA-DEMO-015', tone: 'warn',
    evidence: [['Register extract', 'Linked'], ['Original file', 'Missing'], ['Archive lookup', 'Assigned']],
    result: 'Verification limited', detail: 'The response explains which file could not be found and assigns a search.',
    next: 'Archive team checks the original-file inventory.',
  },
  {
    label: 'Conflicting records', icon: 'git-compare', ref: 'SOA-DEMO-016', tone: 'conflict',
    evidence: [['Parent title', 'Linked'], ['Derivative plan', 'Linked'], ['Boundary match', 'Conflicts']],
    result: 'Referred for review', detail: 'Both records stay linked while the competent office checks the relationship.',
    next: 'Competent reviewer checks the scope of the earlier decision.',
  },
]

export const targets = [
  { label: 'Requests with avoidable resubmission', before: 80, after: [60, 40, 20], max: 200, unit: 'cases' },
  { label: 'New paper submitted or created', before: 2400, after: [2000, 1600, 1400], max: 2400, unit: 'pages' },
  { label: 'Extra visits just to ask for status', before: 300, after: [225, 120, 84], max: 300, unit: 'visits' },
  { label: 'Complete evidence inventories', before: 100, after: [160, 190, 196], max: 200, unit: 'cases' },
]

export const steps = [
  ['inbox', 'Receive', 'Check access and assign a case reference.'],
  ['files', 'Link', 'Find the title, plan and earlier decisions.'],
  ['scan-search', 'Examine', 'Compare records and flag gaps or conflicts.'],
  ['stamp', 'Review', 'An authorized official approves or refers.'],
  ['message-square-check', 'Respond', 'Give the result, limits and correction route.'],
]

export const milestones = [
  ['handshake', 'Agree the scope', 'Name the responsible office, assign roles and inspect existing tools.'],
  ['scan-line', 'Digitize active files', 'Link readable copies and record where originals are kept.'],
  ['shield-check', 'Test internal review', 'Staff demonstrate how they handle consistent, missing and conflicting evidence.'],
  ['messages-square', 'Open citizen access', 'Offer an assisted desk, status updates and a correction route.'],
  ['chart-no-axes-combined', 'Evaluate the pilot', 'Review comparable cases and decide whether to revise or extend.'],
]
