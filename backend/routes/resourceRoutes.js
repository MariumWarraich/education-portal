const express = require('express');
const Resource = require('../models/Resource');
const Progress = require('../models/Progress');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/resources  (supports ?subject=&level=&type=&search=)
router.get('/', async (req, res) => {
  try {
    const { subject, level, type, search } = req.query;
    const filter = {};
    if (subject) filter.subject = subject;
    if (level) filter.level = level;
    if (type) filter.type = type;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const resources = await Resource.find(filter).sort({ createdAt: -1 });
    res.json(resources);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch resources', error: err.message });
  }
});

// GET /api/resources/:id
router.get('/:id', async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ message: 'Resource not found' });
    res.json(resource);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch resource', error: err.message });
  }
});

// POST /api/resources/:id/view  - mark a resource as viewed (logged-in student)
router.post('/:id/view', protect, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) return res.status(404).json({ message: 'Resource not found' });

    const progress = await Progress.findOneAndUpdate(
      { user: req.user.id },
      {
        $addToSet: { resourcesViewed: resource._id },
        $set: { lastActivityDate: new Date() },
      },
      { upsert: true, new: true }
    );

    res.json({ message: 'Marked as viewed', resourcesViewed: progress.resourcesViewed.length });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update progress', error: err.message });
  }
});

// POST /api/resources  (admin only)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { title, description, subject, level, type, url, content } = req.body;
    if (!title || !description || !subject) {
      return res.status(400).json({ message: 'title, description and subject are required' });
    }
    const resource = await Resource.create({
      title, description, subject, level, type, url, content,
      createdBy: req.user.id,
    });
    res.status(201).json(resource);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create resource', error: err.message });
  }
});

// PUT /api/resources/:id  (admin only)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const resource = await Resource.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!resource) return res.status(404).json({ message: 'Resource not found' });
    res.json(resource);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update resource', error: err.message });
  }
});

// DELETE /api/resources/:id  (admin only)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const resource = await Resource.findByIdAndDelete(req.params.id);
    if (!resource) return res.status(404).json({ message: 'Resource not found' });
    res.json({ message: 'Resource deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete resource', error: err.message });
  }
});

module.exports = router;
