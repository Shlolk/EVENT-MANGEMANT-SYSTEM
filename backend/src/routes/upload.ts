import { Router } from 'express';
import { authenticate, authorize } from '../middlewares/auth';
import { uploadSingle, uploadMultiple } from '../middlewares/upload';
import { sendSuccess, sendCreated } from '../utils/response';

const router = Router();

router.post('/single', authenticate, uploadSingle, (req, res) => {
  const file = req.file;
  sendSuccess(res, {
    data: {
      filename: file?.filename,
      url: file ? `/uploads/${file.filename}` : null,
      size: file?.size,
      mimetype: file?.mimetype,
    },
    message: 'File uploaded',
  });
});

router.post('/multiple', authenticate, uploadMultiple, (req, res) => {
  const files = req.files as Express.Multer.File[];
  sendSuccess(res, {
    data: files.map((f) => ({
      filename: f.filename,
      url: `/uploads/${f.filename}`,
      size: f.size,
      mimetype: f.mimetype,
    })),
    message: 'Files uploaded',
  });
});

export default router;
