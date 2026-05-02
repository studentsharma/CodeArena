const mongoose = require('mongoose');
const Contest = mongoose.model('Contest', new mongoose.Schema({
  title: String,
  startTime: Date,
  duration: { type: Number, default: 90 },
  isStarted: { type: Boolean, default: false }
}));

module.exports = Contest;