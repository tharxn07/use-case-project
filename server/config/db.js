const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const { initialUsers, initialDocuments, initialFAQs, initialAuditLogs } = require('./defaultData');

const DATA_DIR = path.join(__dirname, '..', 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

class LocalDataStore {
  constructor() {
    this.data = {
      users: [],
      documents: [],
      faqs: [],
      auditLogs: [],
      searchLogs: []
    };
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(STORE_PATH)) {
        const raw = fs.readFileSync(STORE_PATH, 'utf-8');
        this.data = JSON.parse(raw);
      } else {
        this.seed();
      }
    } catch (err) {
      console.warn('Could not read store.json, re-seeding local store:', err.message);
      this.seed();
    }
  }

  save() {
    try {
      fs.writeFileSync(STORE_PATH, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Error saving local store:', err.message);
    }
  }

  seed() {
    this.data = {
      users: JSON.parse(JSON.stringify(initialUsers)),
      documents: JSON.parse(JSON.stringify(initialDocuments)),
      faqs: JSON.parse(JSON.stringify(initialFAQs)),
      auditLogs: JSON.parse(JSON.stringify(initialAuditLogs)),
      searchLogs: [
        { query: 'deployment rollback', count: 18, resultsCount: 1, lastSearched: new Date() },
        { query: 'payment api authentication', count: 24, resultsCount: 1, lastSearched: new Date() },
        { query: 'zero trust policy', count: 12, resultsCount: 1, lastSearched: new Date() },
        { query: 'kubernetes backup velero', count: 9, resultsCount: 1, lastSearched: new Date() }
      ]
    };
    this.save();
    console.log('🌱 Seeded local data store with enterprise knowledge base.');
  }

  getCollection(name) {
    if (!this.data[name]) {
      this.data[name] = [];
    }
    return this.data[name];
  }
}

const localStore = new LocalDataStore();
let isMongoConnected = false;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('localhost') || uri.includes('127.0.0.1')) {
    // Try connecting with very short timeout
    try {
      const conn = await mongoose.connect(uri || 'mongodb://127.0.0.1:27017/enterprise_knowledge_hub', {
        serverSelectionTimeoutMS: 1000
      });
      isMongoConnected = true;
      console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
      console.log(`ℹ️ Local MongoDB server not active. Operating with high-performance persistent local JSON store.`);
      isMongoConnected = false;
    }
  } else {
    try {
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 4000
      });
      isMongoConnected = true;
      console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
      console.warn(`⚠️ MongoDB Atlas/Remote connection failed (${error.message}). Falling back to local store.`);
      isMongoConnected = false;
    }
  }
};

module.exports = {
  connectDB,
  isMongoConnected: () => isMongoConnected,
  localStore
};
