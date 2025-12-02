const db = require('../config/database');

class Room {
  static async findAll() {
    return db('rooms').orderBy('name', 'asc');
  }

  static async findById(id) {
    return db('rooms').where({ id }).first();
  }

  static async create(roomData) {
    const [room] = await db('rooms')
      .insert(roomData)
      .returning('*');
    return room;
  }

  static async update(id, roomData) {
    await db('rooms')
      .where({ id })
      .update({ ...roomData, updated_at: new Date() });
    return this.findById(id);
  }

  static async delete(id) {
    return db('rooms').where({ id }).delete();
  }

  static async getAvailableRooms(date, startTime, endTime) {
    const occupiedRoomIds = await db('sessions')
      .where({ date })
      .where(function() {
        this.whereBetween('start_time', [startTime, endTime])
            .orWhereBetween('end_time', [startTime, endTime])
            .orWhere(function() {
              this.where('start_time', '<=', startTime)
                  .where('end_time', '>=', endTime);
            });
      })
      .pluck('room_id');

    return db('rooms')
      .whereNotIn('id', occupiedRoomIds)
      .orderBy('name', 'asc');
  }
}

module.exports = Room;