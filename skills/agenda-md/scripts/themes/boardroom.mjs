// Boardroom: a formal agenda for a board or a committee of record.
// Centred masthead with a double rule, Cormorant display type, a quiet serif body,
// wine-red for decisions and a thin gold line.

const NAVY = '#14213d';
const WINE = '#7b1e2e';
const GOLD = '#a98536';
const GREY = '#5b6272';
const HAIR = '#ddd5bf';

export default {
  id: 'boardroom',
  label: 'Boardroom',
  mood: 'Formal and calm: a centred masthead, double rules, numbered resolutions in wine red.',
  paper: '#fffffe',
  fonts: ['Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600', 'Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400'],
  css: `
.theme-boardroom{--paper:#fffffe;--when-w:5.4em;--gap:1.3em;color:#161d30;font-family:"Source Serif 4","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif Hebrew","Noto Serif JP","Noto Serif SC",serif;line-height:1.5}
.theme-boardroom .hd{text-align:center;padding-bottom:1mm}
.theme-boardroom .hd::before{content:"";display:block;height:0;border-top:1mm solid ${NAVY};border-bottom:.25mm solid ${GOLD};padding-top:1.1mm;margin-bottom:6mm}
.theme-boardroom .org{font-size:.74em;font-weight:600;letter-spacing:.3em;text-transform:uppercase;color:${WINE}}
.theme-boardroom .kind{font-family:"Cormorant Garamond","Iowan Old Style",Georgia,serif;font-style:italic;font-weight:500;font-size:1.55em;color:${GOLD};line-height:1.1;margin-top:3mm}
.theme-boardroom .ttl{font-family:"Cormorant Garamond","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;font-weight:700;font-size:2.7em;line-height:1.02;letter-spacing:-.005em;color:${NAVY};margin-top:1mm;text-wrap:balance}
.theme-boardroom .purpose{font-style:italic;color:${GREY};font-size:.95em;max-width:34em;margin:3mm auto 0}
.theme-boardroom .meta{display:flex;justify-content:center;flex-wrap:wrap;margin-top:6mm;border-top:.25mm solid ${GOLD};border-bottom:.25mm solid ${GOLD}}
.theme-boardroom .meta>div{padding:2.6mm 4.5mm;text-align:center}
.theme-boardroom .meta>div+div{border-inline-start:.25mm solid ${HAIR}}
.theme-boardroom .meta dt{font-size:.66em;font-weight:600;letter-spacing:.24em;text-transform:uppercase;color:${WINE};margin-bottom:.5mm}
.theme-boardroom .meta dd{font-size:.95em}
.theme-boardroom .date{display:block;font-weight:600;color:${NAVY}}
.theme-boardroom .time{font-variant-numeric:tabular-nums}
.theme-boardroom .tz{display:block;font-size:.82em;color:${GREY};font-style:italic}
.theme-boardroom .people-s{margin-top:5mm;text-align:center}
.theme-boardroom .gh{font-size:.66em;font-weight:600;letter-spacing:.24em;text-transform:uppercase;color:${WINE};margin-bottom:1.2mm}
.theme-boardroom .grp+.grp{margin-top:2.5mm}
.theme-boardroom .people{justify-content:center;gap:.5mm 4.5mm;font-size:.88em}
.theme-boardroom .pn{font-weight:600}
.theme-boardroom .pr{font-style:italic;color:${GREY}}
.theme-boardroom .sec{font-family:"Cormorant Garamond",Georgia,serif;font-size:1.05em;font-weight:700;letter-spacing:.34em;text-transform:uppercase;color:${NAVY};border-bottom:.35mm solid ${NAVY};padding-bottom:1.6mm;margin-top:7mm}
.theme-boardroom.mode-minutes .people-s .sec{text-align:center;border:0;margin-bottom:2mm}
.theme-boardroom .item{padding:2.4mm 0;border-bottom:.2mm solid ${HAIR}}
.theme-boardroom .when .t{display:block;font-weight:600;font-variant-numeric:tabular-nums;color:${NAVY}}
.theme-boardroom .when .d{display:block;font-size:.8em;font-style:italic;color:${GREY}}
.theme-boardroom .line{align-items:baseline;gap:.5em}
.theme-boardroom .no{font-family:"Cormorant Garamond",Georgia,serif;font-weight:700;font-size:1.5em;line-height:1;color:${WINE};min-width:.9em}
.theme-boardroom .no::after{content:"."}
.theme-boardroom .it{font-family:"Cormorant Garamond","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;font-size:1.38em;font-weight:700;line-height:1.12;color:${NAVY}}
.theme-boardroom .tags{gap:.3mm 4mm;font-size:.76em;margin-top:.8mm;color:${GREY}}
.theme-boardroom .type{font-weight:600;letter-spacing:.16em;text-transform:uppercase}
.theme-boardroom .type-decide .type{color:${WINE}}
.theme-boardroom .type-decide .type::before{content:"\\25C6\\00a0"}
.theme-boardroom .owner b{font-weight:600;color:#161d30}
.theme-boardroom .res{font-style:italic;color:${WINE};border:.25mm solid ${WINE};padding:0 1.8mm;letter-spacing:.02em}
.theme-boardroom .notes{margin-top:1.6mm;font-size:.9em;color:#363e52}
.theme-boardroom .reads{margin-top:1.5mm;font-size:.8em}
.theme-boardroom .rl{font-size:.82em;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:${GOLD}}
.theme-boardroom .reads a{color:${NAVY};text-decoration-color:${GOLD};text-underline-offset:.15em}
.theme-boardroom .url{color:${GREY};font-style:italic}
.theme-boardroom .out{margin-top:2.4mm;padding-inline-start:3.5mm;border-inline-start:.7mm solid ${GOLD};font-size:.92em}
.theme-boardroom .decision{color:${NAVY};font-weight:600}
.theme-boardroom .dl{font-size:.78em;letter-spacing:.16em;text-transform:uppercase;color:${WINE};margin-inline-end:1mm}
.theme-boardroom .vote{font-style:italic;color:${GREY};font-size:.88em}
.theme-boardroom .inline-acts{margin-top:1.6mm;font-size:.88em}
.theme-boardroom .inline-acts li+li{margin-top:.6mm}
.theme-boardroom .al{font-weight:600;color:${WINE};margin-inline-end:1mm}
.theme-boardroom .ao{font-style:italic;color:${GREY}}
.theme-boardroom .runtime{justify-content:flex-end;gap:0 6mm;margin-top:4mm;font-size:.82em;font-style:italic;color:${GREY}}
.theme-boardroom .runtime.over{color:${WINE};font-weight:600}
.theme-boardroom .acts{margin-top:3mm;font-size:.9em}
.theme-boardroom .acts th{font-size:.7em;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:${WINE};border-bottom:.35mm solid ${NAVY};padding:0 2mm 1.4mm 0}
.theme-boardroom .acts td{padding:2.2mm 2mm 2.2mm 0;border-bottom:.2mm solid ${HAIR}}
.theme-boardroom .c-no{width:8mm;color:${WINE};font-weight:600}
.theme-boardroom .c-own{width:34mm}
.theme-boardroom .c-due{width:26mm;font-variant-numeric:tabular-nums}
.theme-boardroom .ref{display:block;font-size:.8em;font-style:italic;color:${GREY}}
.theme-boardroom .none{margin-top:2mm;font-style:italic;color:${GREY}}
.theme-boardroom .ft{display:flex;flex-wrap:wrap;justify-content:space-between;gap:1.5mm 8mm;margin-top:7mm;padding-top:3mm;border-top:.25mm solid ${GOLD};font-size:.84em}
.theme-boardroom .ft i{font-size:.82em;letter-spacing:.16em;text-transform:uppercase;color:${WINE};font-style:normal;font-weight:600;margin-inline-end:1.5mm}
`,
};
