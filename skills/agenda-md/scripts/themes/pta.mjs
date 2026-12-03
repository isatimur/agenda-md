// PTA: a friendly agenda for a school or a club. Rounded Fredoka headlines,
// Nunito text, four bright stripes, and a colour for each kind of item.

const BLUE = '#1c6fdc';
const NAVY = '#1c2646';
const SUN = '#ffc933';
const CORAL = '#ff6b5b';
const MINT = '#22b07a';
const SKY = '#eaf3ff';
const GREY = '#59627d';

export default {
  id: 'pta',
  label: 'School PTA',
  mood: 'Friendly and bright: round type, four stripes, a colour for each kind of item.',
  paper: '#ffffff',
  fonts: ['Fredoka:wght@500;600;700', 'Nunito:wght@400;600;700;800'],
  css: `
.theme-pta{--paper:#ffffff;--when-w:5em;--gap:1em;color:${NAVY};font-family:"Nunito","Avenir Next","Segoe UI",Arial,"Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP",sans-serif;line-height:1.45}
.theme-pta .hd::before{content:"";display:block;height:3.2mm;border-radius:99mm;background:linear-gradient(90deg,${BLUE} 0 25%,${SUN} 25% 50%,${CORAL} 50% 75%,${MINT} 75% 100%);margin-bottom:6mm}
.theme-pta .kind{display:inline-block;background:${SUN};color:${NAVY};font-family:"Fredoka","Nunito",sans-serif;font-weight:600;font-size:.95em;padding:.8mm 4mm;border-radius:99mm;transform:rotate(-2deg);transform-origin:left center}
.theme-pta .org{font-family:"Fredoka","Nunito",sans-serif;font-weight:500;font-size:1.05em;color:${BLUE};margin-bottom:2mm}
.theme-pta .ttl{font-family:"Fredoka","Nunito",sans-serif;font-weight:600;font-size:2.4em;line-height:1.04;color:${NAVY};margin-top:2mm;text-wrap:balance}
.theme-pta .purpose{margin-top:2.5mm;color:#37405e;max-width:38em}
.theme-pta .meta{display:flex;flex-wrap:wrap;gap:2.5mm;margin-top:4mm}
.theme-pta .meta>div{background:${SKY};border-radius:3.5mm;padding:2.6mm 4mm;flex:1 1 auto}
.theme-pta .meta dt{font-family:"Fredoka","Nunito",sans-serif;font-weight:600;font-size:.74em;letter-spacing:.06em;text-transform:uppercase;color:${CORAL};margin-bottom:.4mm}
.theme-pta .meta dd{font-weight:700}
.theme-pta .date{display:block}
.theme-pta .time{font-variant-numeric:tabular-nums}
.theme-pta .tz{font-size:.84em;font-weight:600;color:${GREY}}
.theme-pta .people-s{margin-top:3.5mm}
.theme-pta .gh{font-family:"Fredoka","Nunito",sans-serif;font-weight:600;font-size:.76em;letter-spacing:.06em;text-transform:uppercase;color:${CORAL};margin-bottom:1.6mm}
.theme-pta .grp+.grp{margin-top:2.5mm}
.theme-pta .people{gap:1.4mm}
.theme-pta .people li{border:.35mm dashed #9fbfee;border-radius:99mm;padding:.9mm 3.2mm;font-size:.86em}
.theme-pta .pn{font-weight:800}
.theme-pta .pr{color:${GREY}}
.theme-pta .sec{margin-top:4mm;font-family:"Fredoka","Nunito",sans-serif;font-size:1.4em;font-weight:600;color:${BLUE}}
.theme-pta .items{margin-top:2mm}
.theme-pta .item{margin-top:1.4mm;padding:1.7mm 4mm;border:.4mm dashed #b3cdf2;border-radius:4mm;align-items:start}
.theme-pta .when .t{display:block;font-family:"Fredoka","Nunito",sans-serif;font-weight:600;font-size:1.08em;color:${BLUE};font-variant-numeric:tabular-nums;white-space:nowrap}
.theme-pta .when .d{display:block;font-size:.8em;font-weight:600;color:${GREY}}
.theme-pta .line{align-items:center;gap:.6em}
.theme-pta .no{display:inline-grid;place-items:center;flex:none;width:1.95em;height:1.95em;border-radius:50%;background:${BLUE};color:#fff;font-family:"Fredoka","Nunito",sans-serif;font-weight:600;font-size:.86em;line-height:1}
.theme-pta .type-decide .no{background:${CORAL}}
.theme-pta .type-inform .no{background:${MINT}}
.theme-pta .it{font-family:"Fredoka","Nunito","Noto Sans Arabic",sans-serif;font-size:1.25em;font-weight:600;line-height:1.12}
.theme-pta .tags{gap:1mm 2.6mm;margin-top:1.6mm;font-size:.78em}
.theme-pta .type{font-weight:800;font-size:.86em;padding:.7mm 2.6mm;border-radius:99mm;background:#dbe9ff;color:#1654ad}
.theme-pta .type-decide .type{background:#ffe0db;color:#b3382a}
.theme-pta .type-inform .type{background:#d4f3e4;color:#12704a}
.theme-pta .owner{color:${GREY};font-weight:600}
.theme-pta .owner b{color:${NAVY};font-weight:800}
.theme-pta .res{font-weight:800;color:#b3382a}
.theme-pta .notes{margin-top:1.8mm;font-size:.92em;color:#37405e}
.theme-pta .reads{margin-top:1.6mm;font-size:.82em}
.theme-pta .rl{font-family:"Fredoka","Nunito",sans-serif;font-weight:600;color:${MINT}}
.theme-pta .reads a{color:${BLUE};font-weight:800}
.theme-pta .url{color:${GREY}}
.theme-pta .out{margin-top:2.4mm;padding:2.6mm 3.4mm;background:${SKY};border-radius:2.6mm;font-size:.92em}
.theme-pta .decision{font-weight:800}
.theme-pta .dl{font-family:"Fredoka","Nunito",sans-serif;font-weight:600;color:${CORAL};margin-inline-end:1mm}
.theme-pta .vote{color:${GREY};font-size:.88em;font-weight:600}
.theme-pta .inline-acts{margin-top:1.8mm;font-size:.9em}
.theme-pta .al{font-family:"Fredoka","Nunito",sans-serif;font-weight:600;color:${MINT};margin-inline-end:1mm}
.theme-pta .ao{color:${GREY};font-weight:600}
.theme-pta .runtime{gap:1mm 5mm;margin-top:4mm;padding:2.4mm 4.4mm;background:#fff3cc;border-radius:99mm;font-family:"Fredoka","Nunito",sans-serif;font-weight:500;font-size:.88em}
.theme-pta .runtime.over{background:#ffe0db}
.theme-pta .acts{margin-top:3mm;font-size:.92em}
.theme-pta .acts th{background:${BLUE};color:#fff;font-family:"Fredoka","Nunito",sans-serif;font-weight:600;font-size:.76em;letter-spacing:.05em;text-transform:uppercase;padding:2mm 2.4mm}
.theme-pta .acts td{padding:2.2mm 2.4mm;border-bottom:.35mm dashed #b3cdf2}
.theme-pta .c-no{width:9mm;font-family:"Fredoka","Nunito",sans-serif;font-weight:600;color:${CORAL}}
.theme-pta .c-task{font-weight:700}
.theme-pta .c-own{width:32mm}
.theme-pta .c-due{width:26mm;font-variant-numeric:tabular-nums;font-weight:600}
.theme-pta .ref{display:block;font-size:.8em;font-weight:600;color:${GREY}}
.theme-pta .none{margin-top:2mm;color:${GREY}}
.theme-pta .ft{display:flex;flex-wrap:wrap;gap:1.5mm 8mm;margin-top:7mm;padding:3.4mm 4.4mm;background:${SKY};border-radius:3.6mm;font-size:.86em}
.theme-pta .ft i{font-style:normal;font-family:"Fredoka","Nunito",sans-serif;font-weight:600;color:${CORAL};margin-inline-end:1.5mm}
`,
};
