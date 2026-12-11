const { compareProposal, initializeSimilarityModel } = require('../proposal-similarity');

(async () => {
  await initializeSimilarityModel({ allowRemoteModels: true });
  await compareProposal({
    title: 'Local model setup check',
    problem: 'This synthetic text verifies that the local embedding model is ready.',
    solution: 'Load the model from the local cache without sending proposal text to a service.',
    abstract: 'The model setup check uses sample text only.'
  }, []);
  console.log('Semantic similarity model is cached locally.');
})().catch((error) => {
  console.error('Unable to prepare the local similarity model:', error.message);
  process.exitCode = 1;
});
