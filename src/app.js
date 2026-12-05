'use strict';

const express = require('express');

/**
 * Builds the Express application.
 *
 * Deliberately exported WITHOUT calling `.listen()` so that tests (Jest +
 * supertest) can drive it in-process. The thin `bin/server.js` entry point
 * is the only place that actually binds a port.
 *
 * Bootstrap scope: a single trivial health-check route, proving the
 * Express + Jest + supertest toolchain works end-to-end. The real
 * `/api/login` and `/api/home` routes (and the fixture-data module they
 * read from) are future work — see docs/bootstrap.md and bootstrap_plan.md.
 */
function createApp() {
  const app = express();
  app.use(express.json());

  app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'MBQuickDemoMockBackend02' });
  });

  return app;
}

module.exports = createApp;
