const express = require('express');
const { authenticate, authorize } = require('../middlewares/auth');
const db = require('../config/database');
const ApiResponse = require('../utils/responses');
const csvParser = require('csv-parser');
const { Readable } = require('stream');

const router = express.Router();

// Create announcement
router.post('/', authenticate, authorize('admin', 'committee'), async (req, res) => {
  try {
    const { title, body, is_published } = req.body;

    const [announcement] = await db('announcements')
      .insert({
        title,
        body,
        is_published: is_published || false,
        published_at: is_published ? new Date() : null,
        created_by: req.user.id,
      })
      .returning('*');

    return ApiResponse.success(res, announcement, 'Announcement created', 201);
  } catch (error) {
    return ApiResponse.error(res, error.message, 500);
  }
});

// Get announcements
router.get('/', authenticate, async (req, res) => {
  try {
    let query = db('announcements')
      .join('users', 'announcements.created_by', 'users.id')
      .select('announcements.*', 'users.name as created_by_name');

    // Students only see published announcements
    if (req.user.role === 'student') {
      query = query.where('announcements.is_published', true);
    }

    const announcements = await query.orderBy('announcements.created_at', 'desc');

    return ApiResponse.success(res, announcements);
  } catch (error) {
    return ApiResponse.error(res, error.message, 500);
  }
});

// Import results from CSV
router.post('/import', authenticate, authorize('admin', 'committee'), async (req, res) => {
  try {
    const { csv_data } = req.body;
    
    const results = [];
    const stream = Readable.from([csv_data]);
    
    stream
      .pipe(csvParser())
      .on('data', (row) => {
        results.push(row);
      })
      .on('end', async () => {
        // Update registrations with results
        for (const row of results) {
          await db('registrations')
            .where('registration_no', row.registration_no)
            .update({
              status: 'completed',
              verification_notes: `Score: ${row.score}, Result: ${row.result}`,
            });
        }

        return ApiResponse.success(res, { imported: results.length }, 'Results imported');
      });
  } catch (error) {
    return ApiResponse.error(res, error.message, 500);
  }
});

module.exports = router;