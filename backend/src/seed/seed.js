require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Incident = require('../models/Incident');
const Comment = require('../models/Comment');

const users = [
  { name: 'Aarav Sharma', email: 'aarav@opspulse.dev', role: 'SRE' },
  { name: 'Priya Patel', email: 'priya@opspulse.dev', role: 'DevOps Engineer' },
  { name: 'Rohan Mehta', email: 'rohan@opspulse.dev', role: 'Developer' },
  { name: 'Sneha Iyer', email: 'sneha@opspulse.dev', role: 'Team Lead' },
  { name: 'Karan Singh', email: 'karan@opspulse.dev', role: 'Developer' },
];

// [title, description, severity, status, assigneeIndex (or null)]
const incidentData = [
  ['Payment gateway timeouts', 'Checkout requests to the payment provider time out after 30s for ~20% of users.', 'Critical', 'Investigating', 0],
  ['Production database CPU at 95%', 'Primary MongoDB node CPU is saturated since the evening deploy.', 'Critical', 'Open', 1],
  ['Login API returning 500', 'Auth service throws unhandled exception when refresh token is missing.', 'High', 'Monitoring', 2],
  ['CDN serving stale assets', 'Old JS bundle is served after release 2.4.1, causing UI errors.', 'High', 'Open', 1],
  ['Slow dashboard queries', 'Analytics dashboard takes more than 8s to load for large accounts.', 'Medium', 'Investigating', 2],
  ['Memory leak in notification worker', 'Worker memory grows 50MB/hour and restarts every night.', 'High', 'Investigating', 4],
  ['Email delivery delays', 'Transactional emails are delayed by 10-15 minutes.', 'Medium', 'Monitoring', 3],
  ['SSL certificate expiring soon', 'Certificate for api.example.com expires in 5 days.', 'Medium', 'Open', null],
  ['Broken image upload on mobile', 'Uploads over 5MB fail on Android Chrome.', 'Low', 'Open', 4],
  ['Typo in error page', 'Error page says "Somthing went wrong".', 'Low', 'Resolved', 2],
  ['Redis cache eviction spike', 'Cache hit rate dropped from 92% to 60% after config change.', 'High', 'Resolved', 0],
  ['Log pipeline dropping events', 'Fluentd buffer overflow causing missing logs in dashboards.', 'Medium', 'Resolved', 1],
];

const run = async () => {
  await connectDB(process.env.MONGO_URI);
  await Promise.all([User.deleteMany(), Incident.deleteMany(), Comment.deleteMany()]);

  const createdUsers = await User.insertMany(users);

  const incidents = [];
  for (const [title, description, severity, status, a] of incidentData) {
    const assignee = a === null ? null : createdUsers[a];
    const activity = [{ action: 'created', message: `Incident created with ${severity} severity` }];
    if (assignee) activity.push({ action: 'assigned', message: `Assigned to ${assignee.name}` });
    if (status !== 'Open') activity.push({ action: 'status_changed', message: `Status changed from Open to ${status}` });
    incidents.push(await Incident.create({
      title, description, severity, status, assignee: assignee?._id || null, activity,
      resolvedAt: status === 'Resolved' ? new Date() : null,
    }));
  }

  await Comment.insertMany([
    { incident: incidents[0]._id, author: createdUsers[0]._id, text: 'Provider status page shows degraded performance. Raising a ticket.' },
    { incident: incidents[0]._id, author: createdUsers[3]._id, text: 'Please enable the fallback gateway if no fix in 30 minutes.' },
    { incident: incidents[1]._id, author: createdUsers[1]._id, text: 'Looks like a missing index on the orders collection.' },
    { incident: incidents[2]._id, author: createdUsers[2]._id, text: 'Hotfix deployed. Monitoring error rates.' },
  ]);

  console.log(`Seeded ${createdUsers.length} users, ${incidents.length} incidents, 4 comments`);
  await mongoose.disconnect();
};

run().catch((err) => { console.error('Seeding failed:', err.message); process.exit(1); });
