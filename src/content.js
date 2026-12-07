export const sources = {
  kenyaPortal: {
    title: 'Kenya · Ardhisasa',
    detail: 'Official platform: citizens submit land-service applications and receive government responses. Accessed 7 December 2026.',
    url: 'https://ardhisasa.lands.go.ke/',
  },
  kenyaReview: {
    title: 'Kenya · Ombudsman, March 2025',
    detail: 'Commission on Administrative Justice, 21 March 2025. Incomplete digitization and platform shortcomings contributed to delays. Complaint evidence does not measure all transactions.',
    url: 'https://mail.ombudsman.go.ke/ombudsman-calls-urgent-reforms-land-administration',
  },
  kenyaMinistry: {
    title: 'Kenya · Land ministry, May 2025',
    detail: 'State Department for Lands, 20 May 2025. Reported automated services alongside continued manual processes, low digital literacy and funding limits.',
    url: 'https://www.lands.go.ke/state-department-lands-makes-major-strides-reforms-and-digitization',
  },
  rwanda: {
    title: 'World Bank / RNRA · Rwanda study, 2016',
    detail: 'Ali, Deininger and Duponchel (2016), study with Rwanda Natural Resources Authority, republished by FCDO in 2019. Local land managers increased registered sales, with no increase found for inheritance transactions. These findings do not estimate effects in Soa.',
    url: 'https://www.gov.uk/research-for-development-outputs/improving-sustainability-of-land-administration-through-decentralized-service-provision-evidence-from-rwanda',
  },
  reforms: {
    title: 'MINDCAF · Digitization scoping, October 2026',
    detail: 'Announcement dated 16 October 2026 of the 15 October workshop with Orange Cameroon. Intended shared platform and modernized procedures, not verified implementation coverage.',
    url: 'https://mindcaf.gov.cm/fr/publications/395/',
  },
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
    label: 'Consistent records', icon: 'circle-check', tone: 'good',
    result: 'Authorized response', detail: 'The reviewer signs off and cites the register extract and survey plan.',
  },
  {
    label: 'Missing archive', icon: 'archive', tone: 'warn',
    result: 'Verification limited', detail: 'The response explains which file could not be found and assigns a search.',
  },
  {
    label: 'Conflicting records', icon: 'git-compare', tone: 'conflict',
    result: 'Referred for review', detail: 'Both records stay linked while the competent office checks the relationship.',
  },
]

export const targets = [
  { label: 'Requests with avoidable resubmission', before: 80, after: [60, 40, 20], max: 200, unit: 'cases' },
  { label: 'New paper submitted or created', before: 2400, after: [2000, 1600, 1400], max: 2400, unit: 'pages' },
  { label: 'Extra visits just to ask for status', before: 300, after: [225, 120, 84], max: 300, unit: 'visits' },
  { label: 'Complete evidence inventories', before: 100, after: [160, 190, 196], max: 200, unit: 'cases' },
]

export const steps = [
  ['inbox', 'Contribute', 'Keep citizen documents and claim history with their sources.'],
  ['files', 'Associate', 'Check the link to the official parcel and title references.'],
  ['scan-search', 'Verify', 'Compare sources. Record findings, gaps and uncertainty.'],
  ['git-compare', 'Handle conflicts', 'Keep both versions. Assign competent review and a next action.'],
  ['stamp', 'Respond', 'An authorized official approves a result or reasoned referral.'],
  ['layers', 'Integrate and reuse', 'Specialists submit reviewed updates for institutional acceptance.'],
]

export const milestones = [
  ['handshake', 'Agree the scope', 'Name the responsible office, assign roles and inspect existing tools.'],
  ['scan-line', 'Digitize active files', 'Link readable copies and record where originals are kept.'],
  ['shield-check', 'Test internal review', 'Practice difficult cases. Test permissions, recovery and integration.'],
  ['messages-square', 'Open citizen access', 'Offer an assisted desk, status updates and a correction route.'],
  ['chart-no-axes-combined', 'Evaluate the pilot', 'Review comparable cases and decide whether to revise or extend.'],
]
