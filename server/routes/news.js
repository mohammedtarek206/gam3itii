const express = require('express');
const router = express.Router();
const News = require('../models/News');
const { protect, authorize } = require('../middleware/auth');

function convertGDriveUrl(url) {
  if (!url || typeof url !== 'string') return '';
  url = url.trim();
  if (!url) return '';
  if (url.startsWith('https://lh3.googleusercontent.com/d/')) return url;

  let fileId = null;
  const fileMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  const idMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);

  if (fileMatch) fileId = fileMatch[1];
  else if (idMatch) fileId = idMatch[1];

  if (fileId) {
    return `https://lh3.googleusercontent.com/d/${fileId}`;
  }
  return url;
}

function processUrls(input) {
  if (!input) return [];
  const arr = Array.isArray(input) ? input : String(input).split('\n');
  return arr.map((u) => convertGDriveUrl(u)).filter(Boolean);
}

function processAttachments(input) {
  if (!input) return [];
  if (Array.isArray(input)) {
    return input
      .map((item) => {
        if (typeof item === 'string') {
          const url = convertGDriveUrl(item);
          return url ? { label: '', url } : null;
        }
        const url = convertGDriveUrl(item?.url || '');
        return url ? { label: (item?.label || '').trim(), url } : null;
      })
      .filter(Boolean);
  }
  return String(input)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split('|');
      if (parts.length >= 2) {
        const label = parts[0].trim();
        const url = convertGDriveUrl(parts.slice(1).join('|').trim());
        return url ? { label, url } : null;
      }
      const url = convertGDriveUrl(line);
      return url ? { label: '', url } : null;
    })
    .filter(Boolean);
}

// GET /api/news - Public (published & visible) with search and pagination
// For admin, pass ?all=true with valid token, or ?includeHidden=true
router.get('/', async (req, res) => {
  try {
    const { search, page = 1, limit = 9, all, status } = req.query;
    const filter = {};

    if (all !== 'true') {
      filter.status = 'published';
      filter.isHidden = { $ne: true };
    } else if (status && status !== 'all') {
      filter.status = status;
    }

    if (search && search.trim()) {
      const regex = { $regex: search.trim(), $options: 'i' };
      filter.$or = [
        { 'title.ar': regex },
        { 'title.en': regex },
        { 'summary.ar': regex },
        { 'summary.en': regex },
        { 'content.ar': regex },
        { 'content.en': regex }
      ];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10) || 9));
    const skip = (pageNum - 1) * limitNum;

    const [total, items] = await Promise.all([
      News.countDocuments(filter),
      News.find(filter)
        .sort({ order: 1, publishDate: -1, createdAt: -1 })
        .skip(all === 'true' ? 0 : skip)
        .limit(all === 'true' ? 200 : limitNum)
    ]);

    res.json({
      success: true,
      count: items.length,
      total,
      page: pageNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
      data: items
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/news/:id - Public
router.get('/:id', async (req, res) => {
  try {
    const item = await News.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'الخبر غير موجود' });
    }
    res.json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/news - Admin / Content Manager / Editor
router.post(
  '/',
  protect,
  authorize('superadmin', 'admin', 'content_manager', 'editor'),
  async (req, res) => {
    try {
      const {
        titleAr,
        titleEn,
        summaryAr,
        summaryEn,
        contentAr,
        contentEn,
        title,
        summary,
        content,
        mainImage,
        images,
        attachments,
        publishDate,
        status,
        isHidden,
        order
      } = req.body;

      const finalTitleAr = titleAr || title?.ar || (typeof title === 'string' ? title : '');
      const finalContentAr = contentAr || content?.ar || (typeof content === 'string' ? content : '');

      if (!finalTitleAr || !finalContentAr) {
        return res.status(400).json({
          success: false,
          message: 'يرجى إدخال عنوان الخبر وتفاصيله باللغة العربية على الأقل'
        });
      }

      const newsItem = await News.create({
        title: {
          ar: finalTitleAr,
          en: titleEn || title?.en || ''
        },
        summary: {
          ar: summaryAr || summary?.ar || (typeof summary === 'string' ? summary : ''),
          en: summaryEn || summary?.en || ''
        },
        content: {
          ar: finalContentAr,
          en: contentEn || content?.en || ''
        },
        mainImage: convertGDriveUrl(mainImage),
        images: processUrls(images),
        attachments: processAttachments(attachments),
        publishDate: publishDate ? new Date(publishDate) : new Date(),
        status: status === 'draft' ? 'draft' : 'published',
        isHidden: Boolean(isHidden),
        order: Number(order) || 0,
        createdBy: req.user._id
      });

      res.status(201).json({ success: true, data: newsItem });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// PUT /api/news/:id - Admin / Content Manager / Editor
router.put(
  '/:id',
  protect,
  authorize('superadmin', 'admin', 'content_manager', 'editor'),
  async (req, res) => {
    try {
      const existing = await News.findById(req.params.id);
      if (!existing) {
        return res.status(404).json({ success: false, message: 'الخبر غير موجود' });
      }

      const {
        titleAr,
        titleEn,
        summaryAr,
        summaryEn,
        contentAr,
        contentEn,
        title,
        summary,
        content,
        mainImage,
        images,
        attachments,
        publishDate,
        status,
        isHidden,
        order
      } = req.body;

      if (titleAr !== undefined || titleEn !== undefined || title !== undefined) {
        existing.title = {
          ar: titleAr ?? title?.ar ?? existing.title.ar,
          en: titleEn ?? title?.en ?? existing.title.en
        };
      }
      if (summaryAr !== undefined || summaryEn !== undefined || summary !== undefined) {
        existing.summary = {
          ar: summaryAr ?? summary?.ar ?? existing.summary.ar,
          en: summaryEn ?? summary?.en ?? existing.summary.en
        };
      }
      if (contentAr !== undefined || contentEn !== undefined || content !== undefined) {
        existing.content = {
          ar: contentAr ?? content?.ar ?? existing.content.ar,
          en: contentEn ?? content?.en ?? existing.content.en
        };
      }
      if (mainImage !== undefined) existing.mainImage = convertGDriveUrl(mainImage);
      if (images !== undefined) existing.images = processUrls(images);
      if (attachments !== undefined) existing.attachments = processAttachments(attachments);
      if (publishDate !== undefined) existing.publishDate = publishDate ? new Date(publishDate) : existing.publishDate;
      if (status !== undefined) existing.status = status === 'draft' ? 'draft' : 'published';
      if (isHidden !== undefined) existing.isHidden = Boolean(isHidden);
      if (order !== undefined) existing.order = Number(order) || 0;

      await existing.save();
      res.json({ success: true, data: existing });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// DELETE /api/news/:id - Admin / Content Manager / Editor
router.delete(
  '/:id',
  protect,
  authorize('superadmin', 'admin', 'content_manager', 'editor'),
  async (req, res) => {
    try {
      const deleted = await News.findByIdAndDelete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'الخبر غير موجود' });
      }
      res.json({ success: true, message: 'تم حذف الخبر بنجاح' });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

module.exports = router;
