import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  FileText, 
  HelpCircle, 
  Eye, 
  Bookmark, 
  TrendingUp, 
  AlertCircle, 
  Shield, 
  Clock, 
  User, 
  Search, 
  CheckCircle2, 
  RefreshCw,
  Loader2,
  PieChart,
  Activity
} from 'lucide-react';
import { analyticsApi } from '../../api';

export const AnalyticsDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [auditFilter, setAuditFilter] = useState('all');

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await analyticsApi.getDashboard();
      setData(res.data);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="py-24 flex flex-col justify-center items-center gap-3">
        <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
        <p className="text-xs text-slate-500 font-medium">Aggregating enterprise telemetry & audit trails...</p>
      </div>
    );
  }

  if (!data) return null;

  const { totals, distribution, topViewedDocs, topSearches, knowledgeGaps, recentAuditLogs } = data;

  const filteredLogs = auditFilter === 'all'
    ? recentAuditLogs
    : recentAuditLogs.filter(l => l.action === auditFilter);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-brand-600 dark:text-brand-400" />
            <span>Enterprise Knowledge Telemetry & Audit Logs</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time usage metrics, knowledge gaps, search trends, and SOC2 compliance audit trails
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {/* Top 4 KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Repository Assets</span>
            <div className="p-2 rounded-xl bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-400">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
            {totals.documents}
          </div>
          <p className="text-[11px] text-slate-500">
            Docs, APIs, SOPs, and Manuals
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Knowledge FAQs</span>
            <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400">
              <HelpCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
            {totals.faqs}
          </div>
          <p className="text-[11px] text-slate-500">
            Authoritative Q&A pairs
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Cumulative Reads</span>
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
              <Eye className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
            {totals.views.toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-500">
            Total document reads across team
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Saved Bookmarks</span>
            <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400">
              <Bookmark className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
            {totals.bookmarks}
          </div>
          <p className="text-[11px] text-slate-500">
            Pinned for frequent operational use
          </p>
        </div>

      </div>

      {/* Visual Analytics Distributions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Document Types Breakdown */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <PieChart className="w-4 h-4 text-brand-500" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
              Assets by Type
            </h3>
          </div>
          <div className="space-y-3">
            {[
              { label: 'Project Documents', count: distribution.byType.document || 0, color: 'bg-blue-500' },
              { label: 'Interactive APIs', count: distribution.byType.api || 0, color: 'bg-purple-500' },
              { label: 'SOP Workflows', count: distribution.byType.sop || 0, color: 'bg-teal-500' },
              { label: 'Technical Manuals', count: distribution.byType.manual || 0, color: 'bg-indigo-500' }
            ].map((item, idx) => {
              const pct = totals.documents > 0 ? Math.round((item.count / totals.documents) * 100) : 0;
              return (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex justify-between text-slate-700 dark:text-slate-300 font-medium">
                    <span>{item.label}</span>
                    <span>{item.count} ({pct}%)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full ${item.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Department Distribution */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-500" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
              Department Coverage
            </h3>
          </div>
          <div className="space-y-3">
            {Object.entries(distribution.byDepartment).map(([dept, count], idx) => {
              const pct = totals.documents > 0 ? Math.round((count / totals.documents) * 100) : 0;
              return (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex justify-between text-slate-700 dark:text-slate-300 font-medium">
                    <span className="truncate max-w-[160px]">{dept}</span>
                    <span>{count} docs</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Security Classification */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-500" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
              Classification Breakdown
            </h3>
          </div>
          <div className="space-y-3">
            {[
              { label: 'Public', count: distribution.byClassification.Public || 0, color: 'bg-emerald-500' },
              { label: 'Internal', count: distribution.byClassification.Internal || 0, color: 'bg-blue-500' },
              { label: 'Confidential', count: distribution.byClassification.Confidential || 0, color: 'bg-amber-500' },
              { label: 'Restricted', count: distribution.byClassification.Restricted || 0, color: 'bg-rose-500' }
            ].map((item, idx) => {
              const pct = totals.documents > 0 ? Math.round((item.count / totals.documents) * 100) : 0;
              return (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex justify-between text-slate-700 dark:text-slate-300 font-medium">
                    <span>{item.label}</span>
                    <span>{item.count} ({pct}%)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full ${item.color}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Top Searches vs Knowledge Gaps (2 Cols) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Top Searched Terms */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-brand-500" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                Top Searched Queries
              </h3>
            </div>
            <span className="text-xs text-slate-400">Search Volume</span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {topSearches.map((s, idx) => (
              <div key={idx} className="py-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5 truncate">
                  <span className="w-5 font-mono font-bold text-slate-400">{idx + 1}.</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                    "{s.query}"
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                  {s.count} searches
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Knowledge Gaps (Zero-Result Searches) */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
              <AlertCircle className="w-4 h-4" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                Knowledge Gaps (0-Result Inquiries)
              </h3>
            </div>
            <span className="text-[11px] px-2 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 font-semibold">
              Action Required
            </span>
          </div>

          {knowledgeGaps.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 italic">
              No knowledge gaps detected. All team search queries found matching assets.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {knowledgeGaps.map((gap, gIdx) => (
                <div key={gIdx} className="py-2.5 flex items-center justify-between text-xs">
                  <span className="font-mono text-amber-700 dark:text-amber-300 font-medium truncate">
                    "{gap.query}"
                  </span>
                  <span className="text-slate-400 font-mono text-[11px]">
                    {gap.count} failed attempts
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Audit Log Table */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>Immutable Governance Audit Trail</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Live audit logging of all document mutations, views, and exports
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Filter Action:</span>
            <select
              value={auditFilter}
              onChange={(e) => setAuditFilter(e.target.value)}
              className="px-2.5 py-1 text-xs rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="all">All Actions</option>
              <option value="CREATE_DOCUMENT">Create Document</option>
              <option value="UPDATE_DOCUMENT">Update Document</option>
              <option value="DELETE_DOCUMENT">Delete Document</option>
              <option value="VIEW_DOCUMENT">View Document</option>
              <option value="CREATE_FAQ">Create FAQ</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-semibold">
              <tr>
                <th className="p-3">Timestamp</th>
                <th className="p-3">User</th>
                <th className="p-3">Role</th>
                <th className="p-3">Action</th>
                <th className="p-3">Resource Target</th>
                <th className="p-3">Client IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredLogs.map((log) => (
                <tr key={log._id || log.id} className="bg-white dark:bg-slate-900 hover:bg-slate-50/60 dark:hover:bg-slate-850/50">
                  <td className="p-3 font-mono text-slate-400 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="p-3 font-semibold text-slate-900 dark:text-slate-100">
                    {log.user?.name || 'System User'}
                  </td>
                  <td className="p-3">
                    <span className="capitalize font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {log.user?.role || 'user'}
                    </span>
                  </td>
                  <td className="p-3 font-mono font-semibold text-brand-600 dark:text-brand-400">
                    {log.action}
                  </td>
                  <td className="p-3 text-slate-700 dark:text-slate-300 max-w-xs truncate">
                    {log.resourceTitle || log.details}
                  </td>
                  <td className="p-3 font-mono text-[11px] text-slate-400">
                    {log.ip || '127.0.0.1'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
