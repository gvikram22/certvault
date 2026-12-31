
import Certificate from '../models/Certificate.js';
import { unlink } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsDirectory = path.resolve(__dirname, '../uploads');
// ADD CERTIFICATE
export const addCertificate = async (req, res) => {
  try {
    const { name, holder, issuer, issued, expires } = req.body;

    // DEBUG: Check uploaded file and received form data
    console.log('Uploaded file:', req.file);
    console.log('Received body:', req.body);

    if (!name || !holder) {
      return res.status(400).json({
        message: 'Certificate name and holder are required',
      });
    }

    // Get uploaded file path
    const fileUrl = req.file
      ? `/uploads/${req.file.filename}`
      : '';

    const certificate = await Certificate.create({
      name,
      holder,
      issuer,
      issued: issued || null,
      expires: expires || null,
      fileUrl,
      user: req.user.id,
    });

    res.status(201).json({
      message: 'Certificate added successfully',
      certificate,
    });

  } catch (error) {
    console.error('Add certificate error:', error);

    res.status(500).json({
      message: 'Failed to add certificate',
    });
  }
};

// GET ALL CERTIFICATES
export const getCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find({
      user: req.user.id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: certificates.length,
      certificates,
    });

  } catch (error) {
    console.error('Get certificates error:', error);

    res.status(500).json({
      message: 'Failed to fetch certificates',
    });
  }
};

// GET SINGLE CERTIFICATE
export const getCertificateById = async (req, res) => {
  try {
    const certificate = await Certificate.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!certificate) {
      return res.status(404).json({
        message: 'Certificate not found',
      });
    }

    res.status(200).json({ certificate });

  } catch (error) {
    console.error('Get single certificate error:', error);

    res.status(500).json({
      message: 'Failed to fetch certificate',
    });
  }
};

// UPDATE CERTIFICATE
export const updateCertificate = async (req, res) => {
  try {
    const allowedFields = [
      'name',
      'holder',
      'issuer',
      'issued',
      'expires',
      'fileUrl',
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const certificate = await Certificate.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!certificate) {
      return res.status(404).json({
        message: 'Certificate not found',
      });
    }

    res.status(200).json({
      message: 'Certificate updated successfully',
      certificate,
    });

  } catch (error) {
    console.error('Update certificate error:', error);

    res.status(500).json({
      message: 'Failed to update certificate',
    });
  }
};

// DELETE CERTIFICATE
// DELETE CERTIFICATE
export const deleteCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!certificate) {
      return res.status(404).json({
        message: 'Certificate not found',
      });
    }

    // Delete the uploaded physical file
    if (certificate.fileUrl?.startsWith('/uploads/')) {
      const filename = path.basename(certificate.fileUrl);
      const filePath = path.join(uploadsDirectory, filename);

      try {
        await unlink(filePath);
        console.log('Certificate file deleted:', filename);
      } catch (fileError) {
        if (fileError.code !== 'ENOENT') {
          console.error('File deletion error:', fileError);
        }
      }
    }

    res.status(200).json({
      message: 'Certificate and uploaded file deleted successfully',
    });

  } catch (error) {
    console.error('Delete certificate error:', error);

    res.status(500).json({
      message: 'Failed to delete certificate',
    });
  }
};

// DASHBOARD STATISTICS
export const getCertificateStats = async (req, res) => {
  try {
    const certificates = await Certificate.find({
      user: req.user.id,
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const soonLimit = new Date(today);
    soonLimit.setDate(soonLimit.getDate() + 30);

    let valid = 0;
    let soon = 0;
    let expired = 0;

    certificates.forEach((certificate) => {
      if (!certificate.expires) {
        valid++;
        return;
      }

      const expiryDate = new Date(certificate.expires);
      expiryDate.setHours(0, 0, 0, 0);

      if (expiryDate < today) {
        expired++;
      } else if (expiryDate <= soonLimit) {
        soon++;
      } else {
        valid++;
      }
    });

    res.status(200).json({
      stats: {
        total: certificates.length,
        valid,
        soon,
        expired,
      },
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);

    res.status(500).json({
      message: 'Failed to fetch dashboard statistics',
    });
  }
};
