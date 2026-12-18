process.env.NODE_ENV = 'test';
require('dotenv').config();
const dns = require('dns');
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const User = require('../src/models/User');
const Incident = require('../src/models/Incident');
const Comment = require('../src/models/Comment');
const Service = require('../src/models/Service');
const Postmortem = require('../src/models/Postmortem');
const ActionItem = require('../src/models/ActionItem');

dns.setServers(['8.8.8.8', '1.1.1.1']);
jest.setTimeout(30000);

let agent, userId, serviceId;

beforeAll(async () => {
  const testUri = process.env.MONGO_URI.replace('/opspulse?', '/opspulse_test?');
  await mongoose.connect(testUri);
  await Promise.all([
    User.deleteMany(),
    Incident.deleteMany(),
    Comment.deleteMany(),
    Service.deleteMany(),
    Postmortem.deleteMany(),
    ActionItem.deleteMany(),
  ]);
  agent = request.agent(app);
});

afterAll(async () => {
  await Promise.all([
    User.deleteMany(),
    Incident.deleteMany(),
    Comment.deleteMany(),
    Service.deleteMany(),
    Postmortem.deleteMany(),
    ActionItem.deleteMany(),
  ]);
  await mongoose.disconnect();
});

describe('Auth & Protected Routes', () => {
  test('blocks unauthenticated access to private endpoints with 401', async () => {
    const res = await request(app).get('/api/incidents');
    expect(res.status).toBe(401);
  });

  test('rejects Admin role on public registration with 400 and registers valid user', async () => {
    const adminAttempt = await agent.post('/api/auth/register').send({
      name: 'Alice Engineer',
      email: 'alice@opspulse.dev',
      password: 'password123',
      role: 'Admin',
    });
    expect(adminAttempt.status).toBe(400);

    const res = await agent.post('/api/auth/register').send({
      name: 'Alice Engineer',
      email: 'alice@opspulse.dev',
      password: 'password123',
      role: 'SRE',
    });
    expect(res.status).toBe(201);
    expect(res.body.data.role).toBe('SRE');
    expect(res.body.data.passwordHash).toBeUndefined();
    userId = res.body.data._id;
  });

  test('prevents duplicate registration with 409', async () => {
    const res = await agent.post('/api/auth/register').send({
      name: 'Alice 2',
      email: 'alice@opspulse.dev',
      password: 'password123',
    });
    expect(res.status).toBe(409);
  });

  test('rejects invalid login with 401 and accepts valid login', async () => {
    const bad = await request(app).post('/api/auth/login').send({
      email: 'alice@opspulse.dev',
      password: 'wrongpassword',
    });
    expect(bad.status).toBe(401);

    const good = await agent.post('/api/auth/login').send({
      email: 'alice@opspulse.dev',
      password: 'password123',
    });
    expect(good.status).toBe(200);

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.data.email).toBe('alice@opspulse.dev');
  });
});

describe('Services, Incidents, Postmortems, Action Items & Analytics', () => {
  test('creates and lists services', async () => {
    const res = await agent.post('/api/services').send({
      name: 'Checkout API',
      description: 'Handles payments',
      owner: 'Payments Team',
      environment: 'Production',
      criticality: 'Critical',
    });
    expect(res.status).toBe(201);
    serviceId = res.body.data._id;

    const list = await agent.get('/api/services');
    expect(list.status).toBe(200);
    expect(list.body.data.some((s) => s.name === 'Checkout API')).toBe(true);
  });

  test('full incident -> comment -> resolve -> postmortem -> action item workflow', async () => {
    const incRes = await agent.post('/api/incidents').send({
      title: 'Checkout 502 spike',
      description: 'Upstream gateway timing out',
      severity: 'Critical',
      service: serviceId,
      assignee: userId,
    });
    expect(incRes.status).toBe(201);
    const incId = incRes.body.data._id;

    const comRes = await agent.post(`/api/incidents/${incId}/comments`).send({
      author: userId,
      text: 'Rolled back gateway config',
    });
    expect(comRes.status).toBe(201);

    const resUpdate = await agent.put(`/api/incidents/${incId}`).send({ status: 'Resolved' });
    expect(resUpdate.status).toBe(200);
    expect(resUpdate.body.data.resolvedAt).not.toBeNull();

    const pmRes = await agent.post(`/api/postmortems/generate/${incId}`);
    expect(pmRes.status).toBe(201);
    expect(pmRes.body.data.timeline.length).toBeGreaterThanOrEqual(2);

    const pmEdit = await agent.put(`/api/postmortems/${pmRes.body.data._id}`).send({
      rootCause: 'Misconfigured timeout on ingress',
      status: 'Published',
    });
    expect(pmEdit.status).toBe(200);
    expect(pmEdit.body.data.status).toBe('Published');

    const aiRes = await agent.post('/api/action-items').send({
      title: 'Add ingress timeout alert',
      incident: incId,
      assignee: userId,
      priority: 'High',
      dueDate: new Date(Date.now() - 86400000).toISOString(),
    });
    expect(aiRes.status).toBe(201);

    const overdue = await agent.get('/api/action-items?overdue=true');
    expect(overdue.status).toBe(200);
    expect(overdue.body.data.length).toBe(1);

    const stats = await agent.get('/api/dashboard/stats');
    expect(stats.status).toBe(200);
    expect(stats.body.data.total).toBe(1);
    expect(stats.body.data.resolved).toBe(1);
    expect(stats.body.data.overdueActionItems).toBe(1);
    expect(stats.body.data.byService[0].name).toBe('Checkout API');
  });
});
