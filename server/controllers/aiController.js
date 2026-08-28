const AIService = require('../services/aiService');
const { SearchLogRepo } = require('../models/SearchLog');
const { DocumentRepo } = require('../models/Document');

// @desc    AI Semantic Search across entire knowledge base
// @route   POST /api/ai/semantic-search
// @access  Public / Authenticated
const semanticSearch = async (req, res) => {
  try {
    const { query, category, type, department, limit } = req.body;
    const userRole = req.user ? req.user.role : 'viewer';

    if (!query || !query.trim()) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const results = await AIService.semanticSearch(query, {
      userRole,
      category,
      type,
      department,
      limit: limit || 15
    });

    // Record search analytics asynchronously
    SearchLogRepo.record(query, results.length, req.user?.id).catch(err => 
      console.error('Failed to log search:', err)
    );

    res.json({
      query,
      resultsCount: results.length,
      results
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    RAG AI Knowledge Assistant Q&A with Citations
// @route   POST /api/ai/ask
// @access  Public / Authenticated
const askAssistant = async (req, res) => {
  try {
    const { question } = req.body;
    const userRole = req.user ? req.user.role : 'viewer';

    if (!question || !question.trim()) {
      return res.status(400).json({ message: 'Question is required' });
    }

    const response = await AIService.askKnowledgeBase(question, { userRole });

    res.json(response);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Generate instant summary of a document
// @route   POST /api/ai/summarize
// @access  Public / Authenticated
const summarizeDoc = async (req, res) => {
  try {
    const { documentId, content, title } = req.body;

    let docText = content;
    let docTitle = title || 'Document';

    if (documentId) {
      const doc = await DocumentRepo.findById(documentId);
      if (doc) {
        docText = doc.content;
        docTitle = doc.title;
      }
    }

    if (!docText) {
      return res.status(400).json({ message: 'Document content or valid documentId is required' });
    }

    const summaryData = await AIService.summarizeDocument(docText, docTitle);
    res.json(summaryData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auto-generate FAQs from a document
// @route   POST /api/ai/generate-faqs
// @access  Private (Admin / Editor)
const generateFAQs = async (req, res) => {
  try {
    const { documentId, content, title } = req.body;

    let docText = content;
    let docTitle = title || 'Document';

    if (documentId) {
      const doc = await DocumentRepo.findById(documentId);
      if (doc) {
        docText = doc.content;
        docTitle = doc.title;
      }
    }

    if (!docText) {
      return res.status(400).json({ message: 'Document content is required' });
    }

    const faqs = await AIService.generateFAQsFromDocument(docText, docTitle);
    res.json({ faqs });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  semanticSearch,
  askAssistant,
  summarizeDoc,
  generateFAQs
};
