const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');

class AuthService {
  async register(userData) {
    const { email, password, name, phone, nisn, school_name, major, birth_date, address, applied_program } = userData;
    
    // Check if email exists
    const existingUser = await db('users').where({ email }).first();
    if (existingUser) {
      throw new Error('Email already registered');
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, 12);

    // Create user
    const [user] = await db('users')
      .insert({
        email,
        password_hash,
        name,
        phone,
        role: 'student',
      })
      .returning('*');

    // Create student profile
    const [student] = await db('students')
      .insert({
        user_id: user.id,
        nisn,
        school_name,
        major,
        birth_date,
        address,
      })
      .returning('*');

    // Create registration
    const registration_no = `REG-${Date.now()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    const [registration] = await db('registrations')
      .insert({
        student_id: student.id,
        registration_no,
        applied_program,
        status: 'pending',
      })
      .returning('*');

    return { userId: user.id, registrationId: registration.id, registrationNo: registration_no };
  }

  async login(email, password) {
    const user = await db('users').where({ email }).first();
    
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }

    const accessToken = this.generateAccessToken(user);
    const refreshToken = this.generateRefreshToken(user);

    // Store hashed refresh token
    const tokenHash = await bcrypt.hash(refreshToken, 10);
    await db('refresh_tokens').insert({
      user_id: user.id,
      token_hash: tokenHash,
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  generateAccessToken(user) {
    return jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m' }
    );
  }

  generateRefreshToken(user) {
    return jwt.sign(
      { id: user.id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
    );
  }

  async refreshAccessToken(refreshToken) {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    
    const user = await db('users').where({ id: decoded.id }).first();
    if (!user) {
      throw new Error('User not found');
    }

    const accessToken = this.generateAccessToken(user);
    return { accessToken };
  }

  async logout(userId, refreshToken) {
    await db('refresh_tokens')
      .where({ user_id: userId })
      .delete();
  }
}

module.exports = new AuthService();