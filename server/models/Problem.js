const mongoose = require('mongoose');
const Problem = mongoose.model('Problem', new mongoose.Schema({
  contestId: { type: mongoose.Schema.Types.ObjectId, ref: 'Contest' },
  title: String,
  description: String,
  inputFormat: String,
  outputFormat: String,
  testCases: [{ input: String, expected: String }]
}));

module.exports = Problem;