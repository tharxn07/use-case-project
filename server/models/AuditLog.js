const mongoose = require('mongoose');
const { localStore, isMongoConnected } = require('../config/db');

const auditLogSchema = new mongoose.Schema({
  user: {
    id: String,
    name: String,
    role: String
  },
  action: { type: String, required: true },
  resourceType: { type: String, required: true },
  resourceId: { type: String },
  resourceTitle: { type: String },
  details: { type: String },
  ip: { type: String, default: '127.0.0.1' },
  timestamp: { type: Date, default: Date.now }
});

const AuditLogModel = mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);

class AuditLogRepo {
  static async create(logData) {
    if (isMongoConnected()) {
      return await AuditLogModel.create(logData);
    }
    const logs = localStore.getCollection('auditLogs');
    const newLog = {
      _id: 'audit-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      timestamp: new Date(),
      ...logData
    };
    logs.unshift(newLog);
    // keep max 500 audit logs
    if (logs.length > 500) logs.pop();
    localStore.save();
    return newLog;
  }

  static async find(query = {}, limit = 100) {
    if (isMongoConnected()) {
      return await AuditLogModel.find(query).sort({ timestamp: -1 }).limit(limit);
    }
    const logs = localStore.getCollection('auditLogs');
    let results = logs.filter(l => {
      if (query.action && l.action !== query.action) return false;
      if (query.resourceType && l.resourceType !== query.resourceType) return false;
      return true;
    });
    return results.slice(0, limit);
  }
}

module.exports = { AuditLogModel, AuditLogRepo };
