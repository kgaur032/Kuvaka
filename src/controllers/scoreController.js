const store = require('../store');
const scoringService = require('../services/scoringService');
const aiService = require('../services/aiService');
const { Parser } = require('json2csv');

module.exports.runScoring = async (req, res, next) => {
  try {
    if (!store.offer) return res.status(400).json({ error: 'Offer not set. POST /offer first.' });
    if (!store.leads || store.leads.length === 0) return res.status(400).json({ error: 'No leads uploaded. POST /leads/upload first.' });

    const results = await scoringService.scoreLeads(store.offer, store.leads, aiService);
    store.results = results;
    res.status(200).json({ message: `Scored ${results.length} leads`, results });
  } catch (err) {
    next(err);
  }
};

module.exports.getResults = (req, res) => {
  res.json(store.results || []);
};

module.exports.exportCsv = (req, res) => {
  const results = store.results || [];
  const fields = ['name','role','company','industry','intent','score','reasoning'];
  const parser = new Parser({ fields });
  const csv = parser.parse(results.map(r => ({
    name: r.name, role: r.role, company: r.company, industry: r.industry,
    intent: r.intent, score: r.score, reasoning: r.reasoning
  })));
  res.header('Content-Type', 'text/csv');
  res.attachment('results.csv');
  res.send(csv);
};
