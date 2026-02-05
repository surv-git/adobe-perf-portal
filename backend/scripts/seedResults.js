const mongoose = require('mongoose');
require('dotenv').config();

const Result = require('../models/result');

const { MONGO_URI = 'mongodb://127.0.0.1:27017/adobe_perf_portal' } = process.env;

const SERVER_CONFIGS = [
  { max_connections: '100', shared_buffers: '4GB' },
  { max_connections: '200', shared_buffers: '8GB' },
  { max_connections: '400', shared_buffers: '12GB' },
  { max_connections: '800', shared_buffers: '16GB' },
  { max_connections: '1600', shared_buffers: '24GB' },
];

const CLIENT_CONFIGS = [
  { threads: 8, batch_size: 50 },
  { threads: 16, batch_size: 75 },
  { threads: 32, batch_size: 100 },
  { threads: 48, batch_size: 125 },
  { threads: 64, batch_size: 150 },
];

const ENVIRONMENTS = [
  { instance_type: 'c5.xlarge', storage: 'gp3' },
  { instance_type: 'c5.2xlarge', storage: 'gp3' },
  { instance_type: 'm6i.xlarge', storage: 'io2' },
];

const BASE_TIMESTAMP = new Date('2026-02-02T10:00:00Z').getTime();

function buildMetrics(serverCfg, clientCfg, index) {
  const serverConnections = parseInt(serverCfg.max_connections, 10);
  const latency = Number((9 + (index % 5) + serverConnections / 500 + clientCfg.threads / 80).toFixed(2));
  const throughput = Number(
    (
      3200 +
      clientCfg.threads * 70 +
      serverConnections * 2 -
      (index % 7) * 35
    ).toFixed(2)
  );
  const p99Latency = Number((latency * 3.15 + (index % 4) * 4).toFixed(2));

  return {
    latency_ms: latency,
    throughput_ops_sec: throughput,
    p99_latency: p99Latency,
  };
}

function buildSeedDocument(index) {
  const serverCfg = SERVER_CONFIGS[index % SERVER_CONFIGS.length];
  const clientCfg = CLIENT_CONFIGS[Math.floor(index / SERVER_CONFIGS.length) % CLIENT_CONFIGS.length];
  const envCfg = ENVIRONMENTS[index % ENVIRONMENTS.length];

  return {
    timestamp: new Date(BASE_TIMESTAMP + index * 60000),
    database: {
      type: 'PostgreSQL',
      version: '16.1',
    },
    environment: envCfg,
    config: {
      server: serverCfg,
      client: clientCfg,
    },
    metrics: buildMetrics(serverCfg, clientCfg, index),
  };
}

function generateDocuments(count = 100) {
  return Array.from({ length: count }, (_, idx) => buildSeedDocument(idx));
}

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    const documents = generateDocuments(100);
    const operations = documents.map((doc) => ({
      updateOne: {
        filter: { timestamp: doc.timestamp },
        update: { $set: doc },
        upsert: true,
      },
    }));

    await Result.bulkWrite(operations, { ordered: false });
    console.log('100 performance result docs seeded/updated.');
  } catch (error) {
    console.error('Failed to seed database:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
