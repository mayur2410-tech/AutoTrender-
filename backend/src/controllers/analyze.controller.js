import Analysis from '../models/Analysis.model.js';
import { parseRows, getPDH, getPDL } from '../utils/indicators.js';
import { decideSignal } from '../utils/logic.js';


export async function analyzeHandler(req, res) {
try {
const {
stock,
exchange = 'NSE',
requestedAt, // e.g., "2025-11-06T10:00:00+05:30"
pdh: pdhRaw,
pdl: pdlRaw,
previousDay5m = [],
today5m = [],
today15m = [],
today1h = [],
dailyOHLC = [],
} = req.body || {};


if (!stock || !requestedAt) return res.status(400).json({ error: 'stock and requestedAt are required' });


const reqTime = new Date(requestedAt);
if (isNaN(reqTime)) return res.status(400).json({ error: 'requestedAt must be a valid date' });


// Determine trade date (IST day) from requestedAt
const tradeDate = reqTime.toISOString().slice(0,10); // simplified for MVP


// Parse incoming rows to structured candles
const prevDay5mParsed = parseRows(previousDay5m);
const today5mParsed = parseRows(today5m);
const today15mParsed = parseRows(today15m);
const today1hParsed = parseRows(today1h);
const daily5Parsed = parseRows(dailyOHLC);


// Upsert document for stock+tradeDate
const doc = await Analysis.findOneAndUpdate(
{ stock, tradeDate },
{ $setOnInsert: { stock, tradeDate, exchange } },
{ new: true, upsert: true }
);


// Merge arrays (keep unique by time)
function mergeByTime(oldArr, newArr) {
const map = new Map(oldArr.map(c => [c.time.toISOString(), c]));
for (const c of newArr) map.set(new Date(c.time).toISOString(), c);
return Array.from(map.values()).sort((a,b)=>a.time-b.time);
}
doc.previousDay5m = prevDay5mParsed.length ? prevDay5mParsed : doc.previousDay5m;
doc.daily5 = daily5Parsed.length ? daily5Parsed : doc.daily5;


if (today5mParsed.length) doc.today5m = mergeByTime(doc.today5m || [], today5mParsed);
if (today15mParsed.length) doc.today15m = mergeByTime(doc.today15m || [], today15mParsed);
if (today1hParsed.length) doc.today1h = mergeByTime(doc.today1h || [], today1hParsed);


// Compute PDH/PDL (prefer explicit values if provided)
const pdh = Number.isFinite(pdhRaw) ? pdhRaw : (doc.pdh || (doc.previousDay5m?.length ? getPDH(doc.previousDay5m) : null));
const pdl = Number.isFinite(pdlRaw) ? pdlRaw : (doc.pdl || (doc.previousDay5m?.length ? getPDL(doc.previousDay5m) : null));


if (pdh != null) doc.pdh = pdh;
if (pdl != null) doc.pdl = pdl;


doc.lastUpdatedAt = reqTime;


// Guard
if (!doc.today5m?.length || !doc.previousDay5m?.length || pdh == null || pdl == null) {
await doc.save();
return res.status(400).json({
error: 'Insufficient data',
need: {
previousDay5m: !doc.previousDay5m?.length,
today5m: !doc.today5m?.length,
pdh: pdh == null,
pdl: pdl == null
}
});
}


// Decision
const decision = decideSignal({
prevDay5m: doc.previousDay5m,
today5m: doc.today5m,
today15m: doc.today15m || [],
pdh: doc.pdh,
pdl: doc.pdl,
});


// Append request snapshot
doc.requests = doc.requests || [];
doc.requests.push({ requestedAt: reqTime, signal: decision });


await doc.save();


return res.json({
stock,
exchange: doc.exchange,
tradeDate: doc.tradeDate,
requestedAt: reqTime,
pdh: doc.pdh,
pdl: doc.pdl,
...decision
});
} catch (err) {
console.error(err);
return res.status(500).json({ error: 'Internal Error', details: err.message });
}
}