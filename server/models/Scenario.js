import mongoose from 'mongoose';

const { Schema } = mongoose;

const RedFlagSchema = new Schema({
  id: { type: String, required: true },
  description: { type: String }
}, { _id: false });

const AnalysisSchema = new Schema({
  scan_link: String,
  check_sender: String,
  inspect_headers: String,
  explanation: String
}, { _id: false });

const ScenarioSchema = new Schema({
  type: { type: String, required: true, index: true },
  isPhishing: { type: Boolean, default: false },
  content: { type: Schema.Types.Mixed },
  redFlags: { type: [RedFlagSchema], default: [] },
  analysis: { type: AnalysisSchema, default: {} },
  availableTools: { type: [String], default: [] }
}, { timestamps: true });

export default mongoose.model('Scenario', ScenarioSchema);
