import { atr14, avgVol } from './indicators.js';


export function decideSignal({ prevDay5m, today5m, today15m, pdh, pdl }) {
const last = today5m.at(-1);
const atr = atr14([...prevDay5m, ...today5m]);
const v20 = avgVol([...prevDay5m, ...today5m], 20);


const brokeAbovePDH = today5m.some(c => c.close > pdh);
const brokeBelowPDL = today5m.some(c => c.close < pdl);


const base = {
currentPrice: last?.close ?? null,
atr14_5m: Number(atr.toFixed(3)),
avgVol20: Math.round(v20)
};


// No breakout yet → conditional plan
if (!brokeAbovePDH && !brokeBelowPDL) {
const entryBuy = +(pdh + 0.1).toFixed(2);
const entrySell = +(pdl - 0.1).toFixed(2);
const slBuy = +(entryBuy - atr * 1.2).toFixed(2);
const t1Buy = +(entryBuy + atr * 1.2).toFixed(2);
const t2Buy = +(entryBuy + atr * 2).toFixed(2);
const slSell = +(entrySell + atr * 1.2).toFixed(2);
const t1Sell = +(entrySell - atr * 1.2).toFixed(2);
const t2Sell = +(entrySell - atr * 2).toFixed(2);


return {
signal: 'NO_TRADE',
side: null,
reason: [
`No breakout of PDH (${pdh.toFixed(2)}) / PDL (${pdl.toFixed(2)}) yet`,
`Provide conditional levels; wait for confirmation candle close.`
],
confidence: 25,
...base,
levels: {
buy_if_above: { entry: entryBuy, stopLoss: slBuy, target1: t1Buy, target2: t2Buy },
sell_if_below:{ entry: entrySell, stopLoss: slSell, target1: t1Sell, target2: t2Sell }
}
};
}


// If breakout detected → wait for retest by default
if (brokeAbovePDH) {
return {
signal: 'WAIT_FOR_RETEST',
side: 'BUY',
reason: [
`Breakout above PDH (${pdh.toFixed(2)}) detected`,
`Prefer retest before entry; confirm volume on retest.`
],
confidence: 55,
...base
};
}
if (brokeBelowPDL) {
return {
signal: 'WAIT_FOR_RETEST',
side: 'SELL',
reason: [
`Breakdown below PDL (${pdl.toFixed(2)}) detected`,
`Prefer retest before entry; confirm volume on retest.`
],
confidence: 55,
...base
};
}
}