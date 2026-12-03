// Committee: a warm agenda for a nonprofit, a co-op or a volunteer board.
// Soft Fraunces headlines, Nunito Sans text, deep teal with marigold, rounded cards.

const TEAL = '#0d5c63';
const DEEP = '#0a3f45';
const GOLD = '#f2b134';
const SAGE = '#e8f1ec';
const EDGE = '#cfe0d6';
const INK = '#1c2e30';
const GREY = '#586b6c';

export default {
  id: 'committee',
  label: 'Committee',
  mood: 'Warm and welcoming: soft serif headlines, rounded cards, teal with marigold.',
  paper: '#ffffff',
  fonts: ['Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700', 'Nunito+Sans:wght@400;600;700;800'],
  css: `
.theme-committee{--paper:#ffffff;--when-w:5em;--gap:1em;color:${INK};font-family:"Nunito Sans","Avenir Next","Segoe UI",Arial,"Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP",sans-serif;line-height:1.45}
.theme-committee .hd{position:relative;overflow:hidden;background:${SAGE};border-radius:5mm;padding:5.5mm 8mm 5mm;background-image:radial-gradient(circle at 100% 0,${GOLD} 0 15mm,transparent 15.3mm),radial-gradient(circle at calc(100% - 23mm) 8mm,${TEAL} 0 3.2mm,transparent 3.5mm)}
.theme-committee .kind{display:inline-block;background:${GOLD};color:${INK};font-weight:800;font-size:.7em;letter-spacing:.12em;text-transform:uppercase;padding:1.3mm 3.4mm;border-radius:99mm}
.theme-committee .org{font-weight:700;font-size:.92em;color:${TEAL};margin-bottom:1.5mm;padding-inline-end:24mm}
.theme-committee .ttl{font-family:"Fraunces",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;font-weight:700;font-size:2.35em;line-height:1.06;color:${DEEP};margin-top:3mm;padding-inline-end:12mm;text-wrap:balance}
.theme-committee .purpose{margin-top:2.5mm;color:#2e4547;max-width:38em}
.theme-committee .meta{display:flex;flex-wrap:wrap;gap:2.5mm 9mm;margin-top:5mm;padding-top:4mm;border-top:.3mm dashed ${TEAL}}
.theme-committee .meta dt{font-weight:800;font-size:.66em;letter-spacing:.12em;text-transform:uppercase;color:${TEAL};margin-bottom:.6mm}
.theme-committee .meta dd{font-weight:600}
.theme-committee .date{display:block}
.theme-committee .time{font-variant-numeric:tabular-nums}
.theme-committee .tz{font-size:.84em;font-weight:400;color:${GREY}}
.theme-committee .people-s{margin-top:3.5mm;padding:0 1mm}
.theme-committee .gh{font-weight:800;font-size:.66em;letter-spacing:.12em;text-transform:uppercase;color:${TEAL};margin-bottom:1.6mm}
.theme-committee .grp+.grp{margin-top:2.5mm}
.theme-committee .people{gap:1.4mm 1.6mm}
.theme-committee .people li{border:.3mm solid ${EDGE};border-radius:99mm;padding:.9mm 3.2mm;font-size:.86em}
.theme-committee .pn{font-weight:700}
.theme-committee .pr{color:${GREY}}
.theme-committee .sec{margin-top:4mm;font-family:"Fraunces",Georgia,serif;font-size:1.3em;font-weight:700;color:${DEEP}}
.theme-committee .items{margin-top:2mm}
.theme-committee .item{margin-top:1.7mm;padding:2.1mm 4mm 2.3mm;border:.3mm solid ${EDGE};border-radius:3.6mm;background:#fff;align-items:start}
.theme-committee .type-decide{border-inline-start:1.6mm solid ${GOLD}}
.theme-committee .when .t{display:block;font-weight:800;color:${TEAL};font-variant-numeric:tabular-nums;white-space:nowrap}
.theme-committee .when .d{display:block;font-size:.8em;color:${GREY}}
.theme-committee .line{align-items:center;gap:.6em}
.theme-committee .no{display:inline-grid;place-items:center;flex:none;width:1.9em;height:1.9em;border-radius:50%;background:${TEAL};color:#fff;font-family:"Fraunces",Georgia,serif;font-weight:700;font-size:.82em;line-height:1}
.theme-committee .it{font-family:"Fraunces",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;font-size:1.2em;font-weight:600;line-height:1.15;color:${DEEP}}
.theme-committee .tags{gap:1mm 2.6mm;margin-top:1.6mm;font-size:.78em}
.theme-committee .type{font-weight:800;letter-spacing:.08em;text-transform:uppercase;font-size:.84em;padding:.7mm 2.4mm;border-radius:99mm;background:#d9ebe7;color:${DEEP}}
.theme-committee .type-decide .type{background:${GOLD};color:${INK}}
.theme-committee .type-inform .type{background:#eceeee;color:#455}
.theme-committee .owner{color:${GREY}}
.theme-committee .owner b{color:${INK}}
.theme-committee .res{font-weight:700;color:${TEAL}}
.theme-committee .notes{margin-top:1.8mm;font-size:.92em;color:#34494b}
.theme-committee .reads{margin-top:1.6mm;font-size:.82em}
.theme-committee .rl{font-weight:800;font-size:.84em;letter-spacing:.08em;text-transform:uppercase;color:${TEAL}}
.theme-committee .reads a{color:${DEEP};font-weight:700}
.theme-committee .url{color:${GREY}}
.theme-committee .out{margin-top:2.4mm;padding:2.6mm 3.4mm;background:${SAGE};border-radius:2.4mm;font-size:.92em}
.theme-committee .decision{font-weight:700;color:${DEEP}}
.theme-committee .dl{font-weight:800;font-size:.76em;letter-spacing:.1em;text-transform:uppercase;color:${TEAL};margin-inline-end:1mm}
.theme-committee .vote{color:${GREY};font-size:.88em}
.theme-committee .inline-acts{margin-top:1.8mm;font-size:.9em}
.theme-committee .al{font-weight:800;color:${TEAL};margin-inline-end:1mm}
.theme-committee .ao{color:${GREY}}
.theme-committee .runtime{gap:1mm 5mm;margin-top:4mm;padding:2.4mm 4mm;background:${SAGE};border-radius:99mm;font-weight:700;font-size:.82em;color:${DEEP}}
.theme-committee .runtime.over{background:#fde7c4}
.theme-committee .acts{margin-top:3mm;font-size:.92em;border-radius:3mm}
.theme-committee .acts th{background:${TEAL};color:#fff;font-weight:800;font-size:.7em;letter-spacing:.1em;text-transform:uppercase;padding:2mm 2.4mm}
.theme-committee .acts td{padding:2.2mm 2.4mm;border-bottom:.25mm solid ${EDGE}}
.theme-committee .acts tbody tr:nth-child(even) td{background:#f5faf7}
.theme-committee .c-no{width:9mm;font-weight:800;color:${TEAL}}
.theme-committee .c-own{width:32mm}
.theme-committee .c-due{width:26mm;font-variant-numeric:tabular-nums}
.theme-committee .ref{display:block;font-size:.8em;color:${GREY}}
.theme-committee .none{margin-top:2mm;color:${GREY}}
.theme-committee .ft{display:flex;flex-wrap:wrap;gap:1.5mm 8mm;margin-top:7mm;padding:3.4mm 4.4mm;background:${SAGE};border-radius:3.6mm;font-size:.86em}
.theme-committee .ft i{font-style:normal;font-weight:800;font-size:.78em;letter-spacing:.1em;text-transform:uppercase;color:${TEAL};margin-inline-end:1.5mm}
`,
};
