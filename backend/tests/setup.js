const db = require('../src/config/database');

beforeAll(async () => {
  // Run migrations
  await db.migrate.latest();
});

afterAll(async () => {
  // Rollback migrations and close connection
  await db.migrate.rollback();
  await db.destroy();
});

beforeEach(async () => {
  // Clean all tables before each test
  await db('audit_logs').del();
  await db('schedules').del();
  await db('files').del();
  await db('announcements').del();
  await db('sessions').del();
  await db('rooms').del();
  await db('registrations').del();
  await db('students').del();
  await db('refresh_tokens').del();
  await db('users').del();
});