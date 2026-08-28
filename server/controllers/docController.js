const fs = require('fs');
const path = require('path');
const { DocumentRepo } = require('../models/Document');
const { canAccessClassification, filterAuthorizedDocs } = require('../middleware/rbacMiddleware');
const FileParserService = require('../services/fileParser');
const AIService = require('../services/aiService');

const generateSlug = (title) => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '') + '-' + Math.random().toString(36).substring(2, 6);
};

// @desc    Get all documents (filtered by permissions and criteria)
// @route   GET /api/documents
// @access  Public / Authenticated
const getDocuments = async (req, res) => {
  try {
    const userRole = req.user ? req.user.role : 'viewer';
    const { type, category, department, classification, search, status } = req.query;

    const query = {};
    if (type) query.type = type;
    if (category) query.category = category;
    if (department) query.department = department;
    if (classification) query.classification = classification;
    if (status) query.status = status;

    let docs = await DocumentRepo.find(query);

    // Apply RBAC filtering
    docs = filterAuthorizedDocs(docs, userRole);

    // If keyword search parameter provided
    if (search) {
      const q = search.toLowerCase();
      docs = docs.filter(d => 
        d.title.toLowerCase().includes(q) ||
        (d.summary || '').toLowerCase().includes(q) ||
        (d.tags || []).some(t => t.toLowerCase().includes(q))
      );
    }

    res.json(docs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single document by ID or slug
// @route   GET /api/documents/:id
// @access  Public / Authenticated
const getDocumentById = async (req, res) => {
  try {
    const userRole = req.user ? req.user.role : 'viewer';
    const doc = await DocumentRepo.findById(req.params.id);

    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }

    // Check classification access
    if (!canAccessClassification(userRole, doc.classification)) {
      return res.status(403).json({ 
        message: `Access denied. Document is classified as "${doc.classification}", which requires elevated permissions.` 
      });
    }

    // Increment view count asynchronously
    await DocumentRepo.incrementViews(doc._id || doc.id);

    res.json(doc);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new document / API / SOP / Manual
// @route   POST /api/documents
// @access  Private (Admin / Editor)
const createDocument = async (req, res) => {
  try {
    const {
      title,
      type = 'document',
      classification = 'Internal',
      category,
      department,
      summary,
      content,
      tags = [],
      apiSpec,
      sopDetails,
      status = 'published'
    } = req.body;

    if (!title || !content || !category || !department) {
      return res.status(400).json({ message: 'Title, content, category, and department are required' });
    }

    const slug = generateSlug(title);

    const newDoc = await DocumentRepo.create({
      title,
      slug,
      type,
      classification,
      category,
      department,
      summary: summary || content.slice(0, 160) + '...',
      content,
      tags: Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim()).filter(Boolean),
      author: {
        id: req.user.id,
        name: req.user.name,
        role: req.user.role
      },
      version: '1.0.0',
      apiSpec: type === 'api' ? apiSpec : undefined,
      sopDetails: type === 'sop' ? sopDetails : undefined,
      status
    });

    res.status(201).json(newDoc);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update document / increment version
// @route   PUT /api/documents/:id
// @access  Private (Admin / Editor)
const updateDocument = async (req, res) => {
  try {
    const doc = await DocumentRepo.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }

    const {
      title,
      type,
      classification,
      category,
      department,
      summary,
      content,
      tags,
      apiSpec,
      sopDetails,
      status,
      changeLog,
      bumpVersion
    } = req.body;

    let nextVersion = doc.version || '1.0.0';
    if (bumpVersion) {
      const parts = nextVersion.split('.').map(Number);
      if (bumpVersion === 'major') parts[0] += 1;
      else if (bumpVersion === 'minor') parts[1] += 1;
      else parts[2] = (parts[2] || 0) + 1;
      nextVersion = parts.join('.');
    }

    const updatePayload = {
      ...(title && { title }),
      ...(type && { type }),
      ...(classification && { classification }),
      ...(category && { category }),
      ...(department && { department }),
      ...(summary !== undefined && { summary }),
      ...(content && { content }),
      ...(tags && { tags: Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim()).filter(Boolean) }),
      ...(apiSpec && { apiSpec }),
      ...(sopDetails && { sopDetails }),
      ...(status && { status }),
      version: nextVersion,
      updatedBy: req.user.name,
      changeLog: changeLog || `Updated by ${req.user.name}`
    };

    const updatedDoc = await DocumentRepo.findByIdAndUpdate(req.params.id, updatePayload);
    res.json(updatedDoc);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete document
// @route   DELETE /api/documents/:id
// @access  Private (Admin only)
const deleteDocument = async (req, res) => {
  try {
    const doc = await DocumentRepo.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }

    await DocumentRepo.findByIdAndDelete(req.params.id);
    res.json({ message: 'Document removed successfully', id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Upload file and auto-ingest into knowledge repository
// @route   POST /api/documents/upload-ingest
// @access  Private (Admin / Editor)
const uploadAndIngest = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const originalName = req.file.originalname;
    const ext = path.extname(originalName).toLowerCase();

    // 1. Extract plain text
    const extractedText = await FileParserService.extractText(filePath, originalName);

    if (!extractedText || extractedText.trim().length === 0) {
      return res.status(400).json({ message: 'Could not extract readable text from uploaded file.' });
    }

    // 2. Infer title and tags
    const titleCandidate = path.basename(originalName, ext).replace(/[_-]/g, ' ');
    const suggestedTags = FileParserService.extractSuggestedTags(extractedText, titleCandidate);

    // 3. Auto-generate summary
    const summaryData = await AIService.summarizeDocument(extractedText, titleCandidate);

    const docType = ext === '.json' && extractedText.includes('openapi') ? 'api' : 'document';

    // 4. Create document
    const slug = generateSlug(titleCandidate);
    const newDoc = await DocumentRepo.create({
      title: titleCandidate.charAt(0).toUpperCase() + titleCandidate.slice(1),
      slug,
      type: docType,
      classification: req.body.classification || 'Internal',
      category: req.body.category || 'Engineering',
      department: req.body.department || (req.user?.department || 'Engineering'),
      summary: summaryData.executiveSummary || extractedText.slice(0, 180) + '...',
      content: extractedText,
      tags: suggestedTags,
      author: {
        id: req.user.id,
        name: req.user.name,
        role: req.user.role
      },
      attachments: [
        {
          name: originalName,
          url: `/uploads/${path.basename(filePath)}`,
          fileType: ext,
          size: req.file.size,
          uploadedAt: new Date()
        }
      ],
      version: '1.0.0',
      status: 'published'
    });

    res.status(201).json({
      message: 'Document successfully ingested and parsed',
      document: newDoc,
      summary: summaryData
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Export document in Markdown / JSON / Text
// @route   GET /api/documents/:id/export
// @access  Public / Authenticated
const exportDocument = async (req, res) => {
  try {
    const format = req.query.format || 'markdown';
    const doc = await DocumentRepo.findById(req.params.id);

    if (!doc) {
      return res.status(404).json({ message: 'Document not found' });
    }

    const userRole = req.user ? req.user.role : 'viewer';
    if (!canAccessClassification(userRole, doc.classification)) {
      return res.status(403).json({ message: 'Unauthorized classification access' });
    }

    if (format === 'json') {
      res.setHeader('Content-Disposition', `attachment; filename="${doc.slug}.json"`);
      res.setHeader('Content-Type', 'application/json');
      return res.send(JSON.stringify(doc, null, 2));
    }

    let markdownOutput = `# ${doc.title}\n\n`;
    markdownOutput += `> **Classification:** ${doc.classification} | **Category:** ${doc.category} | **Department:** ${doc.department} | **Version:** ${doc.version}\n\n`;
    markdownOutput += `### Summary\n${doc.summary}\n\n`;
    markdownOutput += `---\n\n${doc.content}\n`;

    res.setHeader('Content-Disposition', `attachment; filename="${doc.slug}.md"`);
    res.setHeader('Content-Type', 'text/markdown');
    res.send(markdownOutput);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDocuments,
  getDocumentById,
  createDocument,
  updateDocument,
  deleteDocument,
  uploadAndIngest,
  exportDocument
};
