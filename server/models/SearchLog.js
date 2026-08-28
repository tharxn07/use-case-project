const mongoose = require('mongoose');
const { localStore, isMongoConnected } = require('../config/db');

const searchLogSchema = new mongoose.Schema({
  query: { type: String, required: true },
  count: { type: Number, default: 1 },
  resultsCount: { type: Number, default: 0 },
  userId: { type: String },
  lastSearched: { type: Date, default: Date.now }
});

const SearchLogModel = mongoose.models.SearchLog || mongoose.model('SearchLog', searchLogSchema);

class SearchLogRepo {
  static async record(query, resultsCount = 0, userId = null) {
    const cleanQuery = (query || '').trim().toLowerCase();
    if (!cleanQuery) return;

    if (isMongoConnected()) {
      return await SearchLogModel.findOneAndUpdate(
        { query: cleanQuery },
        { 
          $inc: { count: 1 }, 
          $set: { resultsCount, userId, lastSearched: new Date() } 
        },
        { upsert: true, new: true }
      );
    }

    const logs = localStore.getCollection('searchLogs');
    const existing = logs.find(l => l.query.toLowerCase() === cleanQuery);
    if (existing) {
      existing.count += 1;
      existing.resultsCount = resultsCount;
      existing.lastSearched = new Date();
    } else {
      logs.push({
        _id: 'search-' + Date.now(),
        query: cleanQuery,
        count: 1,
        resultsCount,
        userId,
        lastSearched: new Date()
      });
    }
    localStore.save();
  }

  static async getTopSearches(limit = 10) {
    if (isMongoConnected()) {
      return await SearchLogModel.find().sort({ count: -1 }).limit(limit);
    }
    const logs = localStore.getCollection('searchLogs');
    return [...logs].sort((a, b) => b.count - a.count).slice(0, limit);
  }

  static async getZeroResultSearches(limit = 10) {
    if (isMongoConnected()) {
      return await SearchLogModel.find({ resultsCount: 0 }).sort({ count: -1 }).limit(limit);
    }
    const logs = localStore.getCollection('searchLogs');
    return logs.filter(l => l.resultsCount === 0).sort((a, b) => b.count - a.count).slice(0, limit);
  }
}

module.exports = { SearchLogModel, SearchLogRepo };
