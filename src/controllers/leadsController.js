const { parseCsvFile } = require('../utils/csv');
const store = require('../store');
const fs = require('fs');

module.exports.uploadLeads = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'CSV file is required (multipart/form-data, field name: file)' });
    const records = await parseCsvFile(req.file.path);

    // simple normalization: keep only required columns
    const leads = records.map(r => ({
      name: r.name || '',
      role: r.role || '',
      company: r.company || '',
      industry: r.industry || '',
      location: r.location || '',
      linkedin_bio: r.linkedin_bio || ''
    }));

    store.leads = leads;
    // remove uploaded file
    fs.unlink(req.file.path, () => {});
    res.status(201).json({ message: `Uploaded ${leads.length} leads` });
  } catch (err) {
    next(err);
  }
};
