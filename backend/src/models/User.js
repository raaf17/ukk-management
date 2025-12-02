const db = require('../config/database');

class User {
  static async findById(id) {
    return db('users')
      .where({ id })
      .select('id', 'email', 'name', 'role', 'phone', 'created_at', 'updated_at')
      .first();
  }

  static async findByEmail(email) {
    return db('users').where({ email }).first();
  }

  static async create(userData) {
    const [user] = await db('users')
      .insert(userData)
      .returning(['id', 'email', 'name', 'role', 'phone', 'created_at']);
    return user;
  }

  static async update(id, userData) {
    await db('users')
      .where({ id })
      .update({ ...userData, updated_at: new Date() });
    return this.findById(id);
  }

  static async delete(id) {
    return db('users').where({ id }).delete();
  }

  static async findAll(filters = {}) {
    let query = db('users').select('id', 'email', 'name', 'role', 'phone', 'created_at');
    
    if (filters.role) {
      query = query.where({ role: filters.role });
    }
    
    if (filters.search) {
      query = query.where(function() {
        this.where('name', 'ilike', `%${filters.search}%`)
            .orWhere('email', 'ilike', `%${filters.search}%`);
      });
    }
    
    return query.orderBy('created_at', 'desc');
  }

  static async countByRole() {
    return db('users')
      .select('role')
      .count('* as count')
      .groupBy('role');
  }
}

module.exports = User;