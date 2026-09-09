import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import adminService from '../services/adminService';
import LoadingSpinner from '../components/LoadingSpinner';
import { Copy, Check, X, ShieldAlert, ArrowRight } from 'lucide-react';

export default function DuplicateReview() {
  const [duplicates, setDuplicates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDuplicates();
  }, []);

  const loadDuplicates = async () => {
    try {
      setLoading(true);
      const data = await adminService.getDuplicates();
      setDuplicates(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReview = async (id, confirm) => {
    try {
      await adminService.reviewDuplicate(id, confirm);
      setDuplicates(prev => prev.filter(c => c.id !== id));
      alert(confirm ? 'Confirmed duplicate' : 'Dismissed duplicate flag');
    } catch (err) {
      alert('Action failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <Copy className="w-5 h-5 text-amber-400" /> Duplicate Complaint Review Matrix
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Review complaints flagged by the Jaccard similarity algorithm. Admin confirms or dismisses potential duplicates without auto-merging.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner text="Analyzing potential duplicates..." />
      ) : duplicates.length === 0 ? (
        <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-2xl">
          <ShieldAlert className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-200">No unreviewed duplicate flags</p>
          <p className="text-xs text-slate-500 mt-1">The system continuously analyzes newly submitted complaints against open items.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {duplicates.map((c) => (
            <div key={c.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full">
                  {c.duplicateSimilarityScore}% Text Similarity Match
                </span>
                <span className="text-xs text-slate-500">Flagged Item ID #{c.id}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800/80 text-xs">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">New Complaint (#{c.id})</span>
                  <p className="font-bold text-white mb-1">{c.title}</p>
                  <p className="text-slate-400 line-clamp-3">{c.description}</p>
                  <p className="text-[11px] text-blue-400 mt-2 font-medium">Student: {c.student?.name} • Location: {c.location}</p>
                </div>

                <div className="border-t md:border-t-0 md:border-l border-slate-800 pt-3 md:pt-0 md:pl-4">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Existing Match Target (#{c.duplicateOfId})</span>
                  <p className="font-bold text-slate-200 mb-1">Reference Complaint ID #{c.duplicateOfId}</p>
                  <p className="text-slate-400 italic">Click view details to inspect original complaint content</p>
                  <Link to={`/complaint/${c.duplicateOfId}`} className="text-xs text-blue-400 font-semibold hover:underline mt-4 inline-block">
                    View Target Complaint #{c.duplicateOfId} →
                  </Link>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => handleReview(c.id, false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl flex items-center gap-1.5"
                >
                  <X className="w-4 h-4 text-slate-400" /> Dismiss Flag
                </button>
                <button
                  onClick={() => handleReview(c.id, true)}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-lg shadow-amber-500/20"
                >
                  <Check className="w-4 h-4" /> Confirm Duplicate
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
