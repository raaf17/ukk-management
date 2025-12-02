const express = require('express');
const { authenticate, authorize } = require('../middlewares/auth');
const db = require('../config/database');
const bcrypt = require('bcryptjs');
const ApiResponse = require('../utils/responses');

const router = express.Router();

// Get all users (Admin only)
router.get('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { role } = req.query;
    
    let query = db('users').select('id', 'email', 'name', 'role', 'phone', 'created_at');
    
    if (role) {
      query = query.where('role', role);
    }

    const users = await query.orderBy('created_at', 'desc');
    return ApiResponse.success(res, users);
  } catch (error) {
    return ApiResponse.error(res, error.message, 500);
  }
});

// Create user (Admin only)
router.post('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { email, password, name, role, phone } = req.body;

    const existingUser = await db('users').where({ email }).first();
    if (existingUser) {
      return ApiResponse.error(res, 'Email already exists', 400);
    }

    const password_hash = await bcrypt.hash(password, 12);

    const [user] = await db('users')
      .insert({ email, password_hash, name, role, phone })
      .returning(['id', 'email', 'name', 'role', 'phone']);

    return ApiResponse.success(res, user, 'User created', 201);
  } catch (error) {
    return ApiResponse.error(res, error.message, 500);
  }
});

// Update user
router.put('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, role } = req.body;

    await db('users')
      .where('id', id)
      .update({ name, phone, role, updated_at: new Date() });

    const user = await db('users')
      .where('id', id)
      .select('id', 'email', 'name', 'role', 'phone')
      .first();

    return ApiResponse.success(res, user, 'User updated');
  } catch (error) {
    return ApiResponse.error(res, error.message, 500);
  }
});

// Delete user
router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    await db('users').where('id', id).delete();

    return ApiResponse.success(res, null, 'User deleted');
  } catch (error) {
    return ApiResponse.error(res, error.message, 500);
  }
});

module.exports = router;