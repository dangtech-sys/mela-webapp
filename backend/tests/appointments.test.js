const request=require('supertest'); const {app,pool}=require('../app');
const ensure=async()=>{ await pool.query(`CREATE TABLE IF NOT EXISTS appointments ( id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT, datetime TIMESTAMPTZ NOT NULL DEFAULT NOW(), message TEXT, created_at TIMESTAMPTZ DEFAULT NOW(), status TEXT DEFAULT 'pending', approved_at TIMESTAMPTZ );`); };
beforeAll(async()=>{ await ensure(); });
afterAll(async()=>{ await pool.end(); });
describe('CRUD',()=>{
  let id;
  it('health', async()=>{ const r=await request(app).get('/api/health'); expect(r.status).toBe(200); });
  it('create', async()=>{ const r=await request(app).post('/api/appointments').send({name:'Test',email:'t@ex.com',datetime:'2025-09-01T10:00:00Z'}).set('Content-Type','application/json'); expect([200,201]).toContain(r.status); id=r.body.id; });
  it('list', async()=>{ const r=await request(app).get('/api/appointments'); expect(r.status).toBe(200); });
  it('read', async()=>{ const r=await request(app).get('/api/appointments/'+id); expect([200,404]).toContain(r.status); });
});