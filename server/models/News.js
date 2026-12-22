const mongoose = require('mongoose');

const newsSchema = new mongoose.Schema({
  title: {
    ar: { type: String, trim: true, required: true },
    en: { type: String, trim: true, default: '' }
  },
  summary: {
    ar: { type: String, trim: true, default: '' },
    en: { type: String, trim: true, default: '' }
  },
  content: {
    ar: { type: String, required: true },
    en: { type: String, default: '' }
  },
  mainImage: { type: String, default: '' },
  images: [{ type: String }],
  attachments: [
    {
      label: { type: String, trim: true, default: '' },
      url: { type: String, trim: true, required: true }
    }
  ],
  publishDate: { type: Date, default: Date.now },
  status: {
    type: String,
    enum: ['draft', 'published'],
    default: 'published'
  },
  isHidden: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

newsSchema.pre('save', function () {
  this.updatedAt = new Date();
});

module.exports = mongoose.model('News', newsSchema);
