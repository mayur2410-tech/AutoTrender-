export const toNum = (x) => (x === null || x === undefined ? NaN : Number(x));


export function parseRows(rows) {
if (!Array.isArray(rows)) return [];
return rows.map(r => ({
time: new Date(r[0]),
open: toNum(r[1]),
high: toNum(r[2]),
low: toNum(r[3]),
close:toNum(r[4]),
volume: toNum(r[5])
})).sort((a,b) => a.time - b.time);
}


export function ema(values, span) {
const k = 2 / (span + 1);
const out = [];
let e = null;
for (const v of values) {
e = e === null ? v : v * k + e * (1 - k);
out.push(e);
}
return out;
}


export function atr14(candles) {
if (!candles?.length) return 0;
const tr = [];
for (let i = 0; i < candles.length; i++) {
const c = candles[i];
if (i === 0) tr.push(c.high - c.low);
else {
const pc = candles[i - 1].close;
const tr1 = c.high - c.low;
const tr2 = Math.abs(c.high - pc);
const tr3 = Math.abs(c.low - pc);
tr.push(Math.max(tr1, tr2, tr3));
}
}
const n = Math.min(14, tr.length);
const slice = tr.slice(-n);
return slice.reduce((a,b)=>a+b,0) / (slice.length || 1);
}


export function avgVol(candles, n = 20) {
const vols = candles.slice(-n).map(c => c.volume || 0);
return vols.length ? vols.reduce((a,b)=>a+b,0) / vols.length : 0;
}


export function getPDH(candles) {
return Math.max(...candles.map(c => c.high));
}
export function getPDL(candles) {
return Math.min(...candles.map(c => c.low));
}