// Standup: a fast team sync. Space Grotesk headlines, JetBrains Mono times,
// black on white with one lime highlighter. Built to scan in ten seconds.

const INK = '#0d0d0d';
const LIME = '#c9f23b';
const SOFT = '#efefea';
const GREY = '#6a6a64';

export default {
  id: 'standup',
  label: 'Standup',
  mood: 'Fast and blunt: mono times, a lime highlighter on every decision, no ceremony.',
  paper: '#ffffff',
  fonts: ['Space+Grotesk:wght@400;500;600;700', 'JetBrains+Mono:wght@400;500;700'],
  css: `
.theme-standup{--paper:#ffffff;--when-w:6.2em;--gap:1.1em;color:${INK};font-family:"Space Grotesk","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP","Noto Sans SC",sans-serif;line-height:1.42}
.theme-standup .hd{display:flex;flex-wrap:wrap;align-items:center;column-gap:3mm;padding-bottom:5mm;border-bottom:1mm solid ${INK}}
.theme-standup .kind{order:1;background:${INK};color:${LIME};font:700 .74em/1 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;padding:1.4mm 2.6mm}
.theme-standup .org{order:2;font:500 .78em/1.2 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.06em;text-transform:uppercase;color:${GREY}}
.theme-standup .ttl{order:3;flex:0 0 100%;font-weight:700;font-size:3em;line-height:.98;letter-spacing:-.035em;margin-top:5mm;text-wrap:balance}
.theme-standup .purpose{order:4;flex:0 0 100%;margin-top:3mm;font-size:1.02em;color:#2c2c28;max-width:40em}
.theme-standup .meta{order:5;flex:0 0 100%;display:flex;flex-wrap:wrap;gap:2.5mm 8mm;margin-top:5mm}
.theme-standup .meta dt{font:500 .64em/1 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:${GREY};margin-bottom:1mm}
.theme-standup .meta dd{font-weight:600;font-size:.98em}
.theme-standup .date{display:block}
.theme-standup .time{font-family:"JetBrains Mono",ui-monospace,monospace;font-weight:500;font-size:.9em}
.theme-standup .tz{font-family:"JetBrains Mono",ui-monospace,monospace;font-weight:400;font-size:.78em;color:${GREY}}
.theme-standup .people-s{margin-top:5mm}
.theme-standup .gh{font:500 .64em/1 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;color:${GREY};margin-bottom:1.6mm}
.theme-standup .grp+.grp{margin-top:2.5mm}
.theme-standup .people{gap:1.4mm}
.theme-standup .people li{background:${SOFT};border-radius:99mm;padding:.8mm 3mm;font-size:.84em}
.theme-standup .pn{font-weight:600}
.theme-standup .pr{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:.82em;color:${GREY}}
.theme-standup .sec{margin-top:7mm;font:700 .74em/1 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase}
.theme-standup .sec::before{content:"// ";color:${GREY}}
.theme-standup .item{padding:3mm 0;border-bottom:.25mm dashed #b9b9b2}
.theme-standup .items{margin-top:2mm;border-top:.25mm solid ${INK}}
.theme-standup .when .t{display:inline-block;background:${INK};color:#fff;font:700 .92em/1 "JetBrains Mono",ui-monospace,monospace;padding:1.1mm 1.9mm;font-variant-numeric:tabular-nums;white-space:nowrap}
.theme-standup .when .d{display:block;margin-top:1.2mm;font:400 .74em/1 "JetBrains Mono",ui-monospace,monospace;color:${GREY}}
.theme-standup .line{align-items:baseline;gap:.6em}
.theme-standup .no{font:500 .78em/1 "JetBrains Mono",ui-monospace,monospace;color:${GREY}}
.theme-standup .no::before{content:"#"}
.theme-standup .it{font-size:1.3em;font-weight:700;letter-spacing:-.015em;line-height:1.1}
.theme-standup .type-decide .it{background:linear-gradient(transparent 58%,${LIME} 58%,${LIME} 92%,transparent 92%)}
.theme-standup .tags{gap:1mm 2.6mm;margin-top:1.4mm;font-size:.78em}
.theme-standup .type{font:700 .84em/1 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;padding:.9mm 2mm;border:.3mm solid ${INK};border-radius:99mm}
.theme-standup .type-decide .type{background:${LIME}}
.theme-standup .type-inform .type{background:${SOFT};border-color:${SOFT}}
.theme-standup .owner{color:${GREY}}
.theme-standup .owner b{color:${INK};font-weight:600}
.theme-standup .res{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:.9em;font-weight:500}
.theme-standup .notes{margin-top:1.8mm;font-size:.9em;color:#2c2c28}
.theme-standup .reads{margin-top:1.5mm;font-size:.8em}
.theme-standup .rl{font:500 .84em "JetBrains Mono",ui-monospace,monospace;color:${GREY};text-transform:uppercase;letter-spacing:.06em}
.theme-standup .reads a{font-weight:600;text-decoration-thickness:.3mm;text-underline-offset:.15em}
.theme-standup .url{font-family:"JetBrains Mono",ui-monospace,monospace;font-size:.86em;color:${GREY}}
.theme-standup .out{margin-top:2.2mm;padding:2.2mm 3mm;background:${SOFT};border-radius:1.5mm;font-size:.92em}
.theme-standup .decision{font-weight:700}
.theme-standup .dl{font:700 .76em "JetBrains Mono",ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase;background:${LIME};padding:.4mm 1.4mm;margin-inline-end:1mm}
.theme-standup .vote{font:400 .8em "JetBrains Mono",ui-monospace,monospace;color:${GREY}}
.theme-standup .inline-acts{margin-top:1.6mm;font-size:.92em}
.theme-standup .al{font:700 .78em "JetBrains Mono",ui-monospace,monospace;text-transform:uppercase;margin-inline-end:1mm}
.theme-standup .ao{font:400 .8em "JetBrains Mono",ui-monospace,monospace;color:${GREY}}
.theme-standup .runtime{gap:0 5mm;margin-top:4mm;padding-top:2.4mm;border-top:1mm solid ${INK};font:500 .8em "JetBrains Mono",ui-monospace,monospace}
.theme-standup .runtime.over{color:#c0201b}
.theme-standup .acts{margin-top:3mm;font-size:.92em}
.theme-standup .acts th{font:700 .66em "JetBrains Mono",ui-monospace,monospace;letter-spacing:.12em;text-transform:uppercase;border-bottom:.8mm solid ${INK};padding:0 2mm 1.6mm 0}
.theme-standup .acts td{padding:2.2mm 2mm 2.2mm 0;border-bottom:.25mm dashed #b9b9b2}
.theme-standup .c-no{width:8mm;font-family:"JetBrains Mono",ui-monospace,monospace;color:${GREY}}
.theme-standup .c-task{font-weight:600}
.theme-standup .c-own{width:32mm}
.theme-standup .c-due{width:26mm;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:.86em}
.theme-standup .ref{display:block;font:400 .78em "JetBrains Mono",ui-monospace,monospace;color:${GREY}}
.theme-standup .none{margin-top:2mm;color:${GREY}}
.theme-standup .ft{display:flex;flex-wrap:wrap;gap:1.5mm 8mm;margin-top:7mm;padding-top:3mm;border-top:1mm solid ${INK};font-size:.86em}
.theme-standup .ft i{font:500 .74em "JetBrains Mono",ui-monospace,monospace;letter-spacing:.1em;text-transform:uppercase;color:${GREY};font-style:normal;margin-inline-end:1.5mm}
`,
};
