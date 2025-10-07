const scoring = require('../src/services/scoringService');

describe('scoring rule layer', () => {
  test('roleScore gives 20 for CEO', () => {
    expect(scoring.roleScore('CEO')).toBe(20);
    expect(scoring.roleScore('Head of Growth')).toBe(20);
    expect(scoring.roleScore('VP of Sales')).toBe(20);
    expect(scoring.roleScore('Senior Manager')).toBe(10);
    expect(scoring.roleScore('Engineer')).toBe(0);
  });

  test('industryScore exact and adjacent', () => {
    const offer = { ideal_use_cases: ['B2B SaaS mid-market'] };
    expect(scoring.industryScore('B2B SaaS mid-market', offer)).toBe(20);
    expect(scoring.industryScore('SaaS', offer)).toBe(10);
    expect(scoring.industryScore('Healthcare', offer)).toBe(0);
  });

  test('completeness score', () => {
    const leadGood = { name:'A', role:'CEO', company:'X', industry:'SaaS', location:'NY', linkedin_bio:'bio' };
    const leadBad = { name:'A', role:'CEO', company:'X', industry:'', location:'NY', linkedin_bio:'' };
    expect(scoring.completenessScore(leadGood)).toBe(10);
    expect(scoring.completenessScore(leadBad)).toBe(0);
  });
});
