import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, ArrowLeft, ShieldAlert } from 'lucide-react';
import { docsApi } from '../api';
import { DocumentViewer } from '../components/documents/DocumentViewer';

export const DocDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDoc = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await docsApi.getDocumentById(id);
      setDoc(res.data);
    } catch (err) {
      console.error('Failed to load document:', err);
      setError(err.response?.data?.message || err.message || 'Error loading document');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoc();
  }, [id]);

  if (loading) {
    return (
      <div className="py-24 flex flex-col justify-center items-center gap-3">
        <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
        <p className="text-xs text-slate-500 font-medium">Verifying RBAC clearance and loading specification...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto border border-rose-200 dark:border-rose-900">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Access Restricted or Document Not Found
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {error}
        </p>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-brand-600 text-white hover:bg-brand-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return Back</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <DocumentViewer document={doc} onDocumentUpdated={fetchDoc} />
    </div>
  );
};
