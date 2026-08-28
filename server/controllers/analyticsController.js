const { DocumentRepo } = require('../models/Document');
const { FAQRepo } = require('../models/FAQ');
const { UserRepo } = require('../models/User');
const { AuditLogRepo } = require('../models/AuditLog');
const { SearchLogRepo } = require('../models/SearchLog');

// @desc    Get dashboard metrics and analytics overview
// @route   GET /api/analytics/dashboard
// @access  Public / Authenticated
const getDashboardAnalytics = async (req, res) => {
  try {
    const docs = await DocumentRepo.find();
    const faqs = await FAQRepo.find();
    const users = await UserRepo.find();
    const topSearches = await SearchLogRepo.getTopSearches(8);
    const zeroResults = await SearchLogRepo.getZeroResultSearches(6);
    const recentAuditLogs = await AuditLogRepo.find({}, 10);

    // Distribution by document type
    const byType = {
      document: 0,
      api: 0,
      sop: 0,
      manual: 0
    };

    // Distribution by department
    const byDepartment = {};
    
    // Distribution by classification
    const byClassification = {
      Public: 0,
      Internal: 0,
      Confidential: 0,
      Restricted: 0
    };

    let totalViews = 0;
    let totalBookmarks = 0;

    docs.forEach(d => {
      byType[d.type] = (byType[d.type] || 0) + 1;
      byDepartment[d.department] = (byDepartment[d.department] || 0) + 1;
      byClassification[d.classification] = (byClassification[d.classification] || 0) + 1;
      totalViews += (d.viewsCount || 0);
      totalBookmarks += (d.bookmarksCount || 0);
    });

    const topViewedDocs = [...docs]
      .sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))
      .slice(0, 5)
      .map(d => ({
        id: d._id || d.id,
        title: d.title,
        type: d.type,
        category: d.category,
        classification: d.classification,
        viewsCount: d.viewsCount,
        bookmarksCount: d.bookmarksCount
      }));

    res.json({
      totals: {
        documents: docs.length,
        faqs: faqs.length,
        users: users.length,
        views: totalViews,
        bookmarks: totalBookmarks
      },
      distribution: {
        byType,
        byDepartment,
        byClassification
      },
      topViewedDocs,
      topSearches,
      knowledgeGaps: zeroResults,
      recentAuditLogs
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get audit trail logs
// @route   GET /api/analytics/audit-logs
// @access  Private (Admin only)
const getAuditLogs = async (req, res) => {
  try {
    const { action, resourceType, limit = 50 } = req.query;
    const query = {};
    if (action) query.action = action;
    if (resourceType) query.resourceType = resourceType;

    const logs = await AuditLogRepo.find(query, parseInt(limit, 10));
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardAnalytics,
  getAuditLogs
};
