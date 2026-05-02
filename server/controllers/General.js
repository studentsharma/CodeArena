const Problem = require('../models/Problem');
const Contest = require('../models/Contest');
const Submission = require('../models/Submission');
const { evaluateCode } = require('../utils/evaluator');
const submissions  = async (req, res) => {
  const problems = await Problem.find({ contestId: req.params.contestId });
  const query = { problemId: { $in: problems.map(p => p._id) } };
  if (req.user.role !== 'admin') query.userId = req.user.id;
  res.json(await Submission.find(query).sort({ timestamp: -1 }));
}

const submit = async (req, res) => {
  const { problemId, code, language } = req.body;
  const problem = await Problem.findById(problemId);
  const contest = await Contest.findById(problem.contestId);

  if (!contest.isStarted) return res.status(403).json({ message: "Contest not started" });

  try {
    const verdict = await evaluateCode(code, language, problem.testCases);
    const sub = await Submission.create({
      userId: req.user.id,
      userName: req.user.name,
      problemId,
      code,
      language,
      verdict
    });
    res.status(201).json(sub);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { submissions, submit};