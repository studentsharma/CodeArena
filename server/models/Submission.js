const mongoose = require('mongoose')
const Submission = mongoose.model('Submission', new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userName: String,
  problemId: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem' },
  code: String,
  language: String,
  verdict: { type: String, enum: ['Accepted', 'Wrong Answer', 'Runtime Error', 'Compilation Error'] },
  timestamp: { type: Date, default: Date.now }
}));

module.exports = Submission;

