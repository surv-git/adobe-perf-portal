const Result = require('../models/result');

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;
const ALLOWED_SORT_FIELDS = new Set([
  'timestamp',
  'metrics.latency_ms',
  'metrics.throughput_ops_sec',
  'metrics.p99_latency',
  'config.client.threads',
  'config.client.batch_size',
]);

const badRequest = (message) => {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
};

const parseList = (value) => {
  if (typeof value !== 'string') return [];
  return value.split(',').map((v) => v.trim()).filter(Boolean);
};

const parseNumber = (value, label) => {
  if (value === undefined) return undefined;
  const num = Number(value);
  if (!Number.isFinite(num)) throw badRequest(`Invalid ${label} parameter`);
  return num;
};

const parseDate = (value, label) => {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw badRequest(`Invalid ${label} parameter`);
  return date;
};

function applyStringList(fieldPath, rawValue, filters, mapper = (v) => v) {
  const values = parseList(rawValue).map(mapper);
  if (!values.length) return;
  filters[fieldPath] = values.length === 1 ? values[0] : { $in: values };
}

function applyNumericFilter(fieldPath, { eq, min, max, label }, filters) {
  const parsedEq = eq !== undefined ? parseNumber(eq, label || fieldPath) : undefined;
  const parsedMin = min !== undefined ? parseNumber(min, `${label || fieldPath}Min`) : undefined;
  const parsedMax = max !== undefined ? parseNumber(max, `${label || fieldPath}Max`) : undefined;

  if (parsedEq !== undefined) {
    filters[fieldPath] = parsedEq;
    return;
  }

  if (parsedMin !== undefined || parsedMax !== undefined) {
    filters[fieldPath] = {};
    if (parsedMin !== undefined) filters[fieldPath].$gte = parsedMin;
    if (parsedMax !== undefined) filters[fieldPath].$lte = parsedMax;
  }
}

function buildFilters(query) {
  const filters = {};
  const startDate = parseDate(query.startTimestamp, 'startTimestamp');
  const endDate = parseDate(query.endTimestamp, 'endTimestamp');

  if (startDate || endDate) {
    filters.timestamp = {};
    if (startDate) filters.timestamp.$gte = startDate;
    if (endDate) filters.timestamp.$lte = endDate;
  }

  applyStringList('database.type', query.databaseType, filters);
  applyStringList('database.version', query.databaseVersion, filters);
  applyStringList('environment.instance_type', query.instanceType, filters);
  applyStringList('environment.storage', query.storage, filters);
  applyStringList('config.server.max_connections', query.maxConnections, filters, (v) => v.toString());
  applyStringList('config.server.shared_buffers', query.sharedBuffers, filters);

  applyNumericFilter(
    'config.client.threads',
    { eq: query.threads, min: query.threadsMin, max: query.threadsMax, label: 'threads' },
    filters
  );
  applyNumericFilter(
    'config.client.batch_size',
    { eq: query.batchSize, min: query.batchSizeMin, max: query.batchSizeMax, label: 'batchSize' },
    filters
  );

  applyNumericFilter(
    'metrics.latency_ms',
    { eq: query.latency, min: query.latencyMin, max: query.latencyMax, label: 'latency' },
    filters
  );
  applyNumericFilter(
    'metrics.throughput_ops_sec',
    { eq: query.throughput, min: query.throughputMin, max: query.throughputMax, label: 'throughput' },
    filters
  );
  applyNumericFilter(
    'metrics.p99_latency',
    { eq: query.p99, min: query.p99Min, max: query.p99Max, label: 'p99' },
    filters
  );

  return filters;
}

async function listResults(req, res) {
  console.info('[resultsController] listResults request received', {
    query: req.query,
    ip: req.ip,
  });
  try {
    const filters = buildFilters(req.query);
    const pageNum = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(req.query.limit, 10) || DEFAULT_LIMIT, 1), MAX_LIMIT);

    const sortField = ALLOWED_SORT_FIELDS.has(req.query.sortBy)
      ? req.query.sortBy
      : 'timestamp';
    const sortDirection = req.query.sortOrder === 'asc' ? 1 : -1;
    const sortConfig = { [sortField]: sortDirection };

    const skip = (pageNum - 1) * limitNum;

    const [data, total] = await Promise.all([
      Result.find(filters).sort(sortConfig).skip(skip).limit(limitNum).lean(),
      Result.countDocuments(filters),
    ]);

    res.json({
      data,
      meta: {
        total,
        totalPages: Math.max(Math.ceil(total / limitNum), 1),
        page: pageNum,
        limit: limitNum,
        sortBy: sortField,
        sortOrder: sortDirection === 1 ? 'asc' : 'desc',
        filtersApplied: Object.keys(filters),
      },
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({
      message: statusCode === 500 ? 'Failed to fetch results' : error.message,
    });
  }
}

module.exports = { listResults };
