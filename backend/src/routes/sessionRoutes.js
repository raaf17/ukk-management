const express = require('express');
const { authenticate, authorize } = require('../middlewares/auth');
const db = require('../config/database');
const ApiResponse = require('../utils/responses');
const qrService = require('../services/qrService');

const router = express.Router();

// Create session
router.post('/', authenticate, authorize('admin', 'committee'), async (req, res) => {
  try {
    const { name, date, start_time, end_time, room_id, capacity, notes } = req.body;

    const [session] = await db('sessions')
      .insert({
        name,
        date,
        start_time,
        end_time,
        room_id,
        capacity,
        notes,
        created_by: req.user.id,
      })
      .returning('*');

    return ApiResponse.success(res, session, 'Session created', 201);
  } catch (error) {
    return ApiResponse.error(res, error.message, 500);
  }
});

// Get all sessions
router.get('/', authenticate, async (req, res) => {
  try {
    const sessions = await db('sessions')
      .leftJoin('rooms', 'sessions.room_id', 'rooms.id')
      .select(
        'sessions.*',
        'rooms.name as room_name',
        'rooms.location as room_location'
      )
      .orderBy('sessions.date', 'desc');

    return ApiResponse.success(res, sessions);
  } catch (error) {
    return ApiResponse.error(res, error.message, 500);
  }
});

// Assign registrations to session
router.post('/:id/assign', authenticate, authorize('admin', 'committee'), async (req, res) => {
  try {
    const { id } = req.params;
    const { registration_ids } = req.body;

    const session = await db('sessions').where('id', id).first();
    if (!session) {
      return ApiResponse.error(res, 'Session not found', 404);
    }

    const schedules = [];
    for (let i = 0; i < registration_ids.length; i++) {
      const qrData = {
        type: 'ukk:participant',
        registration_id: registration_ids[i],
        session_id: id,
      };
      const qrCode = await qrService.generateQRCode(qrData);

      schedules.push({
        session_id: id,
        registration_id: registration_ids[i],
        seat_no: `S${String(i + 1).padStart(3, '0')}`,
        qr_code: qrCode,
      });
    }

    await db('schedules').insert(schedules);

    return ApiResponse.success(res, { assigned: schedules.length }, 'Registrations assigned');
  } catch (error) {
    return ApiResponse.error(res, error.message, 500);
  }
});

// Get session participants
router.get('/:id/participants', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const participants = await db('schedules')
      .join('registrations', 'schedules.registration_id', 'registrations.id')
      .join('students', 'registrations.student_id', 'students.id')
      .join('users', 'students.user_id', 'users.id')
      .where('schedules.session_id', id)
      .select(
        'schedules.*',
        'users.name',
        'students.nisn',
        'students.school_name',
        'registrations.registration_no',
        'registrations.applied_program'
      )
      .orderBy('schedules.seat_no');

    return ApiResponse.success(res, participants);
  } catch (error) {
    return ApiResponse.error(res, error.message, 500);
  }
});

// Batch generate participant cards
router.post('/:id/batch-qrcode', authenticate, authorize('admin', 'committee'), async (req, res) => {
  try {
    const { id } = req.params;
    const zipBuffer = await qrService.batchGenerateCards(id);

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename=participant-cards-${id}.zip`);
    res.send(zipBuffer);
  } catch (error) {
    return ApiResponse.error(res, error.message, 500);
  }
});

module.exports = router;