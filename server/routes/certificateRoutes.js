
import express from 'express';
import upload from '../middleware/uploadMiddleware.js';
import {
  addCertificate,
  getCertificates,
  getCertificateById,
  updateCertificate,
  deleteCertificate,
  getCertificateStats,
} from '../controllers/certificateController.js';

import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// All certificate routes require authentication
router.use(authMiddleware);

// Dashboard statistics
router.get('/stats', getCertificateStats);

router.post('/', upload.single('certificateFile'), addCertificate);


// Get all certificates
router.get('/', getCertificates);

// Get single certificate
router.get('/:id', getCertificateById);

// Update certificate
router.put('/:id', updateCertificate);

// Delete certificate
router.delete('/:id', deleteCertificate);

export default router;
