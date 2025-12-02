const request = require('supertest');
const app = require('../src/app');
const db = require('../src/config/database');

describe('Auth API', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new student successfully', async () => {
      const userData = {
        email: 'student@test.com',
        password: 'password123',
        name: 'Test Student',
        phone: '08123456789',
        nisn: '1234567890',
        school_name: 'SMK Test',
        major: 'RPL',
        birth_date: '2005-01-01',
        address: 'Jl. Test No. 123',
        applied_program: 'Web Development',
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('userId');
      expect(response.body.data).toHaveProperty('registrationId');
      expect(response.body.data).toHaveProperty('registrationNo');

      // Verify user was created
      const user = await db('users').where({ email: userData.email }).first();
      expect(user).toBeDefined();
      expect(user.role).toBe('student');
    });

    it('should fail with duplicate email', async () => {
      const userData = {
        email: 'duplicate@test.com',
        password: 'password123',
        name: 'Test Student',
        phone: '08123456789',
        nisn: '1234567890',
        school_name: 'SMK Test',
        major: 'RPL',
        birth_date: '2005-01-01',
        address: 'Jl. Test No. 123',
        applied_program: 'Web Development',
      };

      await request(app).post('/api/auth/register').send(userData);
      
      const response = await request(app)
        .post('/api/auth/register')
        .send(userData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.message).toContain('already registered');
    });

    it('should fail with invalid data', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'invalid-email',
          password: '123', // Too short
        })
        .expect(422);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      // Create test user
      await request(app).post('/api/auth/register').send({
        email: 'login@test.com',
        password: 'password123',
        name: 'Login Test',
        phone: '08123456789',
        nisn: '1234567891',
        school_name: 'SMK Test',
        major: 'RPL',
        birth_date: '2005-01-01',
        address: 'Jl. Test',
        applied_program: 'Web Development',
      });
    });

    it('should login successfully with correct credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'login@test.com',
          password: 'password123',
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('accessToken');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data.user.email).toBe('login@test.com');
    });

    it('should fail with incorrect password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'login@test.com',
          password: 'wrongpassword',
        })
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    it('should fail with non-existent email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@test.com',
          password: 'password123',
        })
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});