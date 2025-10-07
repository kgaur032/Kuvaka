// Implements rule layer (0-50) and AI layer (0-50) as specified.
// Role relevance: decision maker (+20), influencer (+10), else 0
// Industry match: exact ICP (+20), adjacent (+10), else 0
// Data completeness: all fields present (+10)
// AI: High=50, Medium=30, Low=10
// finalScore = rule_score + ai_points

const AI_POINTS = { High: 50, Medium: 30, Low: 10 };

function roleScore(roleStr) {
  if (!roleStr) return 0;
  const r = roleStr.toLowerCase();
  const decisionMakerPatterns = ['ceo','founder','co-founder','cto','cpo','cmo','head of','head','vp','vice president','director','owner','chief'];
  const influencerPatterns = ['manager','lead','principal','senior','analyst','specialist','architect'];

  for (const p of decisionMakerPatterns) if (r.includes(p)) return 20;
  for (const p of influencerPatterns) if (r.includes(p)) return 10;
  return 0;
}

function industryScore(leadIndustry, offer) {
  if (!leadIndustry) return 0;
  const lead = leadIndustry.toLowerCase();
  const icps = (offer.ideal_use_cases || []).map(x => x.toLowerCase());
  // exact match
  for (const ic of icps) {
    if (lead === ic || lead.includes(ic) || ic.includes(lead)) return 20;
  }
  // adjacent if there is overlap token
  for (const ic of icps) {
    const icTokens = ic.split(/\W+/).filter(Boolean);
    for (const t of icTokens) if (t && lead.includes(t)) return 10;
  }
  return 0;
}

function completenessScore(lead) {
  const required = ['name','role','company','industry','location','linkedin_bio'];
  const allPresent = required.every(k => lead[k] && String(lead[k]).trim().length > 0);
  return allPresent ? 10 : 0;
}

async function scoreLeads(offer, leads, aiService) {
  // aiService.getAiIntent(offer, lead) -> { intent, explanation }
  const results = [];
  for (const lead of leads) {
    const r1 = roleScore(lead.role);
    const r2 = industryScore(lead.industry, offer);
    const r3 = completenessScore(lead);
    const ruleScore = r1 + r2 + r3; // max 50

    // AI layer
    const { intent, explanation } = await aiService.getAiIntent(offer, lead);
    const aiPoints = AI_POINTS[intent] || 10;

    const finalScore = Math.min(100, ruleScore + aiPoints);
    results.push({
      ...lead,
      intent,
      score: finalScore,
      ruleScore,
      aiPoints,
      reasoning: explanation || ''
    });
  }
  return results;
}

module.exports = {
  roleScore,
  industryScore,
  completenessScore,
  scoreLeads
};
