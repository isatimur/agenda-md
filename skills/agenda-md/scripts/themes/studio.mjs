// Studio: a minimal agenda for a design studio. A large Instrument Serif title,
// DM Sans text, DM Mono labels, hairlines, and one ultramarine accent.

const INK = '#111111';
const BLUE = '#2230ff';
const GREY = '#74746f';
const HAIR = '#111111';

const MONO = '"DM Mono",ui-monospace,Menlo,monospace';

export default {
  id: 'studio',
  label: 'Design studio',
  mood: 'Minimal and exact: a large serif title, mono labels, hairlines, one ultramarine accent.',
  paper: '#ffffff',
  fonts: ['Instrument+Serif:ital@0;1', 'DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700', 'DM+Mono:wght@400;500'],
  css: `
.theme-studio{--paper:#ffffff;--when-w:5.6em;--gap:1.2em;color:${INK};font-family:"DM Sans","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans Hebrew","Noto Sans JP","Noto Sans SC",sans-serif;line-height:1.5}
.theme-studio .hd{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:0 6mm;padding-bottom:0}
.theme-studio .kind{order:1;font:500 .66em/1 ${MONO};letter-spacing:.16em;text-transform:uppercase;padding-bottom:3mm}
.theme-studio .kind::before{content:"";display:inline-block;width:.8em;height:.8em;border-radius:50%;background:${BLUE};margin-inline-end:.9em;vertical-align:-.06em}
.theme-studio .org{order:2;font:400 .66em/1 ${MONO};letter-spacing:.16em;text-transform:uppercase;color:${GREY};text-align:end;padding-bottom:3mm}
.theme-studio .ttl{order:3;flex:0 0 100%;border-top:.3mm solid ${HAIR};padding-top:9mm;font-family:"Instrument Serif","Times New Roman",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;font-weight:400;font-size:3.9em;line-height:.94;letter-spacing:-.012em;text-wrap:balance}
.theme-studio .purpose{order:4;flex:0 0 100%;margin-top:5mm;font-size:1.05em;color:#3b3b38;max-width:36em}
.theme-studio .meta{order:5;flex:0 0 100%;display:grid;grid-template-columns:repeat(auto-fit,minmax(40mm,1fr));gap:3mm 6mm;margin-top:9mm;padding:4mm 0;border-top:.3mm solid ${HAIR};border-bottom:.3mm solid ${HAIR}}
.theme-studio .meta dt{font:500 .6em/1 ${MONO};letter-spacing:.16em;text-transform:uppercase;color:${GREY};margin-bottom:1.6mm}
.theme-studio .meta dd{font-size:.95em;font-weight:500}
.theme-studio .date{display:block}
.theme-studio .time{font-family:${MONO};font-weight:400;font-size:.9em}
.theme-studio .tz{display:block;font:400 .74em ${MONO};color:${GREY}}
.theme-studio .people-s{margin-top:5mm}
.theme-studio .gh{font:500 .6em/1 ${MONO};letter-spacing:.16em;text-transform:uppercase;color:${GREY};margin-bottom:2mm}
.theme-studio .grp+.grp{margin-top:3mm}
.theme-studio .people{gap:.8mm 6mm;font-size:.86em}
.theme-studio .pn{font-weight:500}
.theme-studio .pr{color:${GREY}}
.theme-studio .sec{margin-top:8mm;font:500 .66em/1 ${MONO};letter-spacing:.16em;text-transform:uppercase;color:${GREY}}
.theme-studio .items{margin-top:3mm;border-top:.3mm solid ${HAIR}}
.theme-studio .item{padding:4mm 0 4.2mm;border-bottom:.2mm solid #cfcfca}
.theme-studio .when .t{display:block;font:500 .92em/1.3 ${MONO};font-variant-numeric:tabular-nums;white-space:nowrap}
.theme-studio .when .d{display:block;font:400 .7em/1.4 ${MONO};color:${GREY}}
.theme-studio .line{align-items:baseline;gap:.9em}
.theme-studio .no{font:400 .7em/1 ${MONO};color:${GREY};letter-spacing:.05em}
.theme-studio .it{font-size:1.2em;font-weight:500;line-height:1.2;letter-spacing:-.01em}
.theme-studio .tags{gap:.6mm 5mm;margin-top:1.4mm;font:400 .68em/1.4 ${MONO};letter-spacing:.06em;text-transform:uppercase;color:${GREY}}
.theme-studio .type::before{content:"("}
.theme-studio .type::after{content:")"}
.theme-studio .type-decide .type{color:${BLUE};font-weight:500}
.theme-studio .owner b{font-weight:500;color:${INK}}
.theme-studio .res{color:${BLUE}}
.theme-studio .notes{margin-top:2mm;font-size:.9em;color:#3b3b38;max-width:42em}
.theme-studio .reads{margin-top:2mm;font-size:.8em}
.theme-studio .rl{font:400 .86em ${MONO};letter-spacing:.06em;text-transform:uppercase;color:${GREY}}
.theme-studio .reads a{color:${BLUE};text-underline-offset:.2em}
.theme-studio .url{font-family:${MONO};font-size:.86em;color:${GREY}}
.theme-studio .out{margin-top:2.4mm;padding-inline-start:4mm;border-inline-start:.5mm solid ${BLUE};font-size:.92em}
.theme-studio .decision{font-weight:500}
.theme-studio .dl{font:500 .72em ${MONO};letter-spacing:.12em;text-transform:uppercase;color:${BLUE};margin-inline-end:1.4mm}
.theme-studio .vote{font:400 .74em ${MONO};color:${GREY};letter-spacing:.04em}
.theme-studio .inline-acts{margin-top:1.8mm;font-size:.9em}
.theme-studio .al{font:500 .74em ${MONO};letter-spacing:.1em;text-transform:uppercase;color:${BLUE};margin-inline-end:1.4mm}
.theme-studio .ao{font:400 .78em ${MONO};color:${GREY}}
.theme-studio .runtime{gap:0 7mm;margin-top:4mm;font:400 .7em ${MONO};letter-spacing:.1em;text-transform:uppercase;color:${GREY}}
.theme-studio .runtime.over{color:${BLUE}}
.theme-studio .acts{margin-top:3mm;font-size:.92em;border-top:.3mm solid ${HAIR}}
.theme-studio .acts th{font:500 .62em ${MONO};letter-spacing:.14em;text-transform:uppercase;color:${GREY};padding:2.4mm 2mm 2mm 0;border-bottom:.2mm solid #cfcfca}
.theme-studio .acts td{padding:2.6mm 2mm 2.6mm 0;border-bottom:.2mm solid #cfcfca}
.theme-studio .c-no{width:8mm;font-family:${MONO};font-size:.8em;color:${GREY}}
.theme-studio .c-own{width:34mm}
.theme-studio .c-due{width:28mm;font-family:${MONO};font-size:.82em}
.theme-studio .ref{display:block;font:400 .76em ${MONO};color:${GREY}}
.theme-studio .none{margin-top:2mm;color:${GREY}}
.theme-studio .ft{display:flex;flex-wrap:wrap;gap:1.5mm 8mm;margin-top:7mm;padding-top:3.4mm;border-top:.3mm solid ${HAIR};font-size:.86em}
.theme-studio .ft i{font:500 .72em ${MONO};letter-spacing:.14em;text-transform:uppercase;color:${GREY};font-style:normal;margin-inline-end:1.8mm}
`,
};
