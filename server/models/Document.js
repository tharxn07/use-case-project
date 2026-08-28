const mongoose = require('mongoose');
const { localStore, isMongoConnected } = require('../config/db');

const documentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  type: { 
    type: String, 
    enum: ['document', 'api', 'sop', 'manual'], 
    default: 'document' 
  },
  classification: { 
    type: String, 
    enum: ['Public', 'Internal', 'Confidential', 'Restricted'], 
    default: 'Internal' 
  },
  category: { type: String, required: true },
  department: { type: String, required: true },
  summary: { type: String, default: '' },
  content: { type: String, required: true },
  tags: [{ type: String }],
  author: {
    id: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: String, default: 'editor' }
  },
  version: { type: String, default: '1.0.0' },
  versions: [
    {
      version: { type: String },
      updatedBy: { type: String },
      updatedAt: { type: Date, default: Date.now },
      changeLog: { type: String }
    }
  ],
  apiSpec: {
    version: { type: String },
    baseUrl: { type: String },
    authType: { type: String },
    endpoints: [
      {
        name: { type: String },
        path: { type: String },
        method: { type: String },
        description: { type: String },
        headers: [{ key: String, value: String, required: Boolean }],
        parameters: [{ name: String, type: String, required: Boolean, in: String, description: String }],
        sampleRequest: { type: mongoose.Schema.Types.Mixed },
        sampleResponse: { type: mongoose.Schema.Types.Mixed }
      }
    ]
  },
  sopDetails: {
    sopCode: { type: String },
    lifecycleState: { type: String, enum: ['Draft', 'In Review', 'Approved', 'Active', 'Archived'], default: 'Active' },
    slaHours: { type: Number },
    targetDepartment: { type: String },
    steps: [
      {
        id: { type: Number },
        title: { type: String },
        description: { type: String },
        mandatory: { type: Boolean, default: true },
        estimatedMinutes: { type: Number, default: 10 }
      }
    ],
    rollbackSteps: [{ type: String }]
  },
  attachments: [
    {
      name: { type: String },
      url: { type: String },
      fileType: { type: String },
      size: { type: Number },
      uploadedAt: { type: Date, default: Date.now }
    }
  ],
  status: { type: String, enum: ['draft', 'in_review', 'published', 'archived'], default: 'published' },
  viewsCount: { type: Number, default: 0 },
  bookmarksCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const DocumentModel = mongoose.models.Document || mongoose.model('Document', documentSchema);

class DocumentRepo {
  static async find(query = {}, sort = { updatedAt: -1 }) {
    if (isMongoConnected()) {
      return await DocumentModel.find(query).sort(sort);
    }
    const docs = localStore.getCollection('documents');
    let results = docs.filter(doc => {
      for (let key in query) {
        if (key === 'type' && query.type && doc.type !== query.type) return false;
        if (key === 'category' && query.category && doc.category !== query.category) return false;
        if (key === 'department' && query.department && doc.department !== query.department) return false;
        if (key === 'classification' && Array.isArray(query.classification['$in'])) {
          if (!query.classification['$in'].includes(doc.classification)) return false;
        } else if (key === 'classification' && query.classification && doc.classification !== query.classification) {
          return false;
        }
        if (key === 'status' && query.status && doc.status !== query.status) return false;
      }
      return true;
    });

    // Simple sorting
    results.sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
    return results;
  }

  static async findById(id) {
    if (isMongoConnected()) {
      return await DocumentModel.findById(id);
    }
    const docs = localStore.getCollection('documents');
    return docs.find(d => d._id === id || d.id === id || d.slug === id) || null;
  }

  static async findOne(query) {
    if (isMongoConnected()) {
      return await DocumentModel.findOne(query);
    }
    const docs = localStore.getCollection('documents');
    return docs.find(d => {
      for (let key in query) {
        if (d[key] !== query[key]) return false;
      }
      return true;
    }) || null;
  }

  static async create(docData) {
    if (isMongoConnected()) {
      return await DocumentModel.create(docData);
    }
    const docs = localStore.getCollection('documents');
    const newDoc = {
      _id: docData._id || 'doc-' + Date.now(),
      createdAt: new Date(),
      updatedAt: new Date(),
      viewsCount: 0,
      bookmarksCount: 0,
      status: docData.status || 'published',
      versions: [
        {
          version: docData.version || '1.0.0',
          updatedBy: docData.author?.name || 'System Author',
          updatedAt: new Date(),
          changeLog: 'Initial publication'
        }
      ],
      ...docData
    };
    docs.unshift(newDoc);
    localStore.save();
    return newDoc;
  }

  static async findByIdAndUpdate(id, updateData) {
    if (isMongoConnected()) {
      return await DocumentModel.findByIdAndUpdate(id, updateData, { new: true });
    }
    const docs = localStore.getCollection('documents');
    const index = docs.findIndex(d => d._id === id || d.id === id || d.slug === id);
    if (index === -1) return null;

    // Push new version if version changed
    const currentDoc = docs[index];
    if (updateData.version && updateData.version !== currentDoc.version) {
      if (!updateData.versions) {
        updateData.versions = [...(currentDoc.versions || [])];
      }
      updateData.versions.push({
        version: updateData.version,
        updatedBy: updateData.updatedBy || 'Contributor',
        updatedAt: new Date(),
        changeLog: updateData.changeLog || `Updated to version ${updateData.version}`
      });
    }

    docs[index] = {
      ...currentDoc,
      ...updateData,
      updatedAt: new Date()
    };
    localStore.save();
    return docs[index];
  }

  static async findByIdAndDelete(id) {
    if (isMongoConnected()) {
      return await DocumentModel.findByIdAndDelete(id);
    }
    const docs = localStore.getCollection('documents');
    const index = docs.findIndex(d => d._id === id || d.id === id || d.slug === id);
    if (index === -1) return null;
    const deleted = docs.splice(index, 1);
    localStore.save();
    return deleted[0];
  }

  static async incrementViews(id) {
    if (isMongoConnected()) {
      return await DocumentModel.findByIdAndUpdate(id, { $inc: { viewsCount: 1 } }, { new: true });
    }
    const docs = localStore.getCollection('documents');
    const doc = docs.find(d => d._id === id || d.id === id || d.slug === id);
    if (doc) {
      doc.viewsCount = (doc.viewsCount || 0) + 1;
      localStore.save();
    }
    return doc;
  }
}

module.exports = { DocumentModel, DocumentRepo };
