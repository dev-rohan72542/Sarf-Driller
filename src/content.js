/* The Root Foundry — vetted content pack.
   All Arabic forms in this file are hand-checked. Nothing here is generated at runtime. */
(function () {
  'use strict';

  const FATHA = '\u064e';
  const DAMMA = '\u064f';
  const KASRA = '\u0650';
  const SUKUN = '\u0652';
  const SHADDA = '\u0651';
  const SHADDA_FATHA = SHADDA + FATHA;
  const SHADDA_KASRA = SHADDA + KASRA;

  /* A mold is an ordered list of tokens in reading order (right to left).
     Fixed tokens supply affixes. Slot tokens take a root letter (0 = ف, 1 = ع, 2 = ل)
     and attach the listed harakah / shadda to that root letter. */
  const PATTERNS = {
    faail: {
      id: 'faail',
      name: 'فَاعِل',
      form: 'Form I',
      meaning: 'doer',
      longMeaning: 'the doer of the action',
      example: 'كَاتِب',
      exampleGloss: 'writer',
      introShift: 'shift-1',
      tokens: [
        { type: 'slot', index: 0, suffix: FATHA },
        { type: 'fixed', text: 'ا' },
        { type: 'slot', index: 1, suffix: KASRA },
        { type: 'slot', index: 2, suffix: '' },
      ],
    },
    mafal: {
      id: 'mafal',
      name: 'مَفْعَل',
      form: 'Form I',
      meaning: 'place of action',
      longMeaning: 'a place where the action happens',
      example: 'مَكْتَب',
      exampleGloss: 'office / desk',
      introShift: 'shift-1',
      tokens: [
        { type: 'fixed', text: 'مَ' },
        { type: 'slot', index: 0, suffix: SUKUN },
        { type: 'slot', index: 1, suffix: FATHA },
        { type: 'slot', index: 2, suffix: '' },
      ],
    },
    mafool: {
      id: 'mafool',
      name: 'مَفْعُول',
      form: 'Form I',
      meaning: 'one acted upon',
      longMeaning: 'the thing or person that receives the action',
      example: 'مَكْتُوب',
      exampleGloss: 'written',
      introShift: 'shift-1',
      tokens: [
        { type: 'fixed', text: 'مَ' },
        { type: 'slot', index: 0, suffix: SUKUN },
        { type: 'slot', index: 1, suffix: DAMMA },
        { type: 'fixed', text: 'و' },
        { type: 'slot', index: 2, suffix: '' },
      ],
    },
    maf3ala: {
      id: 'maf3ala',
      name: 'مَفْعَلَة',
      form: 'Form I',
      meaning: 'place (with ة)',
      longMeaning: 'a place or institution, marked by the feminine ة ending',
      example: 'مَدْرَسَة',
      exampleGloss: 'school',
      introShift: 'shift-1',
      tokens: [
        { type: 'fixed', text: 'مَ' },
        { type: 'slot', index: 0, suffix: SUKUN },
        { type: 'slot', index: 1, suffix: FATHA },
        { type: 'slot', index: 2, suffix: FATHA },
        { type: 'fixed', text: 'ة' },
      ],
    },
    mufa33il: {
      id: 'mufa33il',
      name: 'مُفَعِّل',
      form: 'Form II',
      meaning: 'Form II doer / causer',
      longMeaning: 'the doer of a Form II verb — often one who causes the action or does it intensively',
      example: 'مُدَرِّس',
      exampleGloss: 'teacher',
      introShift: 'shift-2',
      tokens: [
        { type: 'fixed', text: 'مُ' },
        { type: 'slot', index: 0, suffix: FATHA },
        { type: 'slot', index: 1, suffix: SHADDA_KASRA },
        { type: 'slot', index: 2, suffix: '' },
      ],
    },
    mif3aal: {
      id: 'mif3aal',
      name: 'مِفْعَال',
      form: 'Form I',
      meaning: 'instrument',
      longMeaning: 'the tool or instrument used to do the action',
      example: 'مِفْتَاح',
      exampleGloss: 'key',
      introShift: 'shift-3',
      tokens: [
        { type: 'fixed', text: 'مِ' },
        { type: 'slot', index: 0, suffix: SUKUN },
        { type: 'slot', index: 1, suffix: FATHA },
        { type: 'fixed', text: 'ا' },
        { type: 'slot', index: 2, suffix: '' },
      ],
    },
    ifta3ala: {
      id: 'ifta3ala',
      name: 'اِفْتَعَلَ',
      form: 'Form VIII',
      meaning: 'Form VIII action',
      longMeaning: 'a Form VIII verb — often an action done for oneself, or one that opens or brings together',
      example: 'اِفْتَتَحَ',
      exampleGloss: 'he inaugurated / opened',
      introShift: 'shift-3',
      tokens: [
        { type: 'fixed', text: 'اِ' },
        { type: 'slot', index: 0, suffix: SUKUN },
        { type: 'fixed', text: 'تَ' },
        { type: 'slot', index: 1, suffix: FATHA },
        { type: 'slot', index: 2, suffix: FATHA },
      ],
    },
    istaf3ala: {
      id: 'istaf3ala',
      name: 'اِسْتَفْعَلَ',
      form: 'Form X',
      meaning: 'Form X action',
      longMeaning: 'a Form X verb — to seek, ask for, or do the action thoroughly',
      example: 'اِسْتَعْلَمَ',
      exampleGloss: 'he inquired',
      introShift: 'shift-4',
      tokens: [
        { type: 'fixed', text: 'اِ' },
        { type: 'fixed', text: 'سْ' },
        { type: 'fixed', text: 'تَ' },
        { type: 'slot', index: 0, suffix: SUKUN },
        { type: 'slot', index: 1, suffix: FATHA },
        { type: 'slot', index: 2, suffix: FATHA },
      ],
    },
    fa33aal: {
      id: 'fa33aal',
      name: 'فَعَّال',
      form: 'Form I',
      meaning: 'profession / intensive doer',
      longMeaning: 'a trade, profession, or intensive doer — the shadda makes the action feel repeated or habitual',
      example: 'خَبَّاز',
      exampleGloss: 'baker',
      introShift: 'shift-5',
      tokens: [
        { type: 'slot', index: 0, suffix: FATHA },
        { type: 'slot', index: 1, suffix: SHADDA_FATHA },
        { type: 'fixed', text: 'ا' },
        { type: 'slot', index: 2, suffix: '' },
      ],
    },
    fa3ala: {
      id: 'fa3ala',
      name: 'فَعَلَ',
      form: 'Form I',
      meaning: 'Form I past verb',
      longMeaning: 'a plain Form I past-tense verb — “he did” the core action of the root',
      example: 'كَتَبَ',
      exampleGloss: 'he wrote',
      introShift: 'shift-1',
      tokens: [
        { type: 'slot', index: 0, suffix: FATHA },
        { type: 'slot', index: 1, suffix: FATHA },
        { type: 'slot', index: 2, suffix: FATHA },
      ],
    },
    fa33ala: {
      id: 'fa33ala',
      name: 'فَعَّلَ',
      form: 'Form II',
      meaning: 'Form II past verb',
      longMeaning: 'a Form II past-tense verb — the shadda makes it causative or intensive',
      example: 'دَرَّسَ',
      exampleGloss: 'he taught',
      introShift: 'shift-2',
      tokens: [
        { type: 'slot', index: 0, suffix: FATHA },
        { type: 'slot', index: 1, suffix: SHADDA_FATHA },
        { type: 'slot', index: 2, suffix: FATHA },
      ],
    },
    ifti3aal: {
      id: 'ifti3aal',
      name: 'اِفْتِعَال',
      form: 'Form VIII',
      meaning: 'Form VIII verbal noun',
      longMeaning: 'the verbal noun (masdar) of a Form VIII verb — naming the act or event itself',
      example: 'اِفْتِتَاح',
      exampleGloss: 'opening / inauguration',
      introShift: 'shift-3',
      tokens: [
        { type: 'fixed', text: 'اِ' },
        { type: 'slot', index: 0, suffix: SUKUN },
        { type: 'fixed', text: 'تِ' },
        { type: 'slot', index: 1, suffix: FATHA },
        { type: 'fixed', text: 'ا' },
        { type: 'slot', index: 2, suffix: '' },
      ],
    },
    taf3iil: {
      id: 'taf3iil',
      name: 'تَفْعِيل',
      form: 'Form II',
      meaning: 'Form II verbal noun',
      longMeaning: 'the verbal noun (masdar) of a Form II verb — naming the act of teaching, organizing, or causing',
      example: 'تَعْلِيم',
      exampleGloss: 'education / teaching',
      introShift: 'shift-4',
      tokens: [
        { type: 'fixed', text: 'تَ' },
        { type: 'slot', index: 0, suffix: SUKUN },
        { type: 'slot', index: 1, suffix: KASRA },
        { type: 'fixed', text: 'ي' },
        { type: 'slot', index: 2, suffix: '' },
      ],
    },
  };

  const PATTERN_ORDER = [
    'fa3ala', 'faail', 'mafal', 'mafool', 'maf3ala',
    'fa33ala', 'mufa33il', 'taf3iil',
    'mif3aal', 'ifta3ala', 'ifti3aal',
    'istaf3ala', 'fa33aal',
  ];

  const SHIFTS = [
    {
      id: 'shift-1',
      kind: 'core',
      number: 1,
      title: 'First Spark',
      blurb: 'A cold furnace, one root, and five foundational molds. Wake the foundry with the ك ت ب family across 5 rounds.',
      roots: ['كتب'],
      newPatterns: ['fa3ala', 'faail', 'mafal', 'mafool', 'maf3ala'],
      orderCount: 5,
    },
    {
      id: 'shift-2',
      kind: 'core',
      number: 2,
      title: 'The Lesson Forge',
      blurb: 'Two Form II molds arrive — verb and doer. Mint 5 words for the classroom and the study desk.',
      roots: ['درس'],
      newPatterns: ['fa33ala', 'mufa33il'],
      orderCount: 5,
    },
    {
      id: 'shift-3',
      kind: 'core',
      number: 3,
      title: 'Key & Gate',
      blurb: 'Instruments, Form VIII action, and its verbal noun join the rack. Open the gates across 5 rounds.',
      roots: ['فتح'],
      newPatterns: ['mif3aal', 'ifta3ala', 'ifti3aal'],
      orderCount: 5,
    },
    {
      id: 'shift-4',
      kind: 'core',
      number: 4,
      title: 'The Scholar’s Bench',
      blurb: 'Form X inquiry meets Form II education (تَفْعِيل). Forge 5 words of questions and learning.',
      roots: ['علم'],
      newPatterns: ['istaf3ala', 'taf3iil'],
      orderCount: 5,
    },
    {
      id: 'shift-5',
      kind: 'core',
      number: 5,
      title: 'Word Bazaar',
      blurb: 'The market wants five families: bread, kitchens, factories, sums, and stories. One new mold — فَعَّال — shines twice.',
      roots: ['خبز', 'صنع', 'جمع', 'قرأ', 'طبخ'],
      newPatterns: ['fa33aal'],
      orderCount: 5,
    },
    {
      id: 'twist',
      kind: 'twist',
      number: 6,
      title: 'The Melt',
      blurb: 'Five rounds of hollow, doubled, and defective roots. When letters refuse to sit still, pull أَذِبْ / MELT before you forge.',
      roots: ['قول', 'بيع', 'مدد', 'دعو'],
      newPatterns: [],
      orderCount: 5,
    },
  ];

  const RUSH = {
    id: 'rush',
    kind: 'rush',
    title: 'Rush Hour',
    blurb: 'Sixty seconds. Shuffled orders from every family. Keep the flow alive.',
    seconds: 60,
  };

  const ORDERS = [
    /* ── Shift 1 · First Spark · root ك ت ب ─────────────────────────── */
    {
      id: 's1-writer', shiftId: 'shift-1', root: 'كتب', patternId: 'faail',
      clue: 'a person who writes', gloss: 'writer', icon: 'writer',
      word: 'كَاتِب',
      hint: 'Someone who does the action — look for the plain doer mold.',
      reaction: '“A writer! I’ll take two — one for the desk, one for the road.”',
      distractors: [
        { id: 'mafool', feedback: 'مَفْعُول names the one acted upon — “that which is written” — not the one who writes.' },
        { id: 'mafal', feedback: 'مَفْعَل names a place — “an office” — not a person.' },
      ],
    },
    {
      id: 's1-office', shiftId: 'shift-1', root: 'كتب', patternId: 'mafal',
      clue: 'a place for writing — a desk or office', gloss: 'office / desk', icon: 'desk',
      word: 'مَكْتَب',
      hint: 'A place where writing happens — look for a plain place mold.',
      reaction: '“Perfect for my letters. I’ll set it right by the window.”',
      distractors: [
        { id: 'faail', feedback: 'فَاعِل names the doer — “a writer” — not a place.' },
        { id: 'mafool', feedback: 'مَفْعُول names the thing acted upon — “that which is written” — not a place.' },
      ],
    },
    {
      id: 's1-written', shiftId: 'shift-1', root: 'كتب', patternId: 'mafool',
      clue: 'something that has been written', gloss: 'written', icon: 'scroll',
      word: 'مَكْتُوب',
      hint: 'The thing that receives the action — look for the “acted upon” mold.',
      reaction: '“It’s already written, then! No ink needed — just a good frame.”',
      distractors: [
        { id: 'faail', feedback: 'فَاعِل names the doer — “a writer” — not the thing written.' },
        { id: 'mafal', feedback: 'مَفْعَل names a place for writing, not the written thing itself.' },
      ],
    },
    {
      id: 's1-library', shiftId: 'shift-1', root: 'كتب', patternId: 'maf3ala',
      clue: 'a place full of books — a library or bookshop', gloss: 'library / bookshop', icon: 'library',
      word: 'مَكْتَبَة',
      hint: 'A place, with a feminine ة at the end — look for the place-with-ة mold.',
      reaction: '“A whole library of my own! The shelves will smell of fresh paper.”',
      distractors: [
        { id: 'mafal', feedback: 'مَفْعَل also names a place, but مَكْتَبَة needs the feminine ة of مَفْعَلَة.' },
        { id: 'mafool', feedback: 'مَفْعُول names the thing acted upon — not a building full of books.' },
      ],
    },
    {
      id: 's1-wrote', shiftId: 'shift-1', root: 'كتب', patternId: 'fa3ala',
      clue: 'he wrote — a simple past-tense verb', gloss: 'he wrote', icon: 'writeVerb',
      word: 'كَتَبَ',
      hint: 'Three root letters, each with a fatha — the base Form I past-tense verb.',
      reaction: '“The very first verb in every grammar book! Crisp, pure, and timeless.”',
      distractors: [
        { id: 'faail', feedback: 'فَاعِل builds a noun (“a writer”), not the past-tense verb “he wrote.”' },
        { id: 'mafool', feedback: 'مَفْعُول names what was written — not the action “he wrote.”' },
      ],
    },

    /* ── Shift 2 · The Lesson Forge · root د ر س ─────────────────────── */
    {
      id: 's2-student', shiftId: 'shift-2', root: 'درس', patternId: 'faail',
      clue: 'a person who studies', gloss: 'student / studier', icon: 'student',
      word: 'دَارِس',
      hint: 'A person who does the action — look for the plain doer mold.',
      reaction: '“I’ll study hard — and underline everything twice.”',
      distractors: [
        { id: 'mufa33il', feedback: 'مُفَعِّل is the Form II teacher/causer mold. A student is the plain doer — فَاعِل.' },
        { id: 'mafool', feedback: 'مَفْعُول names the one acted upon — a thing studied, not a person studying.' },
      ],
    },
    {
      id: 's2-teacher', shiftId: 'shift-2', root: 'درس', patternId: 'mufa33il',
      clue: 'a person who teaches', gloss: 'teacher', icon: 'teacher',
      word: 'مُدَرِّس',
      hint: 'A Form II doer — look for the mold with the shadda and kasra.',
      reaction: '“Class is in session! The new mold has a wonderful ring to it.”',
      distractors: [
        { id: 'faail', feedback: 'فَاعِل names a plain doer, but مُدَرِّس uses the Form II mold مُفَعِّل, with its shadda and kasra.' },
        { id: 'maf3ala', feedback: 'مَفْعَلَة names a place — a school — not a person.' },
      ],
    },
    {
      id: 's2-school', shiftId: 'shift-2', root: 'درس', patternId: 'maf3ala',
      clue: 'a place where pupils learn', gloss: 'school', icon: 'school',
      word: 'مَدْرَسَة',
      hint: 'A place of studying, ending in ة — look for the place-with-ة mold.',
      reaction: '“A school! Ring the bell — the pupils are already at the gate.”',
      distractors: [
        { id: 'mafal', feedback: 'مَفْعَل can name a place, but مَدْرَسَة takes the feminine ة of مَفْعَلَة.' },
        { id: 'mufa33il', feedback: 'مُفَعِّل names a person — a teacher — not a place.' },
      ],
    },
    {
      id: 's2-studied', shiftId: 'shift-2', root: 'درس', patternId: 'mafool',
      clue: 'something that has been studied', gloss: 'studied', icon: 'studied',
      word: 'مَدْرُوس',
      hint: 'The thing that receives the action — look for the passive-receiver mold.',
      reaction: '“Thoroughly studied, I can tell. Every page has a neat little tick.”',
      distractors: [
        { id: 'faail', feedback: 'فَاعِل names the doer — a student — not the thing studied.' },
        { id: 'mufa33il', feedback: 'مُفَعِّل names a teacher or causer, not the thing that was studied.' },
      ],
    },
    {
      id: 's2-taught', shiftId: 'shift-2', root: 'درس', patternId: 'fa33ala',
      clue: 'he taught — a Form II past-tense verb', gloss: 'he taught', icon: 'teachVerb',
      word: 'دَرَّسَ',
      hint: 'Double the middle letter with shadda and fatha — the Form II past verb mold.',
      reaction: '“From studying to teaching in one shadda! Now the classroom truly runs.”',
      distractors: [
        { id: 'mufa33il', feedback: 'مُفَعِّل names the person (“teacher”), not the past-tense verb “he taught.”' },
        { id: 'fa3ala', feedback: 'فَعَلَ is Form I (“he studied”); Form II with shadda makes it causative: “he taught.”' },
      ],
    },

    /* ── Shift 3 · Key & Gate · root ف ت ح ────────────────────────────── */
    {
      id: 's3-opener', shiftId: 'shift-3', root: 'فتح', patternId: 'faail',
      clue: 'a person who opens', gloss: 'opener', icon: 'opener',
      word: 'فَاتِح',
      hint: 'A person who opens — look for the plain doer mold.',
      reaction: '“An opener, eh? I know a few locked doors that could use this one.”',
      distractors: [
        { id: 'ifta3ala', feedback: 'اِفْتَعَلَ builds a past-tense verb — “he opened” — not a person.' },
        { id: 'mif3aal', feedback: 'مِفْعَال names an instrument, not a person.' },
      ],
    },
    {
      id: 's3-key', shiftId: 'shift-3', root: 'فتح', patternId: 'mif3aal',
      clue: 'a tool that opens a lock', gloss: 'key', icon: 'key',
      word: 'مِفْتَاح',
      hint: 'A tool that does the action — look for the instrument mold.',
      reaction: '“A key! Every gate in the quarter will know my footsteps now.”',
      distractors: [
        { id: 'mafal', feedback: 'مَفْعَل names a place, not a tool.' },
        { id: 'mafool', feedback: 'مَفْعُول names the thing acted upon — something opened — not the tool that opens it.' },
      ],
    },
    {
      id: 's3-opened', shiftId: 'shift-3', root: 'فتح', patternId: 'mafool',
      clue: 'something that has been opened', gloss: 'opened / open', icon: 'openLock',
      word: 'مَفْتُوح',
      hint: 'The thing that has been opened — look for the acted-upon mold.',
      reaction: '“Wide open! Leave it that way — I like a bit of breeze.”',
      distractors: [
        { id: 'faail', feedback: 'فَاعِل names the opener — a person — not the thing opened.' },
        { id: 'ifta3ala', feedback: 'اِفْتَعَلَ builds a past-tense verb (“he opened”), not the passive result “opened.”' },
      ],
    },
    {
      id: 's3-inaugurated', shiftId: 'shift-3', root: 'فتح', patternId: 'ifta3ala',
      clue: 'he opened or inaugurated something — a past-tense verb', gloss: 'he inaugurated', icon: 'ribbon',
      word: 'اِفْتَتَحَ',
      hint: 'A past-tense Form VIII verb — look for the mold starting اِ…تَ.',
      reaction: '“A ribbon cut and a door thrown wide — consider it officially inaugurated.”',
      distractors: [
        { id: 'faail', feedback: 'فَاعِل makes a noun — “an opener” — not a past-tense verb.' },
        { id: 'mafool', feedback: 'مَفْعُول makes a passive participle — “opened” — not “he inaugurated.”' },
      ],
    },
    {
      id: 's3-opening', shiftId: 'shift-3', root: 'فتح', patternId: 'ifti3aal',
      clue: 'the opening or inauguration ceremony — a Form VIII verbal noun', gloss: 'opening / inauguration', icon: 'opening',
      word: 'اِفْتِتَاح',
      hint: 'Like اِفْتَتَحَ, but stretched with a long alif to name the event — the Form VIII masdar.',
      reaction: '“Sound the brass bell! Every grand market day needs an official opening.”',
      distractors: [
        { id: 'ifta3ala', feedback: 'اِفْتَعَلَ is the past verb (“he inaugurated”), not the event noun “inauguration.”' },
        { id: 'mif3aal', feedback: 'مِفْعَال names a physical tool (“key”), not the act of opening.' },
      ],
    },

    /* ── Shift 4 · The Scholar’s Bench · root ع ل م ───────────────────── */
    {
      id: 's4-scholar', shiftId: 'shift-4', root: 'علم', patternId: 'faail',
      clue: 'a person of knowledge — a scholar', gloss: 'scholar', icon: 'scholar',
      word: 'عَالِم',
      hint: 'A person of knowledge — look for the plain doer mold.',
      reaction: '“A scholar! I shall carry this one carefully — it weighs more than it looks.”',
      distractors: [
        { id: 'istaf3ala', feedback: 'اِسْتَفْعَلَ builds a verb (“he inquired”), not a person.' },
        { id: 'mufa33il', feedback: 'مُفَعِّل is a Form II doer — like a teacher — while عَالِم takes the plain فَاعِل mold.' },
      ],
    },
    {
      id: 's4-teacher', shiftId: 'shift-4', root: 'علم', patternId: 'mufa33il',
      clue: 'a person who teaches', gloss: 'teacher', icon: 'teacher',
      word: 'مُعَلِّم',
      hint: 'A Form II doer, with shadda and kasra — look for مُفَعِّل.',
      reaction: '“The lesson is prepared and the chalk is fresh. A fine teacher.”',
      distractors: [
        { id: 'faail', feedback: 'فَاعِل is a plain doer, but this teacher takes the Form II mold مُفَعِّل, with shadda and kasra.' },
        { id: 'istaf3ala', feedback: 'اِسْتَفْعَلَ builds a verb like “he inquired,” not a person.' },
      ],
    },
    {
      id: 's4-known', shiftId: 'shift-4', root: 'علم', patternId: 'mafool',
      clue: 'something that is known', gloss: 'known', icon: 'known',
      word: 'مَعْلُوم',
      hint: 'The thing that is known — look for the acted-upon mold.',
      reaction: '“Known to all, and now stamped in brass. Just as it should be.”',
      distractors: [
        { id: 'faail', feedback: 'فَاعِل names the knower — a scholar — not the thing known.' },
        { id: 'istaf3ala', feedback: 'اِسْتَفْعَلَ makes a verb (“he inquired”), not the passive result “known.”' },
      ],
    },
    {
      id: 's4-inquired', shiftId: 'shift-4', root: 'علم', patternId: 'istaf3ala',
      clue: 'he asked and sought information — a past-tense verb', gloss: 'he inquired', icon: 'inquire',
      word: 'اِسْتَعْلَمَ',
      hint: 'A Form X verb about seeking information — look for the long اِسْتَ… mold.',
      reaction: '“You inquired, and the answer is yes — beautifully forged.”',
      distractors: [
        { id: 'ifta3ala', feedback: 'اِفْتَعَلَ is Form VIII — close! — but “he inquired” seeks information, so it takes اِسْتَفْعَلَ.' },
        { id: 'mafool', feedback: 'مَفْعُول makes a passive participle (“known”), not a past-tense verb.' },
      ],
    },
    {
      id: 's4-education', shiftId: 'shift-4', root: 'علم', patternId: 'taf3iil',
      clue: 'education or teaching — a Form II verbal noun', gloss: 'education / teaching', icon: 'education',
      word: 'تَعْلِيم',
      hint: 'Starts with تَ and ends with a long ي — the Form II verbal noun (masdar) mold.',
      reaction: '“Education stamped in warm brass — may every shelf carry one.”',
      distractors: [
        { id: 'mufa33il', feedback: 'مُفَعِّل names the person (“teacher”), not the concept “education.”' },
        { id: 'ifti3aal', feedback: 'اِفْتِعَال is the Form VIII verbal noun; “education” takes Form II تَفْعِيل.' },
      ],
    },

    /* ── Shift 5 · Word Bazaar · mixed roots ──────────────────────────── */
    {
      id: 's5-baker', shiftId: 'shift-5', root: 'خبز', patternId: 'fa33aal',
      clue: 'a person whose trade is baking', gloss: 'baker', icon: 'baker',
      word: 'خَبَّاز',
      hint: 'A trade or profession with a shadda — look for the فَعَّال mold.',
      reaction: '“Still warm from the forge! The baker’s trade suits you.”',
      distractors: [
        { id: 'faail', feedback: 'فَاعِل is a plain doer; خَبَّاز uses the shadda-heavy profession mold فَعَّال — the baker’s trade.' },
        { id: 'mufa33il', feedback: 'مُفَعِّل is a Form II doer/causer; a trade like “baker” uses the profession mold فَعَّال.' },
      ],
    },
    {
      id: 's5-factory', shiftId: 'shift-5', root: 'صنع', patternId: 'mafal',
      clue: 'a place where things are made', gloss: 'factory', icon: 'factory',
      word: 'مَصْنَع',
      hint: 'A place of making — look for the plain place mold.',
      reaction: '“A factory! Give me a moment — I’m told the chimneys are magnificent.”',
      distractors: [
        { id: 'maf3ala', feedback: 'مَفْعَلَة is the place-with-ة mold (like a school); مَصْنَع is a plain place noun on مَفْعَل.' },
        { id: 'fa33aal', feedback: 'فَعَّال names a profession — like a baker — not a place.' },
      ],
    },
    {
      id: 's5-total', shiftId: 'shift-5', root: 'جمع', patternId: 'mafool',
      clue: 'a collection, sum, or total', gloss: 'collection / total', icon: 'collection',
      word: 'مَجْمُوع',
      hint: 'The result that is gathered — look for the acted-upon mold.',
      reaction: '“Add it all up and the total is… one excellent word.”',
      distractors: [
        { id: 'mafal', feedback: 'مَفْعَل names a place — not the gathered sum itself.' },
        { id: 'fa33aal', feedback: 'فَعَّال names a profession or intensive doer, not a collection or total.' },
      ],
    },
    {
      id: 's5-reader', shiftId: 'shift-5', root: 'قرأ', patternId: 'faail',
      /* The root is cited قرأ, but the final hamza sits on a ي seat (ئ) after the kasra: قَارِئ. */
      slugLetters: ['ق', 'ر', 'ئ'],
      clue: 'a person who reads', gloss: 'reader', icon: 'reader',
      word: 'قَارِئ',
      hint: 'A person who reads — look for the plain doer mold. (The hamza takes its seat on ئ.)',
      reaction: '“A reader! I’ll take it home before the ink has even cooled.”',
      distractors: [
        { id: 'fa33aal', feedback: 'فَعَّال sounds like a trade or profession, but قَارِئ uses the plain doer mold فَاعِل.' },
        { id: 'mafool', feedback: 'مَفْعُول names what is read — the thing acted upon — not the person reading.' },
      ],
    },
    {
      id: 's5-cook', shiftId: 'shift-5', root: 'طبخ', patternId: 'fa33aal',
      clue: 'a person whose trade is cooking — a chef', gloss: 'cook / chef', icon: 'cook',
      word: 'طَبَّاخ',
      hint: 'Another trade mold with a bold shadda and long alif — just like خَبَّاز.',
      reaction: '“Order up! The whole bazaar smells like cardamom and fresh bread.”',
      distractors: [
        { id: 'faail', feedback: 'فَاعِل is a plain doer; the dedicated profession “chef” takes the shadda mold فَعَّال.' },
        { id: 'mafal', feedback: 'مَفْعَل names a place (like a kitchen, مَطْبَخ), not the cook.' },
      ],
    },

    /* ── Twist Shift · The Melt · weak & doubled roots ────────────────── */
    {
      id: 'twist-said', shiftId: 'twist', root: 'قول', patternId: 'faail',
      clue: 'one who says or speaks', gloss: 'speaker / one who says', icon: 'speaker',
      word: 'قَائِل', naiveWord: 'قَاوِل',
      hint: 'A simple doer noun — but the weak و will need to melt before it can sit still.',
      meltHint: 'The weak و refuses to sit still! Press أَذِبْ / MELT, then pull the forge lever.',
      reaction: '“A speaker! I’ll let this one do the talking.”',
      distractors: [
        { id: 'mafool', feedback: 'مَفْعُول names the thing acted upon or said — not the speaker.' },
        { id: 'maf3ala', feedback: 'مَفْعَلَة names a place — not a person who speaks.' },
      ],
    },
    {
      id: 'twist-sold', shiftId: 'twist', root: 'بيع', patternId: 'mafool',
      clue: 'something that has been sold', gloss: 'sold', icon: 'sold',
      word: 'مَبِيع', naiveWord: 'مَبْيُوع',
      hint: 'A passive receiver — watch the hollow ي melt into place.',
      meltHint: 'The hollow root is still holding its breath! Press أَذِبْ / MELT, then forge.',
      reaction: '“Sold! To the gentleman with the brass scales — a clean deal.”',
      distractors: [
        { id: 'faail', feedback: 'فَاعِل names the seller/doer, not the thing that was sold.' },
        { id: 'mafal', feedback: 'مَفْعَل names a place of selling, not the item sold.' },
      ],
    },
    {
      id: 'twist-extends', shiftId: 'twist', root: 'مدد', patternId: 'faail',
      clue: 'one who extends or stretches something out', gloss: 'one who extends', icon: 'extend',
      word: 'مَادّ', naiveWord: 'مَادِد',
      hint: 'A simple doer noun — the two identical د letters will fuse under the shadda.',
      meltHint: 'Two identical د letters are knocking together! Press أَذِبْ / MELT to fuse them.',
      reaction: '“One who extends — how far can this word stretch? Quite far, it seems.”',
      distractors: [
        { id: 'mufa33il', feedback: 'مُفَعِّل is a Form II doer/causer; this simple doer takes فَاعِل.' },
        { id: 'mafool', feedback: 'مَفْعُول names the thing acted upon — “extended” — not the one who extends.' },
      ],
    },
    {
      id: 'twist-spoken', shiftId: 'twist', root: 'قول', patternId: 'mafool',
      clue: 'something that has been said or spoken', gloss: 'said / spoken', icon: 'spoken',
      word: 'مَقُول', naiveWord: 'مَقْوُول',
      hint: 'The passive receiver mold — watch two و letters collide before you melt one away.',
      meltHint: 'Two و letters cannot crowd together! Press أَذِبْ / MELT to simplify مَقْوُول into مَقُول.',
      reaction: '“Well said — and even cleaner once the spare و melts right out.”',
      distractors: [
        { id: 'faail', feedback: 'فَاعِل names the speaker (قَائِل), not what was spoken.' },
        { id: 'mafal', feedback: 'مَفْعَل names a place or time of speaking, not the spoken word.' },
      ],
    },
    {
      id: 'twist-invited', shiftId: 'twist', root: 'دعو', patternId: 'mafool',
      clue: 'someone who has been invited — a guest', gloss: 'invited / guest', icon: 'invited',
      word: 'مَدْعُوّ', naiveWord: 'مَدْعُوو',
      hint: 'A defective root ending in و inside the passive mold — the two final و letters will fuse.',
      meltHint: 'Two final و letters fuse under one shadda! Press أَذِبْ / MELT to forge مَدْعُوّ.',
      reaction: '“An honored guest! Set an extra brass cup by the hearth.”',
      distractors: [
        { id: 'faail', feedback: 'فَاعِل names the one who invites, not the person invited.' },
        { id: 'maf3ala', feedback: 'مَفْعَلَة names a place or feminine institution, not an invited guest.' },
      ],
    },
  ];

  const TIPS = [
    'A pattern mold tells you what job the word does — doer, place, instrument, or receiver.',
    'The root letters always sit in the same order: first in ف, second in ع, third in ل.',
    'Watch the shadda. In مُفَعِّل and فَعَّال it doubles a letter and changes the whole feel of the word.',
    'Two place molds exist: مَفْعَل and مَفْعَلَة. The second carries a feminine ة.',
    'If a mold is right but the press jams, check that the root letters sit in ف‑ع‑ل order.',
    'A flow streak multiplies every mint. A calm, careful run often beats a hurried one.',
  ];

  window.FOUNDRY_CONTENT = {
    PATTERNS,
    PATTERN_ORDER,
    SHIFTS,
    ORDERS,
    RUSH,
    TIPS,
  };
})();
