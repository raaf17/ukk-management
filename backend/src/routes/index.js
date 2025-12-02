const express = require('express');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const registrationRoutes = require('./registrationRoutes');
const fileRoutes = require('./fileRoutes');
const sessionRoutes = require('./sessionRoutes');
const announcementRoutes = require('./announcementRoutes');
const reportRoutes = require('./reportRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/registrations', registrationRoutes);
router.use('/uploads', fileRoutes);
router.use('/sessions', sessionRoutes);
router.use('/announcements', announcementRoutes);
router.use('/reports', reportRoutes);

router.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

module.exports = router;