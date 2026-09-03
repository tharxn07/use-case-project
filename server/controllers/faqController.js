const { FAQRepo } = require('../models/FAQ');

// @desc    Get all FAQs
// @route   GET /api/faqs
// @access  Public
const getFAQs = async (req, res) => {
  try {
    const { category, search } = req.query;
    const query = {};
    if (category) query.category = category;

    let faqs = await FAQRepo.find(query);

    if (search) {
      const q = search.toLowerCase();
      faqs = faqs.filter(f => 
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        (f.tags || []).some(t => t.toLowerCase().includes(q))
      );
    }

    res.json(faqs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new FAQ
// @route   POST /api/faqs
// @access  Private (Admin / Editor)
const createFAQ = async (req, res) => {
  try {
    const { question, answer, category = 'General', tags = [] } = req.body;

    if (!question || !answer) {
      return res.status(400).json({ message: 'Question and answer are required' });
    }

    const newFAQ = await FAQRepo.create({
      question,
      answer,
      category,
      tags: Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim()).filter(Boolean)
    });

    res.status(201).json(newFAQ);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Vote on FAQ helpfulness
// @route   POST /api/faqs/:id/vote
// @access  Public / Authenticated
const voteFAQ = async (req, res) => {
  try {
    let { type } = req.body; // 'helpful', 'notHelpful', 'up', 'down'
    if (type === 'up') type = 'helpful';
    if (type === 'down') type = 'notHelpful';

    if (!['helpful', 'notHelpful'].includes(type)) {
      return res.status(400).json({ message: 'Invalid vote type. Must be "helpful" or "notHelpful"' });
    }

    const updated = await FAQRepo.vote(req.params.id, type);
    if (!updated) {
      return res.status(404).json({ message: 'FAQ not found' });
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete FAQ
// @route   DELETE /api/faqs/:id
// @access  Private (Admin / Editor)
const deleteFAQ = async (req, res) => {
  try {
    const deleted = await FAQRepo.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'FAQ not found' });
    }

    res.json({ message: 'FAQ deleted successfully', id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getFAQs,
  createFAQ,
  voteFAQ,
  deleteFAQ
};
