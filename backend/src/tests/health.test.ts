import request from 'supertest';
import express from 'express';
import healthRoutes from '../routes/health.routes';

const app = express();
app.use(express.json());
app.use('/', healthRoutes);

describe('Health Routes', () => {
  it('GET /health should return 200 OK', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('up');
  });

  it('GET /live should return 200 OK', async () => {
    const res = await request(app).get('/live');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('up');
  });
});
