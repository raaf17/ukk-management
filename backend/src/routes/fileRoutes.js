const express = require('express');
const multer = require('multer');
const fileController = require('../controllers/fileController');
const { authenticate } = require('../middlewares/auth');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, JPG, and PNG allowed.'));
    }
  },
});

router.post('/', authenticate, upload.single('file'), fileController.upload);
router.get('/:id', authenticate, fileController.getFile);

module.exports = router;