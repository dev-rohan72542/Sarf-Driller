/* The Root Foundry — Full Sarf Pattern & Conjugation Chart data.
   Covers:
   1. Forms I–X Matrix (الأَوزان العَشَرَة) across all core verb & participle derivations
      with hand-vetted root packs (ف ع ل template, ك ت ب, ع ل م, ف ت ح, د ر س).
   2. Full 14-Person Conjugation Table (التَّصْرِيف الكَامِل) across Past Active,
      Present Active, Past Passive, Present Passive, and Imperative.
   3. The 6 Classical Form I Doors (الأَبْوَاب السِّتَّة).
   4. Complete Derived Noun Patterns (المُشْتَقَّات) — place/time, instrument,
      intensive/profession, elative, adjective, masdar, and plural molds.
   5. Weak & Geminate Transformation Rules (الإِعْلَال وَالإِدْغَام).

   All Arabic entries are hand-checked and fully vocalized. */
(function () {
  'use strict';

  const MATRIX_COLUMNS = [
    { key: 'past', label: 'Past Active', ar: 'المَاضِي' },
    { key: 'present', label: 'Present Active', ar: 'المُضَارِع' },
    { key: 'imperative', label: 'Imperative', ar: 'الأَمْر' },
    { key: 'masdar', label: 'Verbal Noun', ar: 'المَصْدَر' },
    { key: 'activeParticiple', label: 'Doer (Active)', ar: 'اِسْمُ الفَاعِل' },
    { key: 'passiveParticiple', label: 'Receiver (Passive)', ar: 'اِسْمُ المَفْعُول' },
    { key: 'passivePast', label: 'Past Passive', ar: 'مَاضٍ مَجْهُول' },
    { key: 'passivePresent', label: 'Present Passive', ar: 'مُضَارِع مَجْهُول' },
  ];

  const MATRIX_ROOTS = [
    { id: 'f3l', label: 'ف ع ل', subtitle: 'Pattern template' },
    { id: 'ktb', label: 'ك ت ب', subtitle: 'Writing' },
    { id: '3lm', label: 'ع ل م', subtitle: 'Knowledge' },
    { id: 'ft7', label: 'ف ت ح', subtitle: 'Opening' },
    { id: 'drs', label: 'د ر س', subtitle: 'Studying' },
  ];

  const FORMS_META = [
    { id: 'I', roman: 'Form I', arName: 'الثُّلَاثِيّ المُجَرَّد', nuance: 'Base triliteral action', patternIds: ['fa3ala', 'faail', 'mafool'] },
    { id: 'II', roman: 'Form II', arName: 'فَعَّلَ', nuance: 'Intensive or causative', patternIds: ['fa33ala', 'taf3iil', 'mufa33il'] },
    { id: 'III', roman: 'Form III', arName: 'فَاعَلَ', nuance: 'Associative / done with another', patternIds: [] },
    { id: 'IV', roman: 'Form IV', arName: 'أَفْعَلَ', nuance: 'Causative / transitive', patternIds: [] },
    { id: 'V', roman: 'Form V', arName: 'تَفَعَّلَ', nuance: 'Reflexive of Form II', patternIds: [] },
    { id: 'VI', roman: 'Form VI', arName: 'تَفَاعَلَ', nuance: 'Mutual / reciprocal action', patternIds: [] },
    { id: 'VII', roman: 'Form VII', arName: 'اِنْفَعَلَ', nuance: 'Passive / reflexive (no passive voice)', patternIds: [] },
    { id: 'VIII', roman: 'Form VIII', arName: 'اِفْتَعَلَ', nuance: 'Done for oneself / reflexive', patternIds: ['ifta3ala', 'ifti3aal'] },
    { id: 'IX', roman: 'Form IX', arName: 'اِفْعَلَّ', nuance: 'Colors & bodily states (intransitive)', patternIds: [] },
    { id: 'X', roman: 'Form X', arName: 'اِسْتَفْعَلَ', nuance: 'Seeking, asking for, or deeming', patternIds: ['istaf3ala'] },
  ];

  /* Exact hand-vetted tables. Cells with patternId connect directly to the game's Codex! */
  const FORMS_MATRIX = {
    f3l: {
      I:    { past: { w: 'فَعَلَ', g: 'he did', pid: 'fa3ala' }, present: { w: 'يَفْعَلُ', g: 'he does*' }, imperative: { w: 'اِفْعَلْ', g: 'do!' }, masdar: { w: 'فَعْل', g: 'doing' }, activeParticiple: { w: 'فَاعِل', g: 'doer', pid: 'faail' }, passiveParticiple: { w: 'مَفْعُول', g: 'done / acted upon', pid: 'mafool' }, passivePast: { w: 'فُعِلَ', g: 'it was done' }, passivePresent: { w: 'يُفْعَلُ', g: 'it is done' } },
      II:   { past: { w: 'فَعَّلَ', g: 'he caused / intensified', pid: 'fa33ala' }, present: { w: 'يُفَعِّلُ', g: 'he causes' }, imperative: { w: 'فَعِّلْ', g: 'cause!' }, masdar: { w: 'تَفْعِيل', g: 'causing / making', pid: 'taf3iil' }, activeParticiple: { w: 'مُفَعِّل', g: 'causer / doer', pid: 'mufa33il' }, passiveParticiple: { w: 'مُفَعَّل', g: 'caused / acted on' }, passivePast: { w: 'فُعِّلَ', g: 'it was caused' }, passivePresent: { w: 'يُفَعَّلُ', g: 'it is caused' } },
      III:  { past: { w: 'فَاعَلَ', g: 'he engaged with' }, present: { w: 'يُفَاعِلُ', g: 'he engages with' }, imperative: { w: 'فَاعِلْ', g: 'engage!' }, masdar: { w: 'مُفَاعَلَة', g: 'engaging / فِعَال' }, activeParticiple: { w: 'مُفَاعِل', g: 'participant' }, passiveParticiple: { w: 'مُفَاعَل', g: 'engaged with' }, passivePast: { w: 'فُوعِلَ', g: 'was engaged' }, passivePresent: { w: 'يُفَاعَلُ', g: 'is engaged' } },
      IV:   { past: { w: 'أَفْعَلَ', g: 'he made do' }, present: { w: 'يُفْعِلُ', g: 'he makes do' }, imperative: { w: 'أَفْعِلْ', g: 'make do!' }, masdar: { w: 'إِفْعَال', g: 'causing to do' }, activeParticiple: { w: 'مُفْعِل', g: 'one who makes do' }, passiveParticiple: { w: 'مُفْعَل', g: 'made to do' }, passivePast: { w: 'أُفْعِلَ', g: 'was made' }, passivePresent: { w: 'يُفْعَلُ', g: 'is made' } },
      V:    { past: { w: 'تَفَعَّلَ', g: 'he acted on himself' }, present: { w: 'يَتَفَعَّلُ', g: 'he becomes' }, imperative: { w: 'تَفَعَّلْ', g: 'become!' }, masdar: { w: 'تَفَعُّل', g: 'becoming' }, activeParticiple: { w: 'مُتَفَعِّل', g: 'one becoming' }, passiveParticiple: { w: 'مُتَفَعَّل', g: 'acted upon' }, passivePast: { w: 'تُفُعِّلَ', g: 'was effected' }, passivePresent: { w: 'يُتَفَعَّلُ', g: 'is effected' } },
      VI:   { past: { w: 'تَفَاعَلَ', g: 'they did to each other' }, present: { w: 'يَتَفَاعَلُ', g: 'they interact' }, imperative: { w: 'تَفَاعَلْ', g: 'interact!' }, masdar: { w: 'تَفَاعُل', g: 'mutual action' }, activeParticiple: { w: 'مُتَفَاعِل', g: 'interacting' }, passiveParticiple: { w: 'مُتَفَاعَل', g: 'interacted with' }, passivePast: { w: 'تُفُوعِلَ', g: 'was reciprocated' }, passivePresent: { w: 'يُتَفَاعَلُ', g: 'is reciprocated' } },
      VII:  { past: { w: 'اِنْفَعَلَ', g: 'it became done' }, present: { w: 'يَنْفَعِلُ', g: 'it becomes done' }, imperative: { w: 'اِنْفَعِلْ', g: 'yield / react!' }, masdar: { w: 'اِنْفِعَال', g: 'reaction / being done' }, activeParticiple: { w: 'مُنْفَعِل', g: 'affected / reacting' }, passiveParticiple: null, passivePast: null, passivePresent: null },
      VIII: { past: { w: 'اِفْتَعَلَ', g: 'he did for himself', pid: 'ifta3ala' }, present: { w: 'يَفْتَعِلُ', g: 'he does for himself' }, imperative: { w: 'اِفْتَعِلْ', g: 'do for yourself!' }, masdar: { w: 'اِفْتِعَال', g: 'reflexive action', pid: 'ifti3aal' }, activeParticiple: { w: 'مُفْتَعِل', g: 'doer (VIII)' }, passiveParticiple: { w: 'مُفْتَعَل', g: 'acted on (VIII)' }, passivePast: { w: 'اُفْتُعِلَ', g: 'was done (VIII)' }, passivePresent: { w: 'يُفْتَعَلُ', g: 'is done (VIII)' } },
      IX:   { past: { w: 'اِفْعَلَّ', g: 'it turned [color]' }, present: { w: 'يَفْعَلُّ', g: 'it turns [color]' }, imperative: { w: 'اِفْعَلَّ', g: 'turn [color]!' }, masdar: { w: 'اِفْعِلَال', g: 'turning [color]' }, activeParticiple: { w: 'مُفْعَلّ', g: 'having [color]' }, passiveParticiple: null, passivePast: null, passivePresent: null },
      X:    { past: { w: 'اِسْتَفْعَلَ', g: 'he sought / asked for', pid: 'istaf3ala' }, present: { w: 'يَسْتَفْعِلُ', g: 'he seeks' }, imperative: { w: 'اِسْتَفْعِلْ', g: 'seek!' }, masdar: { w: 'اِسْتِفْعَال', g: 'seeking / asking' }, activeParticiple: { w: 'مُسْتَفْعِل', g: 'seeker (X)' }, passiveParticiple: { w: 'مُسْتَفْعَل', g: 'sought (X)' }, passivePast: { w: 'اُسْتُفْعِلَ', g: 'was sought' }, passivePresent: { w: 'يُسْتَفْعَلُ', g: 'is sought' } },
    },
    ktb: {
      I:    { past: { w: 'كَتَبَ', g: 'he wrote', pid: 'fa3ala' }, present: { w: 'يَكْتُبُ', g: 'he writes' }, imperative: { w: 'اُكْتُبْ', g: 'write!' }, masdar: { w: 'كِتَابَة', g: 'writing' }, activeParticiple: { w: 'كَاتِب', g: 'writer', pid: 'faail' }, passiveParticiple: { w: 'مَكْتُوب', g: 'written', pid: 'mafool' }, passivePast: { w: 'كُتِبَ', g: 'it was written' }, passivePresent: { w: 'يُكْتَبُ', g: 'it is written' } },
      II:   { past: { w: 'كَتَّبَ', g: 'he had someone write' }, present: { w: 'يُكَتِّبُ', g: 'he dictates / makes write' }, imperative: { w: 'كَتِّبْ', g: 'make write!' }, masdar: { w: 'تَكْتِيب', g: 'dictating / organizing' }, activeParticiple: { w: 'مُكَتِّب', g: 'dictator / scribe-master' }, passiveParticiple: { w: 'مُكَتَّب', g: 'dictated' }, passivePast: { w: 'كُتِّبَ', g: 'was dictated' }, passivePresent: { w: 'يُكَتَّبُ', g: 'is dictated' } },
      III:  { past: { w: 'كَاتَبَ', g: 'he corresponded with' }, present: { w: 'يُكَاتِبُ', g: 'he corresponds' }, imperative: { w: 'كَاتِبْ', g: 'correspond!' }, masdar: { w: 'مُكَاتَبَة', g: 'correspondence' }, activeParticiple: { w: 'مُكَاتِب', g: 'correspondent' }, passiveParticiple: { w: 'مُكَاتَب', g: 'addressed by letter' }, passivePast: { w: 'كُوتِبَ', g: 'was written to' }, passivePresent: { w: 'يُكَاتَبُ', g: 'is written to' } },
      IV:   { past: { w: 'أَكْتَبَ', g: 'he taught to write / dictated' }, present: { w: 'يُكْتِبُ', g: 'he dictates' }, imperative: { w: 'أَكْتِبْ', g: 'dictate!' }, masdar: { w: 'إِكْتَاب', g: 'dictation' }, activeParticiple: { w: 'مُكْتِب', g: 'one dictating' }, passiveParticiple: { w: 'مُكْتَب', g: 'dictated' }, passivePast: { w: 'أُكْتِبَ', g: 'was dictated' }, passivePresent: { w: 'يُكْتَبُ', g: 'is dictated' } },
      V:    { past: null, present: null, imperative: null, masdar: null, activeParticiple: null, passiveParticiple: null, passivePast: null, passivePresent: null },
      VI:   { past: { w: 'تَكَاتَبَ', g: 'they wrote each other' }, present: { w: 'يَتَكَاتَبُ', g: 'they correspond' }, imperative: { w: 'تَكَاتَبُوا', g: 'write each other!' }, masdar: { w: 'تَكَاتُب', g: 'mutual correspondence' }, activeParticiple: { w: 'مُتَكَاتِب', g: 'corresponding' }, passiveParticiple: null, passivePast: null, passivePresent: null },
      VII:  { past: { w: 'اِنْكَتَبَ', g: 'it was registered (rare)' }, present: { w: 'يَنْكَتِبُ', g: 'gets written' }, imperative: null, masdar: { w: 'اِنْكِتَاب', g: 'being written' }, activeParticiple: { w: 'مُنْكَتِب', g: 'registered' }, passiveParticiple: null, passivePast: null, passivePresent: null },
      VIII: { past: { w: 'اِكْتَتَبَ', g: 'he subscribed / copied' }, present: { w: 'يَكْتَتِبُ', g: 'he subscribes' }, imperative: { w: 'اِكْتَتِبْ', g: 'subscribe!' }, masdar: { w: 'اِكْتِتَاب', g: 'subscription / enrollment' }, activeParticiple: { w: 'مُكْتَتِب', g: 'subscriber' }, passiveParticiple: { w: 'مُكْتَتَب', g: 'subscribed' }, passivePast: { w: 'اُكْتُتِبَ', g: 'was subscribed' }, passivePresent: { w: 'يُكْتَتَبُ', g: 'is subscribed' } },
      IX:   { past: null, present: null, imperative: null, masdar: null, activeParticiple: null, passiveParticiple: null, passivePast: null, passivePresent: null },
      X:    { past: { w: 'اِسْتَكْتَبَ', g: 'he asked to write' }, present: { w: 'يَسْتَكْتِبُ', g: 'he asks to write' }, imperative: { w: 'اِسْتَكْتِبْ', g: 'ask to write!' }, masdar: { w: 'اِسْتِكْتَاب', g: 'requesting writing' }, activeParticiple: { w: 'مُسْتَكْتِب', g: 'one requesting writing' }, passiveParticiple: { w: 'مُسْتَكْتَب', g: 'asked to write' }, passivePast: { w: 'اُسْتُكْتِبَ', g: 'was asked to write' }, passivePresent: { w: 'يُسْتَكْتَبُ', g: 'is asked to write' } },
    },
    '3lm': {
      I:    { past: { w: 'عَلِمَ', g: 'he knew' }, present: { w: 'يَعْلَمُ', g: 'he knows' }, imperative: { w: 'اِعْلَمْ', g: 'know!' }, masdar: { w: 'عِلْم', g: 'knowledge / science' }, activeParticiple: { w: 'عَالِم', g: 'scholar', pid: 'faail' }, passiveParticiple: { w: 'مَعْلُوم', g: 'known', pid: 'mafool' }, passivePast: { w: 'عُلِمَ', g: 'it was known' }, passivePresent: { w: 'يُعْلَمُ', g: 'it is known' } },
      II:   { past: { w: 'عَلَّمَ', g: 'he taught' }, present: { w: 'يُعَلِّمُ', g: 'he teaches' }, imperative: { w: 'عَلِّمْ', g: 'teach!' }, masdar: { w: 'تَعْلِيم', g: 'education / teaching', pid: 'taf3iil' }, activeParticiple: { w: 'مُعَلِّم', g: 'teacher', pid: 'mufa33il' }, passiveParticiple: { w: 'مُعَلَّم', g: 'taught / marked' }, passivePast: { w: 'عُلِّمَ', g: 'was taught' }, passivePresent: { w: 'يُعَلَّمُ', g: 'is taught' } },
      III:  { past: { w: 'عَالَمَ', g: 'rare / classical' }, present: null, imperative: null, masdar: null, activeParticiple: null, passiveParticiple: null, passivePast: null, passivePresent: null },
      IV:   { past: { w: 'أَعْلَمَ', g: 'he informed' }, present: { w: 'يُعْلِمُ', g: 'he informs' }, imperative: { w: 'أَعْلِمْ', g: 'inform!' }, masdar: { w: 'إِعْلَام', g: 'informing / media' }, activeParticiple: { w: 'مُعْلِم', g: 'informer / announcer' }, passiveParticiple: { w: 'مُعْلَم', g: 'informed' }, passivePast: { w: 'أُعْلِمَ', g: 'was informed' }, passivePresent: { w: 'يُعْلَمُ', g: 'is informed' } },
      V:    { past: { w: 'تَعَلَّمَ', g: 'he learned' }, present: { w: 'يَتَعَلَّمُ', g: 'he learns' }, imperative: { w: 'تَعَلَّمْ', g: 'learn!' }, masdar: { w: 'تَعَلُّم', g: 'learning' }, activeParticiple: { w: 'مُتَعَلِّم', g: 'learner' }, passiveParticiple: { w: 'مُتَعَلَّم', g: 'learned thing' }, passivePast: { w: 'تُعُلِّمَ', g: 'was learned' }, passivePresent: { w: 'يُتَعَلَّمُ', g: 'is learned' } },
      VI:   { past: { w: 'تَعَالَمَ', g: 'he pretended to know' }, present: { w: 'يَتَعَالَمُ', g: 'feigns knowledge' }, imperative: null, masdar: { w: 'تَعَالُم', g: 'feigned learning' }, activeParticiple: { w: 'مُتَعَالِم', g: 'know-it-all' }, passiveParticiple: null, passivePast: null, passivePresent: null },
      VII:  { past: null, present: null, imperative: null, masdar: null, activeParticiple: null, passiveParticiple: null, passivePast: null, passivePresent: null },
      VIII: { past: { w: 'اِعْتَلَمَ', g: 'rare / classical' }, present: null, imperative: null, masdar: null, activeParticiple: null, passiveParticiple: null, passivePast: null, passivePresent: null },
      IX:   { past: null, present: null, imperative: null, masdar: null, activeParticiple: null, passiveParticiple: null, passivePast: null, passivePresent: null },
      X:    { past: { w: 'اِسْتَعْلَمَ', g: 'he inquired', pid: 'istaf3ala' }, present: { w: 'يَسْتَعْلِمُ', g: 'he inquires' }, imperative: { w: 'اِسْتَعْلِمْ', g: 'inquire!' }, masdar: { w: 'اِسْتِعْلَام', g: 'inquiry / information' }, activeParticiple: { w: 'مُسْتَعْلِم', g: 'inquirer' }, passiveParticiple: { w: 'مُسْتَعْلَم', g: 'inquired about' }, passivePast: { w: 'اُسْتُعْلِمَ', g: 'was inquired' }, passivePresent: { w: 'يُسْتَعْلَمُ', g: 'is inquired' } },
    },
    ft7: {
      I:    { past: { w: 'فَتَحَ', g: 'he opened' }, present: { w: 'يَفْتَحُ', g: 'he opens' }, imperative: { w: 'اِفْتَحْ', g: 'open!' }, masdar: { w: 'فَتْح', g: 'opening / victory' }, activeParticiple: { w: 'فَاتِح', g: 'opener', pid: 'faail' }, passiveParticiple: { w: 'مَفْتُوح', g: 'opened', pid: 'mafool' }, passivePast: { w: 'فُتِحَ', g: 'it was opened' }, passivePresent: { w: 'يُفْتَحُ', g: 'it is opened' } },
      II:   { past: { w: 'فَتَّحَ', g: 'he opened wide / repeatedly' }, present: { w: 'يُفَتِّحُ', g: 'he opens wide' }, imperative: { w: 'فَتِّحْ', g: 'open wide!' }, masdar: { w: 'تَفْتِيح', g: 'opening / lightening' }, activeParticiple: { w: 'مُفَتِّح', g: 'opener (intensive)' }, passiveParticiple: { w: 'مُفَتَّح', g: 'opened wide' }, passivePast: { w: 'فُتِّحَ', g: 'was opened wide' }, passivePresent: { w: 'يُفَتَّحُ', g: 'is opened wide' } },
      III:  { past: { w: 'فَاتَحَ', g: 'he broached a topic with' }, present: { w: 'يُفَاتِحُ', g: 'he opens a discussion' }, imperative: { w: 'فَاتِحْ', g: 'broach with!' }, masdar: { w: 'مُفَاتَحَة', g: 'broaching a topic' }, activeParticiple: { w: 'مُفَاتِح', g: 'initiator of talk' }, passiveParticiple: { w: 'مُفَاتَح', g: 'approached' }, passivePast: { w: 'فُوتِحَ', g: 'was approached' }, passivePresent: { w: 'يُفَاتَحُ', g: 'is approached' } },
      IV:   { past: null, present: null, imperative: null, masdar: null, activeParticiple: null, passiveParticiple: null, passivePast: null, passivePresent: null },
      V:    { past: { w: 'تَفَتَّحَ', g: 'it blossomed / opened up' }, present: { w: 'يَتَفَتَّحُ', g: 'it blossoms' }, imperative: { w: 'تَفَتَّحْ', g: 'open up!' }, masdar: { w: 'تَفَتُّح', g: 'blossoming / openness' }, activeParticiple: { w: 'مُتَفَتِّح', g: 'open-minded / blooming' }, passiveParticiple: null, passivePast: null, passivePresent: null },
      VI:   { past: null, present: null, imperative: null, masdar: null, activeParticiple: null, passiveParticiple: null, passivePast: null, passivePresent: null },
      VII:  { past: { w: 'اِنْفَتَحَ', g: 'it opened by itself' }, present: { w: 'يَنْفَتِحُ', g: 'it opens up' }, imperative: { w: 'اِنْفَتِحْ', g: 'open up!' }, masdar: { w: 'اِنْفِتَاح', g: 'openness / opening' }, activeParticiple: { w: 'مُنْفَتِح', g: 'open / receptive' }, passiveParticiple: null, passivePast: null, passivePresent: null },
      VIII: { past: { w: 'اِفْتَتَحَ', g: 'he inaugurated', pid: 'ifta3ala' }, present: { w: 'يَفْتَتِحُ', g: 'he inaugurates' }, imperative: { w: 'اِفْتَتِحْ', g: 'inaugurate!' }, masdar: { w: 'اِفْتِتَاح', g: 'inauguration', pid: 'ifti3aal' }, activeParticiple: { w: 'مُفْتَتِح', g: 'inaugurator' }, passiveParticiple: { w: 'مُفْتَتَح', g: 'inaugurated' }, passivePast: { w: 'اُفْتُتِحَ', g: 'was inaugurated' }, passivePresent: { w: 'يُفْتَتَحُ', g: 'is inaugurated' } },
      IX:   { past: null, present: null, imperative: null, masdar: null, activeParticiple: null, passiveParticiple: null, passivePast: null, passivePresent: null },
      X:    { past: { w: 'اِسْتَفْتَحَ', g: 'he opened / sought victory' }, present: { w: 'يَسْتَفْتِحُ', g: 'he begins with' }, imperative: { w: 'اِسْتَفْتِحْ', g: 'begin!' }, masdar: { w: 'اِسْتِفْتَاح', g: 'opening invocation' }, activeParticiple: { w: 'مُسْتَفْتِح', g: 'one opening' }, passiveParticiple: { w: 'مُسْتَفْتَح', g: 'opened with' }, passivePast: { w: 'اُسْتُفْتِحَ', g: 'was opened' }, passivePresent: { w: 'يُسْتَفْتَحُ', g: 'is opened' } },
    },
    drs: {
      I:    { past: { w: 'دَرَسَ', g: 'he studied' }, present: { w: 'يَدْرُسُ', g: 'he studies' }, imperative: { w: 'اُدْرُسْ', g: 'study!' }, masdar: { w: 'دِرَاسَة', g: 'study / studying' }, activeParticiple: { w: 'دَارِس', g: 'student', pid: 'faail' }, passiveParticiple: { w: 'مَدْرُوس', g: 'studied', pid: 'mafool' }, passivePast: { w: 'دُرِسَ', g: 'it was studied' }, passivePresent: { w: 'يُدْرَسُ', g: 'it is studied' } },
      II:   { past: { w: 'دَرَّسَ', g: 'he taught', pid: 'fa33ala' }, present: { w: 'يُدَرِّسُ', g: 'he teaches' }, imperative: { w: 'دَرِّسْ', g: 'teach!' }, masdar: { w: 'تَدْرِيس', g: 'teaching / instruction', pid: 'taf3iil' }, activeParticiple: { w: 'مُدَرِّس', g: 'teacher', pid: 'mufa33il' }, passiveParticiple: { w: 'مُدَرَّس', g: 'taught (subject)' }, passivePast: { w: 'دُرِّسَ', g: 'was taught' }, passivePresent: { w: 'يُدَرَّسُ', g: 'is taught' } },
      III:  { past: { w: 'دَارَسَ', g: 'he studied together with' }, present: { w: 'يُدَارِسُ', g: 'he co-studies' }, imperative: { w: 'دَارِسْ', g: 'study with!' }, masdar: { w: 'مُدَارَسَة', g: 'joint study' }, activeParticiple: { w: 'مُدَارِس', g: 'study partner' }, passiveParticiple: { w: 'مُدَارَس', g: 'co-studied' }, passivePast: { w: 'دُورِسَ', g: 'was studied jointly' }, passivePresent: { w: 'يُدَارَسُ', g: 'is studied jointly' } },
      IV:   { past: null, present: null, imperative: null, masdar: null, activeParticiple: null, passiveParticiple: null, passivePast: null, passivePresent: null },
      V:    { past: null, present: null, imperative: null, masdar: null, activeParticiple: null, passiveParticiple: null, passivePast: null, passivePresent: null },
      VI:   { past: { w: 'تَدَارَسَ', g: 'they studied together' }, present: { w: 'يَتَدَارَسُ', g: 'they review together' }, imperative: { w: 'تَدَارَسُوا', g: 'review together!' }, masdar: { w: 'تَدَارُس', g: 'mutual study' }, activeParticiple: { w: 'مُتَدَارِس', g: 'studying together' }, passiveParticiple: null, passivePast: null, passivePresent: null },
      VII:  { past: { w: 'اِنْدَرَسَ', g: 'it faded / was erased' }, present: { w: 'يَنْدَرِسُ', g: 'it fades away' }, imperative: null, masdar: { w: 'اِنْدِرَاس', g: 'fading / effacement' }, activeParticiple: { w: 'مُنْدَرِس', g: 'extinct / faded' }, passiveParticiple: null, passivePast: null, passivePresent: null },
      VIII: { past: null, present: null, imperative: null, masdar: null, activeParticiple: null, passiveParticiple: null, passivePast: null, passivePresent: null },
      IX:   { past: null, present: null, imperative: null, masdar: null, activeParticiple: null, passiveParticiple: null, passivePast: null, passivePresent: null },
      X:    { past: null, present: null, imperative: null, masdar: null, activeParticiple: null, passiveParticiple: null, passivePast: null, passivePresent: null },
    },
  };

  /* ── Full 14-Person Conjugation (التَّصْرِيف الكَامِل) ───────────────── */
  const PRONOUNS = [
    { key: '3ms', ar: 'هُوَ', en: 'he', group: '3rd Person · الغَائِب' },
    { key: '3md', ar: 'هُمَا (م)', en: 'they (2m)', group: '3rd Person · الغَائِب' },
    { key: '3mp', ar: 'هُمْ', en: 'they (m)', group: '3rd Person · الغَائِب' },
    { key: '3fs', ar: 'هِيَ', en: 'she', group: '3rd Person · الغَائِب' },
    { key: '3fd', ar: 'هُمَا (مؤ)', en: 'they (2f)', group: '3rd Person · الغَائِب' },
    { key: '3fp', ar: 'هُنَّ', en: 'they (f)', group: '3rd Person · الغَائِب' },
    { key: '2ms', ar: 'أَنْتَ', en: 'you (m)', group: '2nd Person · المُخَاطَب' },
    { key: '2md', ar: 'أَنْتُمَا (م)', en: 'you (2m)', group: '2nd Person · المُخَاطَب' },
    { key: '2mp', ar: 'أَنْتُمْ', en: 'you (m.pl)', group: '2nd Person · المُخَاطَب' },
    { key: '2fs', ar: 'أَنْتِ', en: 'you (f)', group: '2nd Person · المُخَاطَب' },
    { key: '2fd', ar: 'أَنْتُمَا (مؤ)', en: 'you (2f)', group: '2nd Person · المُخَاطَب' },
    { key: '2fp', ar: 'أَنْتُنَّ', en: 'you (f.pl)', group: '2nd Person · المُخَاطَب' },
    { key: '1s',  ar: 'أَنَا', en: 'I', group: '1st Person · المُتَكَلِّم' },
    { key: '1p',  ar: 'نَحْنُ', en: 'we', group: '1st Person · المُتَكَلِّم' },
  ];

  const CONJ_COLUMNS = [
    { key: 'past', label: 'Past Active', ar: 'المَاضِي' },
    { key: 'present', label: 'Present Active', ar: 'المُضَارِع' },
    { key: 'passivePast', label: 'Past Passive', ar: 'مَاضٍ مَجْهُول' },
    { key: 'passivePresent', label: 'Present Passive', ar: 'مُضَارِع مَجْهُول' },
    { key: 'imperative', label: 'Imperative', ar: 'الأَمْر' },
  ];

  /* Exact 14-row tables for each root (Door vowel clearly noted). */
  const CONJ_ROOTS = [
    { id: 'f3l', label: 'ف ع ل', subtitle: 'فَعَلَ / يَفْعُلُ (Door 1)' },
    { id: 'ktb', label: 'ك ت ب', subtitle: 'كَتَبَ / يَكْتُبُ (Door 1)' },
    { id: 'ft7', label: 'ف ت ح', subtitle: 'فَتَحَ / يَفْتَحُ (Door 3)' },
    { id: '3lm', label: 'ع ل م', subtitle: 'عَلِمَ / يَعْلَمُ (Door 4)' },
    { id: 'drs', label: 'د ر س', subtitle: 'دَرَسَ / يَدْرُسُ (Door 1)' },
  ];

  /* Compact builder for exact regular triliteral Form I conjugation (100% deterministic
     ONLY for verified sound roots whose past/present/imperative stems are explicitly given). */
  function buildSound14(p1, p2, m2, c1, c2, c3, presVow, impPre, label) {
    const F = '\u064e', D = '\u064f', K = '\u0650', S = '\u0652';
    const pastBase = c1 + F + c2 + p2 + c3;          // e.g. كَتَبَ / عَلِم
    const pastStem = pastBase;                        // ends on 3rd radical bare
    const presStem = c1 + S + c2 + presVow + c3;      // e.g. كْتُب / عْلَم
    const passPastStem = c1 + D + c2 + K + c3;        // e.g. كُتِب
    const passPresStem = c1 + S + c2 + F + c3;        // e.g. كْتَب
    const impStem = impPre + c1 + S + c2 + presVow + c3; // e.g. اُكْتُب
    return {
      '3ms': { past: pastStem + F,       present: 'يَ' + presStem + D,      passivePast: passPastStem + F,       passivePresent: 'يُ' + passPresStem + D,      imperative: null },
      '3md': { past: pastStem + F + 'ا', present: 'يَ' + presStem + F + 'انِ', passivePast: passPastStem + F + 'ا', passivePresent: 'يُ' + passPresStem + F + 'انِ', imperative: null },
      '3mp': { past: pastStem + D + 'وا', present: 'يَ' + presStem + D + 'ونَ', passivePast: passPastStem + D + 'وا', passivePresent: 'يُ' + passPresStem + D + 'ونَ', imperative: null },
      '3fs': { past: pastStem + F + 'تْ', present: 'تَ' + presStem + D,     passivePast: passPastStem + F + 'تْ', passivePresent: 'تُ' + passPresStem + D,     imperative: null },
      '3fd': { past: pastStem + F + 'تَا', present: 'تَ' + presStem + F + 'انِ', passivePast: passPastStem + F + 'تَا', passivePresent: 'تُ' + passPresStem + F + 'انِ', imperative: null },
      '3fp': { past: pastStem + S + 'نَ', present: 'يَ' + presStem + S + 'نَ', passivePast: passPastStem + S + 'نَ', passivePresent: 'يُ' + passPresStem + S + 'نَ', imperative: null },
      '2ms': { past: pastStem + S + 'تَ', present: 'تَ' + presStem + D,     passivePast: passPastStem + S + 'تَ', passivePresent: 'تُ' + passPresStem + D,     imperative: impStem + S },
      '2md': { past: pastStem + S + 'تُمَا', present: 'تَ' + presStem + F + 'انِ', passivePast: passPastStem + S + 'تُمَا', passivePresent: 'تُ' + passPresStem + F + 'انِ', imperative: impStem + F + 'ا' },
      '2mp': { past: pastStem + S + 'تُمْ', present: 'تَ' + presStem + D + 'ونَ', passivePast: passPastStem + S + 'تُمْ', passivePresent: 'تُ' + passPresStem + D + 'ونَ', imperative: impStem + D + 'وا' },
      '2fs': { past: pastStem + S + 'تِ', present: 'تَ' + presStem + K + 'ينَ', passivePast: passPastStem + S + 'تِ', passivePresent: 'تُ' + passPresStem + K + 'ينَ', imperative: impStem + K + 'ي' },
      '2fd': { past: pastStem + S + 'تُمَا', present: 'تَ' + presStem + F + 'انِ', passivePast: passPastStem + S + 'تُمَا', passivePresent: 'تُ' + passPresStem + F + 'انِ', imperative: impStem + F + 'ا' },
      '2fp': { past: pastStem + S + 'تُنَّ', present: 'تَ' + presStem + S + 'نَ', passivePast: passPastStem + S + 'تُنَّ', passivePresent: 'تُ' + passPresStem + S + 'نَ', imperative: impStem + S + 'نَ' },
      '1s':  { past: pastStem + S + 'تُ', present: 'أَ' + presStem + D,     passivePast: passPastStem + S + 'تُ', passivePresent: 'أُ' + passPresStem + D,     imperative: null },
      '1p':  { past: pastStem + S + 'نَا', present: 'نَ' + presStem + D,    passivePast: passPastStem + S + 'نَا', passivePresent: 'نُ' + passPresStem + D,    imperative: null },
    };
  }

  const CONJUGATIONS = {
    f3l: buildSound14('\u064e', '\u064e', '', 'ف', 'ع', 'ل', '\u064f', 'اُ'),
    ktb: buildSound14('\u064e', '\u064e', '', 'ك', 'ت', 'ب', '\u064f', 'اُ'),
    ft7: buildSound14('\u064e', '\u064e', '', 'ف', 'ت', 'ح', '\u064e', 'اِ'),
    '3lm': buildSound14('\u064e', '\u0650', '', 'ع', 'ل', 'م', '\u064e', 'اِ'),
    drs: buildSound14('\u064e', '\u064e', '', 'د', 'ر', 'س', '\u064f', 'اُ'),
  };

  /* ── The 6 Classical Form I Doors (الأَبْوَاب السِّتَّة) ───────────── */
  const FORM_I_DOORS = [
    { num: 1, name: 'بَابُ نَصَرَ', vowels: 'Fatha → Damma', pattern: 'فَعَلَ / يَفْعُلُ', imperative: 'اُفْعُلْ', example: 'كَتَبَ / يَكْتُبُ', ex2: 'نَصَرَ / يَنْصُرُ', gloss: 'he wrote · he helped', freq: 'Very common' },
    { num: 2, name: 'بَابُ ضَرَبَ', vowels: 'Fatha → Kasra', pattern: 'فَعَلَ / يَفْعِلُ', imperative: 'اِفْعِلْ', example: 'جَلَسَ / يَجْلِسُ', ex2: 'ضَرَبَ / يَضْرِبُ', gloss: 'he sat · he struck', freq: 'Very common' },
    { num: 3, name: 'بَابُ فَتَحَ', vowels: 'Fatha → Fatha', pattern: 'فَعَلَ / يَفْعَلُ', imperative: 'اِفْعَلْ', example: 'فَتَحَ / يَفْتَحُ', ex2: 'ذَهَبَ / يَذْهَبُ', gloss: 'he opened · he went', freq: 'Common (throat letters)' },
    { num: 4, name: 'بَابُ عَلِمَ', vowels: 'Kasra → Fatha', pattern: 'فَعِلَ / يَفْعَلُ', imperative: 'اِفْعَلْ', example: 'عَلِمَ / يَعْلَمُ', ex2: 'سَمِعَ / يَسْمَعُ', gloss: 'he knew · he heard', freq: 'Very common (states)' },
    { num: 5, name: 'بَابُ كَرُمَ', vowels: 'Damma → Damma', pattern: 'فَعُلَ / يَفْعُلُ', imperative: 'اُفْعُلْ', example: 'كَرُمَ / يَكْرُمُ', ex2: 'حَسُنَ / يَحْسُنُ', gloss: 'he was noble · good', freq: 'Stative qualities' },
    { num: 6, name: 'بَابُ حَسِبَ', vowels: 'Kasra → Kasra', pattern: 'فَعِلَ / يَفْعِلُ', imperative: 'اِفْعِلْ', example: 'حَسِبَ / يَحْسِبُ', ex2: 'وَرِثَ / يَرِثُ', gloss: 'he reckoned · inherited', freq: 'Rare' },
  ];

  /* ── Derived Noun & Essential Sarf Patterns (المُشْتَقَّات) ────────── */
  const DERIVED_NOUNS = [
    { category: 'Place & Time · اِسْمُ المَكَان وَالزَّمَان', pattern: 'مَفْعَل', role: 'Place / time of action', example: 'مَكْتَب / مَصْنَع', gloss: 'office / factory', pid: 'mafal' },
    { category: 'Place & Time · اِسْمُ المَكَان وَالزَّمَان', pattern: 'مَفْعَلَة', role: 'Place / institution (fem. ة)', example: 'مَكْتَبَة / مَدْرَسَة', gloss: 'library / school', pid: 'maf3ala' },
    { category: 'Place & Time · اِسْمُ المَكَان وَالزَّمَان', pattern: 'مَفْعِل', role: 'Place / time (kasra eye-vowel)', example: 'مَجْلِس / مَسْجِد', gloss: 'council / mosque', pid: null },
    { category: 'Instrument · اِسْمُ الآلَة', pattern: 'مِفْعَال', role: 'Tool or instrument', example: 'مِفْتَاح / مِنْشَار', gloss: 'key / saw', pid: 'mif3aal' },
    { category: 'Instrument · اِسْمُ الآلَة', pattern: 'مِفْعَل', role: 'Compact instrument', example: 'مِقَصّ / مِبْرَد', gloss: 'scissors / file', pid: null },
    { category: 'Instrument · اِسْمُ الآلَة', pattern: 'مِفْعَلَة', role: 'Feminine instrument', example: 'مِكْنَسَة / مِطْرَقَة', gloss: 'broom / hammer', pid: null },
    { category: 'Intensive & Trade · صِيَغُ المُبَالَغَة', pattern: 'فَعَّال', role: 'Profession or intensive doer', example: 'خَبَّاز / طَبَّاخ', gloss: 'baker / cook', pid: 'fa33aal' },
    { category: 'Intensive & Trade · صِيَغُ المُبَالَغَة', pattern: 'فَعُول', role: 'Habitual / strongly characterized', example: 'صَبُور / غَفُور', gloss: 'patient / forgiving', pid: null },
    { category: 'Intensive & Trade · صِيَغُ المُبَالَغَة', pattern: 'فَعِيل', role: 'Permanent quality or passive sense', example: 'عَلِيم / رَحِيم', gloss: 'all-knowing / merciful', pid: null },
    { category: 'Intensive & Trade · صِيَغُ المُبَالَغَة', pattern: 'مِفْعَال', role: 'Intensive doer (also instrument)', example: 'مِعْطَاء / مِفْضَال', gloss: 'very generous', pid: 'mif3aal' },
    { category: 'Elative & Quality · التَّفْضِيل وَالصِّفَة', pattern: 'أَفْعَل / فُعْلَى', role: 'Comparative / superlative', example: 'أَكْبَر / كُبْرَى', gloss: 'greater / greatest', pid: null },
    { category: 'Elative & Quality · التَّفْضِيل وَالصِّفَة', pattern: 'أَفْعَل / فَعْلَاء', role: 'Color or physical trait', example: 'أَحْمَر / حَمْرَاء', gloss: 'red (m / f)', pid: null },
    { category: 'Key Masdars & Nouns · المَصَادِر', pattern: 'تَفْعِيل', role: 'Form II verbal noun', example: 'تَعْلِيم / تَدْرِيس', gloss: 'education / teaching', pid: 'taf3iil' },
    { category: 'Key Masdars & Nouns · المَصَادِر', pattern: 'اِفْتِعَال', role: 'Form VIII verbal noun', example: 'اِفْتِتَاح / اِحْتِرَام', gloss: 'opening / respect', pid: 'ifti3aal' },
    { category: 'Key Masdars & Nouns · المَصَادِر', pattern: 'فِعَال', role: 'Product / craft / Form III masdar', example: 'كِتَاب / حِسَاب', gloss: 'book / calculation', pid: null },
    { category: 'Key Masdars & Nouns · المَصَادِر', pattern: 'فِعَالَة', role: 'Craft, skill, or verbal noun', example: 'كِتَابَة / صِنَاعَة', gloss: 'writing / industry', pid: null },
    { category: 'Diminutive & Attribution · التَّصْغِير وَالنِّسْبَة', pattern: 'فُعَيْل', role: 'Diminutive (small / affectionate)', example: 'كُتَيِّب / بُنَيّ', gloss: 'booklet / little son', pid: null },
    { category: 'Diminutive & Attribution · التَّصْغِير وَالنِّسْبَة', pattern: 'فَعْلِيّ / فَعَالِيّ', role: 'Nisba adjective (belonging to)', example: 'عَرَبِيّ / مَدْرَسِيّ', gloss: 'Arabic / school-related', pid: null },
    { category: 'Broken Plurals · جَمْعُ التَّكْسِير', pattern: 'أَفْعَال', role: 'Common broken plural', example: 'أَقْلَام / أَعْمَال', gloss: 'pens / works', pid: null },
    { category: 'Broken Plurals · جَمْعُ التَّكْسِير', pattern: 'فُعُول', role: 'Common broken plural', example: 'عُلُوم / دُرُوس', gloss: 'sciences / lessons', pid: null },
    { category: 'Broken Plurals · جَمْعُ التَّكْسِير', pattern: 'فُعُل / مَفَاعِل', role: 'Book / office plural molds', example: 'كُتُب / مَكَاتِب', gloss: 'books / offices', pid: null },
    { category: 'Broken Plurals · جَمْعُ التَّكْسِير', pattern: 'فَعَالِيل', role: 'Long plural (with long vowel)', example: 'مَفَاتِيح / مَصَابِيح', gloss: 'keys / lamps', pid: null },
  ];

  /* ── Weak & Geminate Rules (الإِعْلَال وَالإِدْغَام) ───────────────── */
  const WEAK_RULES = [
    { type: 'Hollow و · أَجْوَف وَاوِيّ', root: 'ق و ل', mold: 'فَاعِل', naive: 'قَاوِل', final: 'قَائِل', gloss: 'speaker / one who says', rule: 'Weak و after alif in Form I active participle shifts to hamza on a ي seat (ئ).', inGame: true },
    { type: 'Hollow و · أَجْوَف وَاوِيّ', root: 'ق و ل', mold: 'مَفْعُول', naive: 'مَقْوُول', final: 'مَقُول', gloss: 'said / spoken', rule: 'Two waws collide in the passive participle; one drops, leaving a long ū.', inGame: true },
    { type: 'Hollow ي · أَجْوَف يَائِيّ', root: 'ب ي ع', mold: 'مَفْعُول', naive: 'مَبْيُوع', final: 'مَبِيع', gloss: 'sold', rule: 'The passive و drops and the damma shifts to kasra to match ي, producing long ī.', inGame: true },
    { type: 'Doubled · مُضَعَّف', root: 'م د د', mold: 'فَاعِل', naive: 'مَادِد', final: 'مَادّ', gloss: 'one who extends', rule: 'Two identical letters assimilate (إِدْغَام) under a single shadda.', inGame: true },
    { type: 'Defective و · نَاقِص وَاوِيّ', root: 'د ع و', mold: 'مَفْعُول', naive: 'مَدْعُوو', final: 'مَدْعُوّ', gloss: 'invited / summoned', rule: 'Two final waws merge together with a shadda: مَدْعُوّ.', inGame: true },
    { type: 'Defective ي · نَاقِص يَائِيّ', root: 'ب ن ي', mold: 'مَفْعُول', naive: 'مَبْنُوي', final: 'مَبْنِيّ', gloss: 'built / constructed', rule: 'The passive و assimilates into the final ي with kasra and shadda: مَبْنِيّ.', inGame: false },
    { type: 'Assimilated · مِثَال', root: 'و ص ل', mold: 'يَفْعِلُ', naive: 'يَوْصِلُ', final: 'يَصِلُ', gloss: 'he arrives', rule: 'Initial و typically drops in Form I present tense between ya and kasra.', inGame: false },
  ];

  window.SARF_DATA = {
    MATRIX_COLUMNS,
    MATRIX_ROOTS,
    FORMS_META,
    FORMS_MATRIX,
    PRONOUNS,
    CONJ_COLUMNS,
    CONJ_ROOTS,
    CONJUGATIONS,
    FORM_I_DOORS,
    DERIVED_NOUNS,
    WEAK_RULES,
  };
})();
