/*
  ALL SITE TEXT LIVES IN THIS FILE.
  Edit the text between the quotes, save, and the site updates.
  Rules: no em-dashes, American English, nothing that is not true.

  Fields that are empty ('' or []) are simply not shown on the site.
  Search for "FILL IN" to find the things you still need to provide.
*/

export const site = {
  /* ---------- Technical settings ---------- */
  meta: {
    // The public address of the site (no slash at the end). Used for the sitemap and for link previews.
    siteUrl: 'https://payamsoltanzadeh.com',
    title: 'Payam (Sam) Soltanzadeh | Data Scientist, Deep Learning for Medical Physics',
    description:
      'Data scientist based in Heidelberg, Germany, working on deep learning for medical physics and radiotherapy. MSc thesis research on 3D deep-learning models for denoising low-statistics Monte Carlo radiotherapy dose.',
  },

  /* ---------- Name and headline ---------- */
  person: {
    name: 'Payam (Sam) Soltanzadeh',
    initials: 'PS',
    headline: 'Data Scientist | Deep Learning for Medical Physics and Radiotherapy',
    location: 'Heidelberg, Germany',
    // Optional short status shown as a small pill in the hero. Leave empty to hide it.
    status: '',
    // FILL IN: put a square photo in the "public" folder (e.g. public/photo.jpg) and write 'photo.jpg' here.
    photo: '',
  },

  /* ---------- About ---------- */
  about: {
    bio: 'I am a data scientist based in Heidelberg, Germany. I hold an MSc in Data Science for Economics and Health from the University of Milan. My thesis research, carried out at Heidelberg University, focused on 3D deep-learning models for denoising low-statistics Monte Carlo radiotherapy dose. I am interested in deep learning for medical physics, medical image analysis and AI in healthcare.',
    more: 'I also have a background in biomedical engineering and business management, and I have built and led the technical side of an AI medical platform.',
    // Shown as the large moving line of text between About and Research.
    interests: ['Deep learning for medical physics', 'Medical image analysis', 'AI in healthcare'],
  },

  /* ---------- Research ---------- */
  research: {
    thesis: {
      kind: 'MSc thesis',
      status: 'Completed 2026',
      title: 'Benchmarking 3D Deep Learning Denoisers for Low-Statistics Monte Carlo Radiotherapy Dose',
      where: 'Heidelberg University (thesis research) / University of Milan (degree)',
      // The big numbers. Show only numbers you are sure about.
      stats: [
        { value: 96.61, decimals: 2, suffix: '%', label: 'Gamma pass rate at 1%/1 mm', gauge: true },
        { value: 10, decimals: 0, suffix: '', label: 'Denoising methods benchmarked against high-statistics reference doses', gauge: false },
        { value: 30, decimals: 0, suffix: '', label: 'Head-and-neck patients from TCIA, dataset regenerated with Geant4', gauge: false },
      ],
      // The four steps of the scroll story. The figure next to them changes as the visitor scrolls through.
      did: [
        { label: 'Data', text: 'Regenerated the dataset with Geant4 for 30 head-and-neck patients from TCIA.' },
        { label: 'Models', text: 'Built 3D deep-learning models (U-Net family) in PyTorch to denoise low-history Geant4 Monte Carlo dose distributions.' },
        { label: 'Benchmark', text: 'Benchmarked ten denoising methods against high-statistics reference doses.' },
        { label: 'Evaluation', text: 'Worked on residual learning formulations, loss function design and dose-specific evaluation.' },
      ],
      // Optional list of supervisors. Empty means the "People" block is not shown.
      // Format if you ever want it: { role: 'Supervision', name: '...', place: '...' }
      people: [] as { role: string; name: string; place: string }[],
      publication: 'First-author manuscript in preparation. arXiv preprint planned.',
      // FILL IN when you have real thesis figures: put two images of the same size in "public"
      // and write their file names here, e.g. noisy: 'fig-noisy.png', denoised: 'fig-denoised.png'.
      // While these are empty, the site shows a clearly labeled schematic illustration instead.
      figure: { noisy: '', denoised: '', caption: '' },
    },
    alrnn: {
      kind: "Master's practical / research project",
      title: 'Sparsity mechanisms for almost-linear RNNs (AL-RNN)',
      where: 'Heidelberg University',
      text: 'Studied sparsity mechanisms (L1 regularization variants) for almost-linear recurrent neural networks used to reconstruct dynamical systems (Lorenz-63).',
      finding: 'A full-mode L1 setting outperformed the published baseline in my experiments, while the activated-mode variant collapsed due to capacity limits.',
    },
  },

  /* ---------- Experience ----------
     kind must be one of: 'research', 'teaching', 'product', 'other' (used by the filter buttons). */
  experience: [
    {
      kind: 'teaching',
      when: 'Nov 2026 to present',
      role: 'Adjunct Instructor, Data Science / Computer Science',
      org: 'Schiller International University, Heidelberg',
      text: 'Teaching IT 505 Fundamentals of Database Technologies in the MS Data Science program.',
    },
    {
      kind: 'research',
      when: '',
      role: 'Researcher, medical physics / deep learning',
      org: 'Heidelberg University',
      text: "Master's practical until Feb 2026, then MSc thesis research.",
    },
    {
      kind: 'research',
      when: '',
      role: "Research project (master's practical)",
      org: 'Heidelberg University',
      text: 'Sparsity mechanisms for almost-linear RNNs (AL-RNN).',
    },
    {
      kind: 'product',
      when: 'Until 2025, now board member',
      role: 'Co-founder and CTO',
      org: 'DoctorLine',
      text: "AI-powered medical platform for patients in many languages. Built the platform's technical side, including a patient-facing LLM agent that does intake and triage, calls tools and APIs, and hands off to a doctor.",
    },
    {
      kind: 'other',
      when: 'Oct 2025 to Oct 2026',
      role: 'Student Representative, Teaching Committee',
      org: 'University of Milan',
      text: '',
    },
    {
      kind: 'other',
      when: 'Jul 2023 to Jun 2024',
      role: 'Student Tutor',
      org: 'University of Turin',
      text: 'Responsible for helping all new students solve their problems (not a course tutor).',
    },
    {
      kind: 'other',
      when: 'Mar to May 2022',
      role: 'Manager Assistant',
      org: 'Eurovision Song Contest 2022, Turin',
      text: '',
    },
    {
      kind: 'other',
      when: 'Oct 2017 to Oct 2020',
      role: 'Event Manager',
      org: 'Ajoriart, Iran',
      text: '',
    },
  ],

  /* ---------- Education ---------- */
  education: [
    {
      degree: 'MSc Data Science for Economics and Health',
      school: 'University of Milan, Italy',
      when: 'Completed 2026',
      text: 'Thesis research at Heidelberg University.',
    },
    {
      degree: 'Exchange student',
      school: 'Heidelberg University, Germany',
      when: 'From 2024, again from Oct 2025',
      text: 'Courses included Introduction to Machine Learning and IT Security (held at DKFZ).',
    },
    {
      degree: 'Bachelor in Business Management',
      school: 'University of Turin, Italy',
      when: '', // FILL IN: years
      text: 'With an exchange at Paderborn University, Germany.',
    },
    {
      degree: 'Biomedical Engineering degree (four years)',
      school: 'Iran', // FILL IN: university name
      when: '', // FILL IN: years
      text: '',
    },
  ],

  /* ---------- Skills ---------- */
  skills: [
    { group: 'Programming', items: ['Python', 'R (advanced)', 'SQL', 'PyTorch', 'LaTeX'] },
    { group: 'Deep learning', items: ['3D CNNs / U-Net', 'Residual learning', 'Loss design', 'Model benchmarking'] },
    { group: 'Medical physics', items: ['Monte Carlo dose simulation (Geant4)', 'Radiotherapy dose evaluation (gamma analysis)', 'TCIA data'] },
    { group: 'Machine learning for dynamical systems', items: ['Recurrent neural networks', 'Sparsity regularization'] },
    { group: 'Applied AI', items: ['LLM agents with tool calling (OpenAI GPT)', 'Product development'] },
    { group: 'Statistics', items: ['Statistics and epidemiology (MSc coursework)'] },
    { group: 'Teaching', items: ['Database technologies (MS level)'] },
  ],

  /* steps = how many of the six CEFR steps (A1 A2 B1 B2 C1 C2) are filled. Half steps are allowed. */
  languages: [
    { name: 'Persian', level: 'Native', steps: 6 },
    { name: 'English', level: 'C1 (IELTS 7)', steps: 5 },
    { name: 'Italian', level: 'B1/B2', steps: 3.5 },
    { name: 'German', level: 'A2, learning (target B1 in 2027)', steps: 2 },
  ],

  /* ---------- Projects and activities ---------- */
  projects: [
    { title: 'VISION 2026 Makeathon', where: 'Stuttgart, via IWR Heidelberg', when: 'Oct 2026' },
    { title: 'HealthTech Innovation Program', where: 'ekipa, Gerresheimer challenge, team "Medpreneur"', when: 'Sep to Nov 2023' },
    { title: 'Digital Future Challenge', where: 'ekipa / Initiative D21 / Deloitte Stiftung', when: 'From Oct 2022' },
  ],

  /* ---------- Publications ---------- */
  publications: [
    {
      authors: 'Soltanzadeh P., et al.',
      title: 'Benchmarking 3D Deep Learning Denoisers for Low-Statistics Monte Carlo Radiotherapy Dose.',
      status: 'Manuscript in preparation',
      link: '', // FILL IN: arXiv link when available
    },
  ],

  /* ---------- CV ---------- */
  // FILL IN: put your CV in the "public" folder as cv.pdf, then change '' to 'cv.pdf'.
  cv: { file: '' },

  /* ---------- Contact ---------- */
  contact: {
    // The email is stored in two parts so that spam bots cannot read it from the page source.
    emailUser: 'sam.soltanzadeh.ai',
    emailDomain: 'gmail.com',
    // FILL IN: full links, e.g. 'https://www.linkedin.com/in/your-name'
    links: [
      { label: 'LinkedIn', url: '' },
      { label: 'GitHub', url: '' },
      { label: 'Google Scholar', url: '' },
      { label: 'ORCID', url: '' },
    ],
  },
};

export type Site = typeof site;
