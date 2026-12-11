const test = require('node:test');
const assert = require('node:assert/strict');
const {
  buildComparisonCorpus,
  compareProposal,
  getOriginalityThresholds,
  initializeSimilarityModel
} = require('../proposal-similarity');

const existingProposal = {
  proposalId: 10,
  title: 'Campus Lost and Found System',
  problem: 'Students frequently misplace personal belongings around campus, and without a central reporting service, owners cannot learn when others find them.',
  solution: 'Create a web platform where students post lost and found belongings, search listings by category, location, and date, and contact posters to reclaim an item.',
  abstract: 'The campus lost and found portal enables students to publish and locate misplaced property, bringing owners and finders together through searchable listings and direct communication.'
};

const unrelatedProposal = {
  title: 'Crop disease diagnosis from leaf photographs',
  problem: 'Agricultural workers need to identify fungal infections in crops before disease spreads across fields.',
  solution: 'Train a computer vision model on labeled plant images to classify leaf diseases and recommend treatment.',
  abstract: 'The mobile application analyzes crop photographs and provides early disease classification for farmers.'
};

function logResult(t, expected, result) {
  const match = result.bestMatch;
  t.diagnostic(JSON.stringify({
    expected,
    actual: result.band,
    title: match ? match.fieldScores.title : 0,
    problem: match ? match.fieldScores.problem : 0,
    solution: match ? match.fieldScores.solution : 0,
    abstract: match ? match.fieldScores.abstract : 0,
    overall: result.overallScore
  }));
}

test.before(async () => {
  await initializeSimilarityModel();
});

test('1. identical title and descriptions receive a very high score', async (t) => {
  const result = await compareProposal(existingProposal, [existingProposal], { limit: 1 });
  logResult(t, 'Very high similarity; staff review required', result);
  assert.equal(result.overallScore, 100);
  assert.equal(result.band, 'Very high similarity');
  for (const score of Object.values(result.bestMatch.fieldScores)) assert.equal(score, 100);
});

test('2. different titles with the same meaning are compared semantically', async (t) => {
  const candidate = {
    ...existingProposal,
    title: 'University portal for recovering misplaced belongings'
  };
  const result = await compareProposal(candidate, [existingProposal], { limit: 1 });
  logResult(t, 'Very high similarity; title paraphrase detected', result);
  assert.ok(result.bestMatch.fieldScores.title >= 50);
  assert.ok(result.overallScore >= 80);
});

test('3. different problem statements expressing the same issue are compared semantically', async (t) => {
  const candidate = {
    ...existingProposal,
    problem: 'Learners struggle to recover property they leave around the college because there is no shared way to notify them when another person discovers it.'
  };
  const result = await compareProposal(candidate, [existingProposal], { limit: 1 });
  logResult(t, 'Very high similarity; problem paraphrase detected', result);
  assert.ok(result.bestMatch.fieldScores.problem >= 60);
  assert.ok(result.overallScore >= 80);
});

test('4. different solutions with equivalent functionality are compared semantically', async (t) => {
  const candidate = {
    ...existingProposal,
    solution: 'Provide an online service for reporting missing and discovered possessions, filtering notices by place and time, and messaging the person who posted a matching item.'
  };
  const result = await compareProposal(candidate, [existingProposal], { limit: 1 });
  logResult(t, 'Very high similarity; solution paraphrase detected', result);
  assert.ok(result.bestMatch.fieldScores.solution >= 40);
  assert.ok(result.overallScore >= 80);
});

test('5. different abstracts describing the same project are compared semantically', async (t) => {
  const candidate = {
    ...existingProposal,
    abstract: 'A digital service connects campus community members who have lost possessions with people who find them, using searchable notices and direct contact.'
  };
  const result = await compareProposal(candidate, [existingProposal], { limit: 1 });
  logResult(t, 'Very high similarity; abstract paraphrase detected', result);
  assert.ok(result.bestMatch.fieldScores.abstract >= 60);
  assert.ok(result.overallScore >= 80);
});

test('5b. a fully reworded proposal with the same project meaning is sent for institutional review', async (t) => {
  const candidate = {
    title: 'University portal for recovering mispl aced belongings',
    problem: 'Learners struggle to recover property they leave around the college because there is no shared way to notify them when another person discovers it.',
    solution: 'Provide an online service for reporting missing and discovered possessions, filtering notices by place and time, and messaging the person who posted a matching item.',
    abstract: 'A digital service connects campus community members who have lost possessions with people who find them, using searchable notices and direct contact.'
  };
  const result = await compareProposal(candidate, [existingProposal], { limit: 1 });
  logResult(t, 'Additional review; all four fields reworded', result);
  assert.ok(result.overallScore >= 40 && result.overallScore < 60);
  assert.equal(result.reviewStatus, 'Pending');
});

test('6. a shared problem with a genuinely different solution is separately scored', async (t) => {
  const candidate = {
    title: 'Campus property insurance claims',
    problem: existingProposal.problem,
    solution: 'Install staffed collection lockers around campus and use QR tags to secure property handover without publishing public listings.',
    abstract: 'A secure physical locker network supports verified collection of lost property without online search or contact.'
  };
  const result = await compareProposal(candidate, [existingProposal], { limit: 1 });
  logResult(t, 'Additional review; problem similarity does not decide plagiarism', result);
  assert.equal(result.band, 'Additional review');
  assert.equal(result.bestMatch.fieldScores.problem, 100);
  assert.ok(result.bestMatch.fieldScores.solution < 40);
});

test('7. a completely different project remains low similarity', async (t) => {
  const result = await compareProposal(unrelatedProposal, [existingProposal], { limit: 1 });
  logResult(t, 'Low similarity; no institutional review', result);
  assert.ok(result.overallScore < 40);
  assert.equal(result.band, 'Low similarity');
});

test('8. the comparison corpus includes proposals, completed submissions, and projects without student filtering', async (t) => {
  const project = {
    projectCode: 'CMP-001',
    projectName: 'Campus Property Finder',
    projectProblems: existingProposal.problem,
    projectSolutions: existingProposal.solution,
    projectAbstract: existingProposal.abstract
  };
  const completedSubmission = {
    submissionId: 21,
    projectCode: 'CMP-002',
    projectName: 'Campus Lost Property Portal',
    projectProblems: existingProposal.problem,
    projectSolutions: existingProposal.solution,
    projectAbstract: existingProposal.abstract
  };
  const corpus = buildComparisonCorpus(
    [{ ...existingProposal, studentRegNumber: 'STUDENT-A' }],
    [project],
    [completedSubmission]
  );
  const result = await compareProposal(existingProposal, corpus, { limit: 5 });
  logResult(t, 'Matches from student proposals, completed submissions, and the project library', result);
  assert.deepEqual(
    new Set(corpus.map((item) => item.sourceType)),
    new Set(['Proposal', 'Project', 'CompletedProjectSubmission'])
  );
  assert.ok(result.matches.some((match) => match.sourceType === 'Proposal'));
  assert.ok(result.matches.some((match) => match.sourceType === 'Project'));
  const completionMatch = result.matches.find((match) => match.sourceType === 'CompletedProjectSubmission');
  assert.ok(completionMatch);
  assert.equal(completionMatch.matchedSubmissionId, completedSubmission.submissionId);
});

test('9. editing a proposal excludes only that proposal from its comparison corpus', async (t) => {
  const anotherProposal = { ...existingProposal, proposalId: 11, title: 'Different existing campus service' };
  const corpus = buildComparisonCorpus(
    [existingProposal, anotherProposal],
    [],
    [],
    existingProposal.proposalId
  );
  const result = await compareProposal(existingProposal, corpus, { limit: 5 });
  logResult(t, 'Current proposal excluded; other students remain comparable', result);
  assert.equal(corpus.some((match) => match.matchedProposalId === existingProposal.proposalId), false);
  assert.equal(corpus.some((match) => match.matchedProposalId === anotherProposal.proposalId), true);
});

test('10. a revised resubmission is freshly compared instead of reusing its previous score', async (t) => {
  const originalCheck = await compareProposal(existingProposal, [existingProposal], { limit: 1 });
  const revisedProposal = {
    ...unrelatedProposal,
    title: 'Farm crop disease early warning'
  };
  const revisedCheck = await compareProposal(revisedProposal, [existingProposal], { limit: 1 });
  t.diagnostic(JSON.stringify({
    expected: 'Fresh revised comparison produces a new low score',
    actual: revisedCheck.band,
    previousOverall: originalCheck.overallScore,
    revisedOverall: revisedCheck.overallScore,
    revisedFields: revisedCheck.bestMatch.fieldScores
  }));
  assert.equal(originalCheck.overallScore, 100);
  assert.ok(revisedCheck.overallScore < 40);
});

test('configured similarity thresholds must be ordered and bounded', () => {
  assert.deepEqual(getOriginalityThresholds({
    ORIGINALITY_REVIEW_THRESHOLD: '40',
    ORIGINALITY_HIGH_THRESHOLD: '60',
    ORIGINALITY_BLOCK_THRESHOLD: '80'
  }), {
    additionalReview: 40,
    highSimilarity: 60,
    veryHighSimilarity: 80
  });
  assert.throws(() => getOriginalityThresholds({
    ORIGINALITY_REVIEW_THRESHOLD: '70',
    ORIGINALITY_HIGH_THRESHOLD: '60',
    ORIGINALITY_BLOCK_THRESHOLD: '80'
  }), /ordered/);
});
