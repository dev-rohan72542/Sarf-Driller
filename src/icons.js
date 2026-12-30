/* Hand-built inline SVG line icons for The Root Foundry. No emoji, no external images. */
(function () {
  'use strict';

  const ICONS = {
    /* UI */
    flow: '<path d="M12 2.8c1.2 3.2 4.3 4.8 4.3 9a4.3 4.3 0 0 1-8.6 0c0-1.9.9-3.2 1.9-4.5.2 1.3.8 2.1 1.8 2.6-.2-2.8.2-5 2.6-7.1Z"/><path d="M12 14.2c.9.8 1.3 1.6 1.3 2.4a1.9 1.9 0 0 1-3.8 0c0-.8.4-1.6 1.3-2.4"/>',
    gear: '<path d="M19.4 13.5a7.6 7.6 0 0 0 0-3l1.8-1.4-2-3.4-2.2.8a7.5 7.5 0 0 0-2.6-1.5L14 2.6h-4l-.4 2.4a7.5 7.5 0 0 0-2.6 1.5l-2.2-.8-2 3.4 1.8 1.4a7.6 7.6 0 0 0 0 3l-1.8 1.4 2 3.4 2.2-.8a7.5 7.5 0 0 0 2.6 1.5l.4 2.4h4l.4-2.4a7.5 7.5 0 0 0 2.6-1.5l2.2.8 2-3.4-1.8-1.4Z"/><circle cx="12" cy="12" r="3"/>',
    coin: '<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="5.7" stroke-dasharray="1.4 2.3"/><path d="m12 8.8 1 2 2.2.3-1.6 1.6.4 2.2-2-1.1-2 1.1.4-2.2-1.6-1.6 2.2-.3 1-2Z" fill="currentColor" stroke="none"/>',
    clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.2V12l3.2 2"/>',
    book: '<path d="M12 6.5C10 5 7.5 4.5 4 5v13c3.5-.5 6 0 8 1.5 2-1.5 4.5-2 8-1.5V5c-3.5-.5-6 0-8 1.5Z"/><path d="M12 6.5v13M7.2 8.8c1.2 0 2.3.2 3.3.6M7.2 12.2c1.2 0 2.3.2 3.3.6M16.8 8.8c-1.2 0-2.3.2-3.3.6M16.8 12.2c-1.2 0-2.3.2-3.3.6"/>',
    soundOn: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4v-5Z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a8 8 0 0 1 0 11"/>',
    soundOff: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4v-5Z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
    pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
    play: '<path d="M8 5.5v13l10.5-6.5L8 5.5Z"/>',
    map: '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5Z"/><path d="M9 4v13.5M15 6.5V20"/>',
    home: '<path d="M3.5 11.5 12 4l8.5 7.5"/><path d="M5.5 10v9.5h13V10M9.5 19.5v-5.5h5v5.5"/>',
    arrowRight: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
    arrowLeft: '<path d="M19.5 12h-15M10.5 6l-6 6 6 6"/>',
    reset: '<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5M4 4.5v4.2h4.2"/>',
    hint: '<path d="M9.2 18h5.6M10.3 21h3.4M8.2 14.6a6 6 0 1 1 7.6 0c-.8.7-1.2 1.4-1.3 2.4H9.5c-.1-1-.5-1.7-1.3-2.4Z"/><path d="M12 2.2v1.4M4.4 5l1 1M19.6 5l-1 1"/>',
    check: '<path d="m4.5 12.5 5 5 10-11"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none"/>',
    star: '<path d="M12 3.2l2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.6l6.1-.9L12 3.2Z"/>',
    melt: '<path d="M12 3.3c2.8 3.5 5 6 5 9a5 5 0 0 1-10 0c0-3 2.2-5.5 5-9Z"/><path d="M8.4 17.8c1.2-.7 2.4-.7 3.6 0s2.4.7 3.6 0M9.8 21c.7-.4 1.5-.4 2.2 0s1.5.4 2.2 0"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    trophy: '<path d="M7.5 4h9v4.2a4.5 4.5 0 0 1-9 0V4Z"/><path d="M7.5 5.5H4v1.8A3.2 3.2 0 0 0 7.2 10.5M16.5 5.5H20v1.8a3.2 3.2 0 0 1-3.2 3.2M12 12.7V17M8.5 20.5h7M9.8 17h4.4v3.5H9.8z"/>',
    sparkles: '<path d="M11 3.5 12.6 8l4.5 1.6-4.5 1.6L11 15.7l-1.6-4.5L4.9 9.6 9.4 8 11 3.5Z"/><path d="m18.2 14.5.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2ZM5 17.2l.5 1.3 1.3.5-1.3.5L5 20.8l-.5-1.3-1.3-.5 1.3-.5.5-1.3Z"/>',
    alert: '<path d="M12 3.8 21 19.5H3L12 3.8Z"/><path d="M12 9.5v4.6"/><circle cx="12" cy="16.7" r=".9" fill="currentColor" stroke="none"/>',
    steam: '<path d="M7.5 4c-1.5 2 1.5 3.5 0 5.5s1.5 3.5 0 5.5M12 3c-1.5 2 1.5 3.5 0 5.5s1.5 3.5 0 5.5M16.5 4c-1.5 2 1.5 3.5 0 5.5s1.5 3.5 0 5.5"/><path d="M5.5 19.5h13"/>',
    pattern: '<path d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4L12 2.8Z"/><path d="M8.5 14.5 12 8l3.5 6.5M9.8 12.2h4.4"/>',

    /* Order-ticket icons */
    writer: '<path d="M20 4c-6 .5-10 3.4-12 7.5-1 2.2-1 4.2-.5 5.5 1.3.5 3.3.5 5.5-.5C17.1 14.5 20 10.5 20 4Z"/><path d="M4 20c2-4.5 5-7.5 9-9.5M11 13.5c1 .2 2 .2 3 0"/>',
    desk: '<path d="M3 8h18M4.5 8v4h15V8M7 12v8M17 12v8M9.5 15h5M9.5 12v2.8h5V12"/>',
    scroll: '<path d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 0 2 2H8a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M8.5 8h7M8.5 11.5h7M8.5 15h4.5M19 18a2 2 0 0 1-2 2h-1"/>',
    library: '<path d="M3.5 20.5h17M5 20.5V4.5h4.8v16M9.8 20.5V8h4.8v12.5M14.6 20.5V6l4.4 1v13.5"/><path d="M6.4 7.5h2M6.4 10.5h2M11.3 11h1.8M11.3 14h1.8M16.3 10.5l1.5.3M16.3 13.5l1.5.3"/>',
    student: '<circle cx="12" cy="5.8" r="2.2"/><path d="M4 12c2.8 0 5.2.8 8 2.5 2.8-1.7 5.2-2.5 8-2.5v6.5c-2.8 0-5.2.8-8 2.5-2.8-1.7-5.2-2.5-8-2.5V12Z"/><path d="M12 14.5v6.5"/>',
    teacher: '<rect x="3.5" y="5" width="17" height="11" rx="1.5"/><path d="M12 16v4M8.5 20h7M7.3 11.8l2.7-2.7 2 1.8 4.2-3.7"/>',
    school: '<path d="M4 20V10l8-5 8 5v10M2.5 20h19M12 5V2.5M10 20v-4.5a2 2 0 0 1 4 0V20"/><path d="M7.5 12.5h1.5M15 12.5h1.5M7.5 16h1.5M15 16h1.5"/>',
    studied: '<path d="M7 3.5h7l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20V5a1.5 1.5 0 0 1 1-1.5Z"/><path d="M14 3.5V8h4M9 14.3l2 2 4-4"/>',
    opener: '<path d="M5 21h14M6.5 21V4.5l8-1.5v18"/><path d="M14.5 3v18M16.5 12h4.5M19 9.5 21.5 12 19 14.5"/><circle cx="12" cy="12" r=".8" fill="currentColor" stroke="none"/>',
    key: '<circle cx="7.5" cy="15.5" r="3.7"/><path d="M10.2 12.8 20 3M15.5 7.5 18 10M18 5l2.5 2.5"/><circle cx="7.5" cy="15.5" r="1" fill="currentColor" stroke="none"/>',
    openLock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 6.7-1.4"/><circle cx="12" cy="16" r="1.2" fill="currentColor" stroke="none"/>',
    ribbon: '<circle cx="6" cy="7" r="2.2"/><circle cx="6" cy="17" r="2.2"/><path d="M8 8.5 20 16M8 15.5 20 8"/><path d="M12.5 12h3" stroke-dasharray="1 2.2"/>',
    scholar: '<path d="M2.5 9 12 5l9.5 4L12 13 2.5 9Z"/><path d="M6.5 11.2v4.3c1.6 1.7 3.4 2.5 5.5 2.5s3.9-.8 5.5-2.5v-4.3M21.5 9v5"/>',
    known: '<path d="M9.2 18h5.6M10.3 21h3.4M8.2 14.6a6 6 0 1 1 7.6 0c-.8.7-1.2 1.4-1.3 2.4H9.5c-.1-1-.5-1.7-1.3-2.4Z"/><path d="M12 2.2v1.4M4.4 5l1 1M19.6 5l-1 1"/>',
    inquire: '<path d="M4 5.5h16v11H12l-4.5 3.5v-3.5H4v-11Z"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.8 2.1c-.9.6-1.4 1-1.4 1.9"/><circle cx="12" cy="14.4" r=".7" fill="currentColor" stroke="none"/>',
    baker: '<path d="M4 14.5c0-3.5 3.5-6 8-6s8 2.5 8 6v3.5H4v-3.5Z"/><path d="M4 18h16M8 11.5l1.5-1.2M12 10.5l1.5-1.2M16 11.5l1.5-1.2"/>',
    factory: '<path d="M3 20V11l5 3V11l5 3V8l5 3V6h3v14H3Z"/><path d="M6 20v-3h2v3M11 20v-3h2v3M16 20v-3h2v3M7 4.8c0-1 .8-1.5 1.5-2M11 4.2c0-1 .8-1.5 1.5-2"/>',
    collection: '<path d="M4 7.5 12 4l8 3.5-8 3.5-8-3.5Z"/><path d="m4 12 8 3.5 8-3.5M4 16.5 12 20l8-3.5"/>',
    reader: '<path d="M12 6.5C10 5 7.5 4.5 4 5v13c3.5-.5 6 0 8 1.5 2-1.5 4.5-2 8-1.5V5c-3.5-.5-6 0-8 1.5Z"/><path d="M12 6.5v13M16.5 5.5v5l1.5-1 1.5 1V5.2"/>',
    speaker: '<path d="M4 10.5 18 5v14L4 13.5v-3Z"/><path d="M7 14.5V19h3v-3.2M20.5 9.5a4 4 0 0 1 0 5"/>',
    sold: '<path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.4 6.4a1.5 1.5 0 0 1-2.1 0l-8.5-8.1Z"/><circle cx="8" cy="8" r="1.4"/><path d="m11.5 10.5 3.5 3.5"/>',
    extend: '<path d="M3 12h18M6 8.5 2.5 12 6 15.5M18 8.5 21.5 12 18 15.5M7.5 9.5v5M16.5 9.5v5"/>',
    writeVerb: '<path d="M4 19.5h16M14.5 5 19 9.5 9.5 19H5v-4.5L14.5 5Z"/><path d="M12.5 7 17 11.5"/>',
    teachVerb: '<path d="M4 19V6.5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2V19M2.5 19h19"/><path d="m8 11.5 2.5 2.5L16 8.5"/>',
    opening: '<path d="M5 20V5.5A1.5 1.5 0 0 1 6.5 4h11A1.5 1.5 0 0 1 19 5.5V20M3 20h18"/><path d="M12 4v16M9 12h1.5M13.5 12H15"/>',
    education: '<path d="M2.5 9.5 12 5l9.5 4.5L12 14 2.5 9.5Z"/><path d="M6.5 11.5v5c2.2 1.8 8.8 1.8 11 0v-5M20 10.5v5"/>',
    cook: '<path d="M6 12.5h12v6a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 18.5v-6Z"/><path d="M6.5 12.5A3 3 0 0 1 8 7a3.6 3.6 0 0 1 8 0 3 3 0 0 1 1.5 5.5M6 16h12"/>',
    spoken: '<path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-6l-4.5 3.5V16H6a2 2 0 0 1-2-2V6Z"/><path d="M8 9.5h8M8 12.5h5"/>',
    invited: '<path d="M3.5 7.5A2 2 0 0 1 5.5 5.5h13a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-9Z"/><path d="m4 7 8 6 8-6"/>',
    chart: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9.5h18M3 14.5h18M9 9.5V20M15 9.5V20"/>',
    download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M4.5 19.5h15"/>',
    eye: '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.8"/>',
    eyeOff: '<path d="M3 3l18 18M10.6 10.6a2.5 2.5 0 0 0 3.5 3.5M6.7 6.8C4.3 8.5 2.5 12 2.5 12s3.5 6 9.5 6c1.8 0 3.4-.5 4.8-1.3M9.9 6.2A9 9 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-2.5 3.4"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    forge: '<path d="M3.5 19.5h17M6 19.5v-4l3-2h6l3 2v4M8 13.5 6 8h12l-2 5.5M10 4.5h4"/>',
  };

  function getIcon(name, className) {
    const body = ICONS[name] || ICONS.pattern;
    const cls = className ? ` ${className}` : '';
    return `<svg class="icon${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
  }

  window.FOUNDRY_ICONS = { ICONS, getIcon };
})();
