import React, { useState } from 'react';
import api from '../../../api/axios';
import { FileText, Eye, Trash2, Loader2, Sparkles } from 'lucide-react';
import { openFileViewer } from '../../../utils/fileViewer';

const formatTimeAgo = (dateString) => {
  if (!dateString) return 'Recently uploaded';
  const now = new Date();
  const date = new Date(dateString);
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return 'Uploaded just now';
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `Uploaded ${diffInMinutes} min ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `Uploaded ${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  return `Uploaded ${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
};

const MaterialFile = ({ material, onDelete, onSummarize, isSummarizing = false }) => {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete "${material.fileName}"?`)) {
      return;
    }
    setDeleting(true);
    try {
      await api.delete(`/api/material/materials/${material._id}`, { withCredentials: true });
      if (onDelete) {
        onDelete(material._id);
      }
    } catch (err) {
      console.error('Delete Material Error:', err);
      alert(err.response?.data?.message || 'Failed to delete material');
    } finally {
      setDeleting(false);
    }
  };

  const handleView = () => {
    if (material?.fileUrl) {
      openFileViewer(material.fileUrl, material.fileName);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-line p-4 flex flex-col justify-between hover:shadow-md transition-all hover:border-violet/40 font-sans group">
      
      {/* File Top Info */}
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-violet/10 text-violet flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
          <FileText size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-sm text-ink truncate group-hover:text-violet transition-colors" title={material.fileName}>
            {material.fileName}
          </h4>
          <p className="text-xs text-ink-soft mt-0.5">
            {formatTimeAgo(material.createdAt)}
          </p>
        </div>
      </div>

      {/* Action Buttons: View, AI Summarize & Delete */}
      <div className="flex items-center gap-1.5 mt-4 pt-3 border-t border-line/60">
        <button
          onClick={handleView}
          className="flex-1 min-w-0 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-semibold bg-paper text-violet hover:bg-violet hover:text-white transition-colors cursor-pointer"
        >
          <Eye size={14} className="shrink-0" />
          <span>View</span>
        </button>

        {onSummarize && (
          <div className="relative group/ai shrink-0">
            <button
              onClick={() => onSummarize(material)}
              disabled={isSummarizing}
              className="flex items-center justify-center p-2 rounded-lg text-xs font-semibold bg-violet/10 text-violet hover:bg-violet hover:text-white transition-colors disabled:opacity-60 cursor-pointer"
              aria-label="Summarize with AI"
            >
              {isSummarizing ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            </button>
            <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-1 rounded-md bg-ink text-white text-[11px] font-medium whitespace-nowrap opacity-0 group-hover/ai:opacity-100 transition-opacity shadow-sm z-20">
              {isSummarizing ? 'Summarizing...' : 'Summarize your file with AI'}
            </span>
          </div>
        )}

        {onDelete && (
          <div className="relative group/del shrink-0">
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex items-center justify-center p-2 rounded-lg text-xs font-semibold bg-coral/10 text-coral hover:bg-coral hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
              aria-label="Delete Material"
            >
              {deleting ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
            </button>
            <span className="pointer-events-none absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-1 rounded-md bg-ink text-white text-[11px] font-medium whitespace-nowrap opacity-0 group-hover/del:opacity-100 transition-opacity shadow-sm z-20">
              {deleting ? 'Deleting...' : 'Delete'}
            </span>
          </div>
        )}
      </div>

    </div>
  );
};

export default MaterialFile;