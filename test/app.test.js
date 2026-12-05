'use strict';

const request = require('supertest');
const createApp = require('../src/app');

describe('GET /health', () => {
  it('returns 200 with a trivial status payload', async () => {
    const app = createApp();

    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok', service: 'MBQuickDemoMockBackend02' });
  });
});
