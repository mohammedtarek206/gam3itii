const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  titleEn: { type: String, default: '' },
  description: { type: String, required: true },
  descriptionEn: { type: String, default: '' },
  location: { type: String, required: true },
  locationEn: { type: String, default: '' },
  type: { type: String, enum: ['fulltime', 'parttime', 'volunteer', 'remote'], default: 'fulltime' },
  requirements: [{ type: String }],
  requirementsEn: [{ type: String }],
  qualifications: [{ type: String }],
  qualificationsEn: [{ type: String }],
  conditions: [{ type: String }],
  conditionsEn: [{ type: String }],
  tasks: [{ type: String }],
  tasksEn: [{ type: String }],
  salary: { type: String },
  deadline: { type: Date },
  status: { type: String, enum: ['open', 'closed'], default: 'open' },
  applicantCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Job', jobSchema);
