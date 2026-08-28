import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { 
  Save, 
  ArrowLeft, 
  Eye, 
  Edit3, 
  Sparkles, 
  Plus, 
  Trash2, 
  Tag, 
  Layers, 
  Code2, 
  CheckSquare, 
  BookOpen, 
  Shield, 
  Loader2 
} from 'lucide-react';
import { docsApi, aiApi } from '../../api';
import { useAuth } from '../../context/AuthContext';

export const DocumentEditor = () => {
  const { id } = useParams();
  const isEditing = !!id;
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState('edit'); // 'edit' or 'preview'

  const [formData, setFormData] = useState({
    title: '',
    type: 'document',
    classification: 'Internal',
    category: 'Engineering',
    department: 'Engineering',
    summary: '',
    content: '',
    tags: '',
    status: 'published',
    bumpVersion: 'patch',
    changeLog: '',
    apiSpec: {
      version: 'v1.0.0',
      baseUrl: 'https://api.enterprise.internal/v1',
      authType: 'Bearer JWT',
      endpoints: [
        {
          name: 'Sample Endpoint',
          path: '/resource',
          method: 'GET',
          description: 'Fetches enterprise resource collection.',
          parameters: [],
          sampleRequest: {},
          sampleResponse: { status: 'success', data: [] }
        }
      ]
    },
    sopDetails: {
      sopCode: 'SOP-ENG-001',
      lifecycleState: 'Active',
      slaHours: 24,
      targetDepartment: 'Engineering',
      steps: [
        { id: 1, title: 'Verify Pre-Requisites', description: 'Ensure environment configs are active.', mandatory: true, estimatedMinutes: 10 }
      ],
      rollbackSteps: ['Revert to previous stable tag and notify on-call SRE.']
    }
  });

  useEffect(() => {
    if (isEditing) {
      const fetchDoc = async () => {
        try {
          const res = await docsApi.getDocumentById(id);
          const doc = res.data;
          setFormData({
            title: doc.title || '',
            type: doc.type || 'document',
            classification: doc.classification || 'Internal',
            category: doc.category || 'Engineering',
            department: doc.department || 'Engineering',
            summary: doc.summary || '',
            content: doc.content || '',
            tags: (doc.tags || []).join(', '),
            status: doc.status || 'published',
            bumpVersion: 'patch',
            changeLog: '',
            apiSpec: doc.apiSpec || {
              version: 'v1.0.0',
              baseUrl: 'https://api.enterprise.internal/v1',
              authType: 'Bearer JWT',
              endpoints: []
            },
            sopDetails: doc.sopDetails || {
              sopCode: 'SOP-ENG-001',
              lifecycleState: 'Active',
              slaHours: 24,
              targetDepartment: 'Engineering',
              steps: [],
              rollbackSteps: []
            }
          });
        } catch (err) {
          console.error('Failed to load document:', err);
        } finally {
          setLoading(false);
        }
      };
      fetchDoc();
    }
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAiAutoSummarize = async () => {
    if (!formData.content) return;
    setAiGenerating(true);
    try {
      const res = await aiApi.summarizeDoc({
        content: formData.content,
        title: formData.title
      });
      if (res.data.executiveSummary) {
        setFormData(prev => ({
          ...prev,
          summary: res.data.executiveSummary
        }));
      }
    } catch (err) {
      console.error('AI summary failed:', err);
    } finally {
      setAiGenerating(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.content) {
      alert('Title and Content are required.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: formData.title,
        type: formData.type,
        classification: formData.classification,
        category: formData.category,
        department: formData.department,
        summary: formData.summary,
        content: formData.content,
        tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
        status: formData.status,
        ...(formData.type === 'api' && { apiSpec: formData.apiSpec }),
        ...(formData.type === 'sop' && { sopDetails: formData.sopDetails }),
        ...(isEditing && {
          bumpVersion: formData.bumpVersion,
          changeLog: formData.changeLog || `Updated by ${user?.name || 'Editor'}`
        })
      };

      let savedDoc;
      if (isEditing) {
        const res = await docsApi.updateDocument(id, payload);
        savedDoc = res.data;
      } else {
        const res = await docsApi.createDocument(payload);
        savedDoc = res.data;
      }

      navigate(`/documents/${savedDoc._id || savedDoc.id}`);
    } catch (err) {
      console.error('Save failed:', err);
      alert(`Error saving document: ${err.response?.data?.message || err.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center items-center">
        <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-6xl mx-auto">
      
      {/* Top Header Bar */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              {isEditing ? 'Edit Document Specification' : 'Create Knowledge Article'}
            </h2>
            <p className="text-xs text-slate-500">
              Granular classification, interactive schemas, and version tracking
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2 text-xs font-medium rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white shadow-md shadow-brand-500/20 transition-all"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{isEditing ? 'Save Revisions' : 'Publish Document'}</span>
          </button>
        </div>
      </div>

      {/* Metadata Configuration Grid */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        
        {/* Title */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5">
            Document Title *
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Enterprise Payment Gateway API or Incident Severity Escalation SOP"
            required
            className="w-full px-4 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-500/50 focus:outline-none"
          />
        </div>

        {/* Form Grid 4 Cols */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          
          {/* Document Type */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Document Type
            </label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none"
            >
              <option value="document">Project Document</option>
              <option value="api">Interactive API Spec</option>
              <option value="sop">SOP Workflow</option>
              <option value="manual">Technical Manual</option>
            </select>
          </div>

          {/* Classification (RBAC) */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Security Classification
            </label>
            <select
              name="classification"
              value={formData.classification}
              onChange={handleChange}
              className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none font-medium"
            >
              <option value="Public">Public (All Employees & Guests)</option>
              <option value="Internal">Internal (All Authenticated)</option>
              <option value="Confidential">Confidential (Editors & Admins)</option>
              <option value="Restricted">Restricted (Admins Only)</option>
            </select>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Category
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none"
            >
              <option value="Architecture">Architecture</option>
              <option value="Engineering">Engineering</option>
              <option value="APIs">APIs</option>
              <option value="Operations">Operations</option>
              <option value="Infrastructure">Infrastructure</option>
              <option value="Security">Security & Compliance</option>
              <option value="HR & Legal">HR & Legal</option>
            </select>
          </div>

          {/* Department */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Department
            </label>
            <select
              name="department"
              value={formData.department}
              onChange={handleChange}
              className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none"
            >
              <option value="Engineering">Engineering</option>
              <option value="DevOps">DevOps & SRE</option>
              <option value="Security & Governance">Security & Governance</option>
              <option value="Product & Operations">Product & Operations</option>
              <option value="Finance & Billing">Finance & Billing</option>
            </select>
          </div>

        </div>

        {/* Tags */}
        <div>
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
            Tags (Comma separated)
          </label>
          <input
            type="text"
            name="tags"
            value={formData.tags}
            onChange={handleChange}
            placeholder="e.g. Microservices, gRPC, Istio, Docker"
            className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none font-mono"
          />
        </div>

        {/* Executive Summary & AI Assist */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Executive Summary
            </label>
            <button
              type="button"
              onClick={handleAiAutoSummarize}
              disabled={aiGenerating || !formData.content}
              className="flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{aiGenerating ? 'Generating Summary...' : 'AI Auto-Summarize'}</span>
            </button>
          </div>
          <textarea
            name="summary"
            rows="2"
            value={formData.summary}
            onChange={handleChange}
            placeholder="Concise 1-2 sentence executive briefing..."
            className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none"
          />
        </div>

        {/* Version Bump Controls (If Editing) */}
        {isEditing && (
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Version Release Type
              </label>
              <select
                name="bumpVersion"
                value={formData.bumpVersion}
                onChange={handleChange}
                className="w-full px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600"
              >
                <option value="patch">Patch Release (v1.0.x - Bugfixes, typo corrections)</option>
                <option value="minor">Minor Release (v1.x.0 - New endpoints, procedural steps)</option>
                <option value="major">Major Release (vx.0.0 - Breaking architecture changes)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                Changelog Note
              </label>
              <input
                type="text"
                name="changeLog"
                value={formData.changeLog}
                onChange={handleChange}
                placeholder="e.g. Updated rollback SLA and added mTLS requirement"
                className="w-full px-3 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600"
              />
            </div>
          </div>
        )}

      </div>

      {/* Content Editor & Live Markdown Split View */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Markdown Specification Body *
          </label>
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('edit')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-colors ${
                activeTab === 'edit'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Editor</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-colors ${
                activeTab === 'preview'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Live Preview</span>
            </button>
          </div>
        </div>

        {activeTab === 'edit' ? (
          <textarea
            name="content"
            rows="18"
            value={formData.content}
            onChange={handleChange}
            placeholder="# Document Title&#10;&#10;## 1. Overview&#10;Describe the system specifications here...&#10;&#10;```bash&#10;kubectl get pods -n production&#10;```"
            required
            className="w-full px-4 py-3 text-xs sm:text-sm font-mono rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-brand-500/50 focus:outline-none leading-relaxed"
          />
        ) : (
          <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 min-h-[380px]">
            <div className="prose dark:prose-invert prose-slate max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeRaw]}>
                {formData.content || '*No content to preview yet.*'}
              </ReactMarkdown>
            </div>
          </div>
        )}
      </div>

    </form>
  );
};
