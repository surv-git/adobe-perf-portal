const { Schema, model } = require('mongoose');

// Schema layout mirrors the "results" collection documents.
const DatabaseSchema = new Schema(
  {
    type: { type: String, required: true },
    version: { type: String, required: true },
  },
  { _id: false }
);

const EnvironmentSchema = new Schema(
  {
    instance_type: { type: String, required: true },
    storage: { type: String, required: true },
  },
  { _id: false }
);

const ServerConfigSchema = new Schema(
  {
    max_connections: { type: String, required: true },
    shared_buffers: { type: String, required: true },
  },
  { _id: false }
);

const ClientConfigSchema = new Schema(
  {
    threads: { type: Number, required: true },
    batch_size: { type: Number, required: true },
  },
  { _id: false }
);

const ConfigSchema = new Schema(
  {
    server: { type: ServerConfigSchema, required: true },
    client: { type: ClientConfigSchema, required: true },
  },
  { _id: false }
);

const MetricsSchema = new Schema(
  {
    latency_ms: { type: Number, required: true },
    throughput_ops_sec: { type: Number, required: true },
    p99_latency: { type: Number, required: true },
  },
  { _id: false }
);

const ResultSchema = new Schema(
  {
    timestamp: { type: Date, required: true },
    database: { type: DatabaseSchema, required: true },
    environment: { type: EnvironmentSchema, required: true },
    config: { type: ConfigSchema, required: true },
    metrics: { type: MetricsSchema, required: true },
  },
  { collection: 'results' }
);

module.exports = model('Result', ResultSchema);
