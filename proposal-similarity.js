const crypto = require('node:crypto');
const path = require('node:path');

const MODEL_ID = 'Xenova/all-MiniLM-L6-v2';
const MODEL_CACHE = path.join(__dirname, '.models', 'cache');
const FIELD_WEIGHTS = Object.freeze({
  title: 0.25,
  problem: 0.30,
  solution: 0.30,
  abstract: 0.15
});
const EMBEDDING_BATCH_SIZE = 16;
const MAX_CACHED_EMBEDDINGS = 20000;
const EMBEDDING_CACHE = new Map();
const THRESHOLD_DEFAULTS = Object.freeze({
  additionalReview: 40,
  highSimilarity: 60,
  veryHighSimilarity: 80
});

let extractorPromise;

function getOriginalityThresholds(environment = process.env) {
  const configuredValue = (name, fallback) => (
    environment[name] === undefined || String(environment[name]).trim() === ''
      ? fallback
      : Number(environment[name])
  );
  const thresholds = {
    additionalReview: configuredValue('ORIGINALITY_REVIEW_THRESHOLD', THRESHOLD_DEFAULTS.additionalReview),
    highSimilarity: configuredValue('ORIGINALITY_HIGH_THRESHOLD', THRESHOLD_DEFAULTS.highSimilarity),
    veryHighSimilarity: configuredValue('ORIGINALITY_BLOCK_THRESHOLD', THRESHOLD_DEFAULTS.veryHighSimilarity)
  };
  const values = Object.values(thresholds);
  if (values.some((value) => !Number.isFinite(value) || value < 0 || value > 100) ||
      thresholds.additionalReview > thresholds.highSimilarity ||
      thresholds.highSimilarity > thresholds.veryHighSimilarity) {
    throw new Error('Originality thresholds must be between 0 and 100 and ordered review <= high <= block.');
  }
  return thresholds;
}

function classifySimilarity(score, thresholds = getOriginalityThresholds()) {
  if (score < thresholds.additionalReview) {
    return { band: 'Low similarity', reviewStatus: 'Not required' };
  }
  if (score < thresholds.highSimilarity) {
    return { band: 'Additional review', reviewStatus: 'Pending' };
  }
  if (score < thresholds.veryHighSimilarity) {
    return { band: 'High similarity', reviewStatus: 'Pending' };
  }
  return { band: 'Very high similarity', reviewStatus: 'Pending' };
}

async function initializeSimilarityModel({ allowRemoteModels = false } = {}) {
  if (!extractorPromise) {
    extractorPromise = (async () => {
      const { env, pipeline } = await import('@huggingface/transformers');
      env.cacheDir = MODEL_CACHE;
      env.allowLocalModels = true;
      env.allowRemoteModels = allowRemoteModels;
      return pipeline('feature-extraction', MODEL_ID, {
        dtype: 'q8',
        local_files_only: !allowRemoteModels
      });
    })();
  }
  return extractorPromise;
}

function splitIntoChunks(value, maxLength = 900) {
  const text = String(value || '').trim();
  if (!text) return [];

  const sentences = text.match(/[^.!?]+[.!?]?/g) || [text];
  const chunks = [];
  let current = '';

  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;
    if (trimmed.length > maxLength) {
      if (current) chunks.push(current);
      current = '';
      let segment = '';
      for (const word of trimmed.split(/\s+/)) {
        if (segment && `${segment} ${word}`.length > maxLength) {
          chunks.push(segment);
          segment = word;
        } else {
          segment = segment ? `${segment} ${word}` : word;
        }
      }
      if (segment) chunks.push(segment);
      continue;
    }

    if (current && `${current} ${trimmed}`.length > maxLength) {
      chunks.push(current);
      current = trimmed;
    } else {
      current = current ? `${current} ${trimmed}` : trimmed;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function cacheKey(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

function rememberEmbedding(key, vector) {
  if (EMBEDDING_CACHE.size >= MAX_CACHED_EMBEDDINGS) {
    const removeCount = Math.ceil(MAX_CACHED_EMBEDDINGS / 4);
    const oldestKeys = EMBEDDING_CACHE.keys();
    for (let index = 0; index < removeCount; index += 1) {
      const next = oldestKeys.next();
      if (next.done) break;
      EMBEDDING_CACHE.delete(next.value);
    }
  }
  EMBEDDING_CACHE.set(key, vector);
}

async function embedTexts(texts) {
  const extractor = await initializeSimilarityModel();
  const uniqueTexts = [...new Set(texts.filter(Boolean))];
  const missingTexts = uniqueTexts.filter((text) => !EMBEDDING_CACHE.has(cacheKey(text)));

  for (let start = 0; start < missingTexts.length; start += EMBEDDING_BATCH_SIZE) {
    const batch = missingTexts.slice(start, start + EMBEDDING_BATCH_SIZE);
    const output = await extractor(batch, { pooling: 'mean', normalize: true });
    const vectors = output.tolist();
    batch.forEach((text, index) => {
      rememberEmbedding(cacheKey(text), Float32Array.from(vectors[index]));
    });
  }

  return new Map(uniqueTexts.map((text) => [text, EMBEDDING_CACHE.get(cacheKey(text))]));
}

function meanNormalizedVector(vectors) {
  if (!vectors.length) return null;
  const mean = new Float64Array(vectors[0].length);
  for (const vector of vectors) {
    for (let index = 0; index < vector.length; index += 1) mean[index] += vector[index];
  }
  for (let index = 0; index < mean.length; index += 1) mean[index] /= vectors.length;

  const magnitude = Math.sqrt(mean.reduce((sum, value) => sum + value * value, 0));
  if (!magnitude) return null;
  return Float64Array.from(mean, (value) => value / magnitude);
}

function cosinePercent(left, right) {
  if (!left || !right || left.length !== right.length) return 0;
  let dot = 0;
  let leftMagnitude = 0;
  let rightMagnitude = 0;
  for (let index = 0; index < left.length; index += 1) {
    dot += left[index] * right[index];
    leftMagnitude += left[index] * left[index];
    rightMagnitude += right[index] * right[index];
  }
  if (!leftMagnitude || !rightMagnitude) return 0;
  const cosine = dot / (Math.sqrt(leftMagnitude) * Math.sqrt(rightMagnitude));
  return Number((Math.max(0, Math.min(1, cosine)) * 100).toFixed(2));
}

function buildComparisonCorpus(proposals, projects, completedSubmissions = [], excludedProposalId) {
  const proposalRecords = proposals
    .filter((proposal) => proposal.proposalId !== excludedProposalId)
    .map((proposal) => ({
      sourceType: 'Proposal',
      matchedProposalId: proposal.proposalId,
      matchedProjectCode: null,
      matchedSubmissionId: null,
      title: proposal.title,
      problem: proposal.problem,
      solution: proposal.solution,
      abstract: proposal.abstract
    }));
  const projectRecords = projects.map((project) => ({
    sourceType: 'Project',
    matchedProposalId: null,
    matchedProjectCode: project.projectCode,
    matchedSubmissionId: null,
    title: project.projectName,
    problem: project.projectProblems,
    solution: project.projectSolutions,
    abstract: project.projectAbstract
  }));
  const completedSubmissionRecords = completedSubmissions.map((submission) => ({
    sourceType: 'CompletedProjectSubmission',
    matchedProposalId: null,
    matchedProjectCode: submission.projectCode,
    matchedSubmissionId: submission.submissionId,
    title: submission.projectName,
    problem: submission.projectProblems,
    solution: submission.projectSolutions,
    abstract: submission.projectAbstract
  }));
  return [...proposalRecords, ...projectRecords, ...completedSubmissionRecords];
}

async function embedFields(records) {
  const chunksByRecord = records.map((record) => Object.fromEntries(
    Object.keys(FIELD_WEIGHTS).map((field) => [field, splitIntoChunks(record[field])])
  ));
  const allChunks = chunksByRecord.flatMap((fields) => Object.values(fields).flat());
  const embeddings = await embedTexts(allChunks);

  return chunksByRecord.map((fields) => Object.fromEntries(
    Object.entries(fields).map(([field, chunks]) => [
      field,
      meanNormalizedVector(chunks.map((chunk) => embeddings.get(chunk)).filter(Boolean))
    ])
  ));
}

async function compareProposal(candidate, existingProjects, { limit = 5, thresholds } = {}) {
  const normalizedCandidate = Object.fromEntries(
    Object.keys(FIELD_WEIGHTS).map((field) => [field, String(candidate[field] || '').trim()])
  );
  const comparableProjects = existingProjects.map((project) => ({
    ...project,
    title: String(project.title || '').trim(),
    problem: String(project.problem || '').trim(),
    solution: String(project.solution || '').trim(),
    abstract: String(project.abstract || '').trim()
  }));
  const vectors = await embedFields([normalizedCandidate, ...comparableProjects]);
  const candidateVectors = vectors[0];
  const matches = comparableProjects.map((project, index) => {
    const projectVectors = vectors[index + 1];
    const fieldScores = Object.fromEntries(
      Object.keys(FIELD_WEIGHTS).map((field) => [
        field,
        cosinePercent(candidateVectors[field], projectVectors[field])
      ])
    );
    const overallScore = Number(Object.entries(FIELD_WEIGHTS)
      .reduce((sum, [field, weight]) => sum + fieldScores[field] * weight, 0)
      .toFixed(2));
    return { ...project, fieldScores, overallScore };
  }).sort((left, right) => right.overallScore - left.overallScore);

  const bestMatch = matches[0] || null;
  return {
    weights: FIELD_WEIGHTS,
    overallScore: bestMatch ? bestMatch.overallScore : 0,
    bestMatch,
    matches: matches.slice(0, limit),
    ...classifySimilarity(bestMatch ? bestMatch.overallScore : 0, thresholds || getOriginalityThresholds())
  };
}

module.exports = {
  FIELD_WEIGHTS,
  buildComparisonCorpus,
  classifySimilarity,
  compareProposal,
  getOriginalityThresholds,
  initializeSimilarityModel
};
