const request = require('supertest');
const app = require('../src/app');
const db = require('../src/config/database');
const bcrypt = require('bcryptjs');

describe('Registration API', () => {
  let studentToken, committeeToken, adminToken;
  let studentId, registrationId;

  beforeEach(async () => {
    // Create test users
    const passwordHash = await bcrypt.hash('password123', 12);

    const [admin] = await db('users').insert({
      email: 'admin@test.com',
      password_hash: passwordHash,
      name: 'Admin',
      role: 'admin',
    }).returning('*');

    const [committee] = await db('users').insert({
      email: 'committee@test.com',
      password_hash: passwordHash,
      name: 'Committee',
      role: 'committee',
    }).returning('*');

    const [student] = await db('users').insert({
      email: 'student@test.com',
      password_hash: passwordHash,
      name: 'Student',
      role: 'student',
    }).returning('*');

    studentId = student.id;

    // Create student profile and registration
    const [studentProfile] = await db('students').insert({
      user_id: student.id,
      nisn: '1234567890',
      school_name: 'SMK Test',
      major: 'RPL',
    }).returning('*');

    const [registration] = await db('registrations').insert({
      student_id: studentProfile.id,
      registration_no: 'REG-TEST-001',
      applied_program: 'Web Development',
      status: 'pending',
    }).returning('*');

    registrationId = registration.id;

    // Get tokens
    const studentLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student@test.com', password: 'password123' });
    studentToken = studentLogin.body.data.accessToken;

    const committeeLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'committee@test.com', password: 'password123' });
    committeeToken = committeeLogin.body.data.accessToken;

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@test.com', password: 'password123' });
    adminToken = adminLogin.body.data.accessToken;
  });

  describe('GET /api/registrations', () => {
    it('should get all registrations for admin', async () => {
      const response = await request(app)
        .get('/api/registrations')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.registrations).toHaveLength(1);
    });

    it('should filter by status', async () => {
      const response = await request(app)
        .get('/api/registrations?status=pending')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.data.registrations).toHaveLength(1);
    });

    it('should fail without authentication', async () => {
      await request(app)
        .get('/api/registrations')
        .expect(401);
    });
  });

  describe('PATCH /api/registrations/:id/status', () => {
    it('should update registration status by committee', async () => {
      const response = await request(app)
        .patch(`/api/registrations/${registrationId}/status`)
        .set('Authorization', `Bearer ${committeeToken}`)
        .send({
          status: 'verified',
          notes: 'All documents verified',
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('verified');

      // Verify in database
      const registration = await db('registrations')
        .where('id', registrationId)
        .first();
      expect(registration.status).toBe('verified');
      expect(registration.verified_at).toBeDefined();
    });

    it('should fail when student tries to update status', async () => {
      await request(app)
        .patch(`/api/registrations/${registrationId}/status`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ status: 'verified' })
        .expect(403);
    });
  });

  describe('GET /api/registrations/:id/qrcode', () => {
    it('should generate QR code for registration', async () => {
      const response = await request(app)
        .get(`/api/registrations/${registrationId}/qrcode`)
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('qrCode');
      expect(response.body.data.qrCode).toContain('data:image');
    });
  });
});