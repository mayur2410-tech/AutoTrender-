import mongoose from 'mongoose';


const OHLCVSchema = new mongoose.Schema({
time: { type: Date, required: true },
open: Number,
high: Number,
low: Number,
close: Number,
volume: Number
}, { _id: false });


const RequestSchema = new mongoose.Schema({
requestedAt: { type: Date, required: true },
signal: { type: Object }, // we will store the computed response snapshot
}, { _id: false });


const AnalysisSchema = new mongoose.Schema({
stock: { type: String, index: true, required: true },
exchange: { type: String, default: 'NSE' },
tradeDate: { type: String, index: true, required: true }, // YYYY-MM-DD (IST)


// previous day & daily context
previousDay5m: [OHLCVSchema],
daily5: [OHLCVSchema],


// intraday evolving sets (we keep merging new uploads)
today5m: [OHLCVSchema],
today15m: [OHLCVSchema],
today1h: [OHLCVSchema],


pdh: Number,
pdl: Number,


lastUpdatedAt: { type: Date },
requests: [RequestSchema]
}, { timestamps: true });


AnalysisSchema.index({ stock: 1, tradeDate: 1 }, { unique: true });


export default mongoose.model('Analysis', AnalysisSchema);