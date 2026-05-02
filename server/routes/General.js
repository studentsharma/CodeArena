const express = require('express');
const router = express.Router();
const { authenticateToken, isAdmin } = require('../middleware/auth');
const { submissions, submit } = require('../controllers/General');
const Contest = require('../models/Contest');
const Problem = require('../models/Problem');

router.get('/contests', authenticateToken, async (req, res) => {
  res.json(await Contest.find());
});

router.post('/contests', authenticateToken, isAdmin, async (req, res) => {
  res.status(201).json(await Contest.create(req.body));
});

router.post('/contests/:id/start', authenticateToken, isAdmin, async (req, res) => {
  res.json(await Contest.findByIdAndUpdate(req.params.id, { isStarted: true, startTime: new Date() }, { new: true }));
});

router.get('/contests/:id/problems', authenticateToken, async (req, res) => {
  res.json(await Problem.find({ contestId: req.params.id }));
});

router.post('/problems', authenticateToken, isAdmin, async (req, res) => {
  res.status(201).json(await Problem.create(req.body));
});

router.get('/submissions/:contestId', authenticateToken, submissions);

router.post('/submit', authenticateToken, submit)

module.exports = router;