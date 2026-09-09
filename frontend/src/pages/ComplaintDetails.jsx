import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import complaintService from '../services/complaintService';
import adminService from '../services/adminService';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import SlaBadge from '../components/SlaBadge';
import SlaTimer from '../components/SlaTimer';
import ProgressStepper from '../components/ProgressStepper';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import { useToast } from '../context/ToastContext';
import {
  Clock, MapPin, Users, Building, AlertCircle, MessageSquare,
  FileText, Send, RotateCcw, Star, CheckCircle, ShieldAlert, ArrowLeft, AlertOctagon
} from 'lucide-react';

export default function ComplaintDetails() {
  const { id } = useParams();
  const { user } = useSelector((state) => state.auth);
  const { addToast } = useToast();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form states
  const [commentText, setCommentText] = useState('');
  const [isInternal, setIsInternal] = useState(false);

  // Staff assignment states
  const [staffList, setStaffList] = useState([]);
  const [selectedStaff, setSelectedStaff] = useState('');

  // Status modal
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState('IN_PROGRESS');
  const [statusNote, setStatusNote] = useState('');

  // Feedback modal
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [rating, setRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState('');

  // Escalate modal
  const [showEscalateModal, setShowEscalateModal] = useState(false);
  const [escalateReason, setEscalateReason] = useState('');

  const roles = user?.roles || [];
  const isAdmin = roles.includes('ROLE_ADMIN');
  const isStaff = roles.includes('ROLE_STAFF');
  const isStudent = roles.includes('ROLE_STUDENT');

  useEffect(() => {
    loadComplaintDetails();
  }, [id]);

  const loadComplaintDetails = async () => {
    try {
      setLoading(true);
      const data = await complaintService.getById(id);
      setComplaint(data);

      if (isAdmin && data.department?.id) {
        const staff = await adminService.getStaffList(data.department.id);
        setStaffList(staff || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load complaint details');
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      const updated = await complaintService.addComment(id, commentText, isInternal);
      setComplaint(updated);
      setCommentText('');
      addToast('Comment posted successfully', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to add comment', 'error');
    }
  };

  const handleAssign = async () => {
    if (!selectedStaff) return;
    try {
      const updated = await complaintService.assign(id, selectedStaff, 'Assigned by admin');
      setComplaint(updated);
      addToast('Staff assigned successfully!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to assign staff', 'error');
    }
  };

  const handleUpdateStatusSubmit = async (e) => {
    e.preventDefault();
    try {
      const updated = await complaintService.updateStatus(id, newStatus, statusNote);
      setComplaint(updated);
      setShowStatusModal(false);
      setStatusNote('');
      addToast('Status updated to ' + newStatus, 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update status', 'error');
    }
  };

  const handleReopen = async () => {
    try {
      const updated = await complaintService.reopen(id);
      setComplaint(updated);
      addToast('Complaint reopened! SLA refreshed.', 'warning', 'Reopened');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to reopen complaint', 'error');
    }
  };

  const handleEscalateSubmit = async (e) => {
    e.preventDefault();
    try {
      const updated = await complaintService.escalate(id, escalateReason);
      setComplaint(updated);
      setShowEscalateModal(false);
      setEscalateReason('');
      addToast('Emergency escalation logged! Priority set to CRITICAL.', 'error', '🚨 ESCALATED');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to escalate complaint', 'error');
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    try {
      const updated = await complaintService.submitFeedback(id, rating, feedbackText);
      setComplaint(updated);
      setShowFeedbackModal(false);
      addToast('Thank you for rating resolution quality!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to submit feedback', 'error');
    }
  };

  if (loading) return <LoadingSpinner text="Loading complaint details..." />;
  if (error || !complaint) return (
    <div className="p-8 text-center text-rose-400 font-semibold bg-rose-500/10 border border-rose-500/20 rounded-2xl">
      {error || 'Complaint not found'}
    </div>
  );

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <Link to={isStudent ? '/my-complaints' : isStaff ? '/staff-dashboard' : '/all-complaints'} className="text-slate-400 hover:text-white">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <span className="text-xs font-mono text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 rounded-md">
              #{complaint.id}
            </span>
            <StatusBadge status={complaint.status} />
            <PriorityBadge priority={complaint.priority} score={complaint.priorityScore} />
            <SlaTimer deadline={complaint.slaDeadline} status={complaint.status} />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight mt-2">{complaint.title}</h1>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Emergency Escalate Button */}
          {complaint.status !== 'RESOLVED' && complaint.status !== 'CLOSED' && complaint.priority !== 'CRITICAL' && (
            <button
              onClick={() => setShowEscalateModal(true)}
              className="px-3.5 py-2 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-500/30 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <AlertOctagon className="w-3.5 h-3.5" /> Emergency Escalate
            </button>
          )}

          {/* Admin Assign */}
          {isAdmin && (
            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 p-1.5 rounded-xl">
              <select
                value={selectedStaff}
                onChange={(e) => setSelectedStaff(e.target.value)}
                className="bg-slate-950 border border-slate-800 text-xs text-white px-3 py-1.5 rounded-lg focus:outline-none"
              >
                <option value="">Assign Staff...</option>
                {staffList.map((s) => (
                  <option key={s.id} value={s.id}>{s.name} ({s.department})</option>
                ))}
              </select>
              <button
                onClick={handleAssign}
                disabled={!selectedStaff}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold"
              >
                Assign
              </button>
            </div>
          )}

          {/* Staff/Admin Status Change */}
          {(isStaff || isAdmin) && (
            <button
              onClick={() => setShowStatusModal(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-indigo-500/20"
            >
              Update Status
            </button>
          )}

          {/* Student Reopen */}
          {isStudent && (complaint.status === 'RESOLVED' || complaint.status === 'CLOSED') && complaint.canReopen && (
            <button
              onClick={handleReopen}
              className="px-4 py-2 bg-rose-600/20 text-rose-400 border border-rose-500/30 hover:bg-rose-600 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reopen Issue
            </button>
          )}

          {/* Student Feedback */}
          {isStudent && (complaint.status === 'RESOLVED' || complaint.status === 'CLOSED') && !complaint.resolutionFeedback && (
            <button
              onClick={() => setShowFeedbackModal(true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-emerald-500/20"
            >
              <Star className="w-3.5 h-3.5 fill-current" /> Rate Resolution
            </button>
          )}
        </div>
      </div>

      {/* Workflow Stepper */}
      <ProgressStepper currentStatus={complaint.status} />

      {/* Duplicate Warning Banner */}
      {complaint.duplicateFlagged && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 flex-shrink-0 text-amber-400" />
            <div>
              <p className="font-semibold">Potential Duplicate Flagged ({complaint.duplicateSimilarityScore}% match)</p>
              <p className="text-[11px] text-amber-400/80">
                Matches active Complaint #{complaint.duplicateOfId}. Pending Admin duplicate review.
              </p>
            </div>
          </div>
          {isAdmin && (
            <Link to="/duplicate-review" className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 font-bold text-amber-300 rounded-lg">
              Review Duplicate Matrix
            </Link>
          )}
        </div>
      )}

      {/* Grid Layout: Main info & Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Complaint Overview</h2>
            <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">{complaint.description}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-800/80 text-xs">
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-semibold block">Category</span>
                <span className="font-medium text-slate-200">{complaint.category?.name || 'General'}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-semibold block">Department</span>
                <span className="font-medium text-slate-200">{complaint.department?.name || 'Unassigned'}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-semibold block">Location</span>
                <span className="font-medium text-slate-200 truncate block">{complaint.location}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-semibold block">Impact</span>
                <span className="font-medium text-slate-200">{complaint.affectedUsers} People</span>
              </div>
            </div>
          </div>

          {/* Resolution Note if resolved */}
          {complaint.resolutionNote && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-5 text-xs text-emerald-300 space-y-2">
              <h3 className="font-bold text-emerald-400 flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4" /> Resolution Summary
              </h3>
              <p className="text-emerald-200/90 whitespace-pre-line">{complaint.resolutionNote}</p>
            </div>
          )}

          {/* Student Rating Display */}
          {complaint.resolutionFeedback && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-200">Student Resolution Rating</h3>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${star <= complaint.resolutionFeedback.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-700'}`}
                    />
                  ))}
                </div>
              </div>
              {complaint.resolutionFeedback.feedback && (
                <p className="text-slate-400 italic">"{complaint.resolutionFeedback.feedback}"</p>
              )}
            </div>
          )}

          {/* Comments Section */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h2 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-blue-400" /> Discussion & Updates
            </h2>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {complaint.comments?.length === 0 ? (
                <p className="text-xs text-slate-500">No comments added yet.</p>
              ) : (
                complaint.comments.map((cm) => (
                  <div key={cm.id} className={`p-3.5 rounded-xl border text-xs ${cm.internal ? 'bg-amber-500/10 border-amber-500/20' : 'bg-slate-950 border-slate-800'}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-200">{cm.authorName}</span>
                      <span className="text-[10px] text-slate-500">
                        {new Date(cm.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-slate-300 whitespace-pre-line">{cm.content}</p>
                    {cm.internal && <span className="text-[9px] font-bold text-amber-400 mt-1 block">[STAFF INTERNAL NOTE]</span>}
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAddComment} className="pt-3 border-t border-slate-800 space-y-2">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment or status update..."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-y"
                rows={3}
              />
              <div className="flex items-center justify-between">
                {(isStaff || isAdmin) ? (
                  <label className="flex items-center gap-2 text-xs text-amber-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isInternal}
                      onChange={(e) => setIsInternal(e.target.checked)}
                      className="rounded bg-slate-950 border-slate-800 text-amber-500"
                    />
                    Staff Internal Note
                  </label>
                ) : <div />}
                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
                >
                  Post Comment <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Sidebar Info & Status Timeline */}
        <div className="space-y-6">
          {/* Metadata Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3.5 text-xs">
            <h3 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">System SLA & Assignments</h3>

            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Reported By</span>
              <span className="text-slate-200 font-medium">{complaint.student?.name} ({complaint.student?.email})</span>
            </div>

            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Assigned Staff</span>
              <span className="text-slate-200 font-medium">{complaint.assignedTo?.name || 'Unassigned'}</span>
            </div>

            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">SLA Target Deadline</span>
              <span className="text-amber-400 font-mono font-semibold">
                {complaint.slaDeadline ? new Date(complaint.slaDeadline).toLocaleString() : 'N/A'}
              </span>
            </div>
          </div>

          {/* Workflow History Timeline */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3 text-xs">
            <h3 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">Status Transition History</h3>

            <div className="relative pl-4 space-y-4 border-l border-slate-800">
              {complaint.statusHistory?.map((h) => (
                <div key={h.id} className="relative">
                  <div className="absolute -left-[21px] top-0.5 w-2.5 h-2.5 rounded-full bg-blue-500 border-2 border-slate-900" />
                  <p className="font-semibold text-slate-200">
                    {h.fromStatus ? `${h.fromStatus} → ${h.toStatus}` : h.toStatus}
                  </p>
                  <p className="text-[10px] text-slate-400">{h.note}</p>
                  <span className="text-[9px] text-slate-500 block">
                    {new Date(h.changedAt).toLocaleString()} by {h.changedBy}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Status Update Modal */}
      <Modal isOpen={showStatusModal} onClose={() => setShowStatusModal(false)} title="Update Complaint Status">
        <form onSubmit={handleUpdateStatusSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Target Status</label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
            >
              <option value="ASSIGNED">ASSIGNED</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="RESOLVED">RESOLVED</option>
              <option value="CLOSED">CLOSED</option>
            </select>
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Status Note / Resolution Proof</label>
            <textarea
              required
              rows={4}
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              placeholder="Explain actions taken or resolution evidence details..."
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white resize-y"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button type="button" onClick={() => setShowStatusModal(false)} className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold">Save Status</button>
          </div>
        </form>
      </Modal>

      {/* Student Feedback Modal */}
      <Modal isOpen={showFeedbackModal} onClose={() => setShowFeedbackModal(false)} title="Resolution Feedback">
        <form onSubmit={handleFeedbackSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-2">Rate Resolution Quality (1-5 Stars)</label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 text-2xl focus:outline-none"
                >
                  <Star className={`w-7 h-7 ${star <= rating ? 'text-amber-400 fill-amber-400' : 'text-slate-700'}`} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Optional Comments</label>
            <textarea
              rows={3}
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="How fast and effective was the resolution?"
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button type="button" onClick={() => setShowFeedbackModal(false)} className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-semibold">Submit Rating</button>
          </div>
        </form>
      </Modal>

      {/* Emergency Escalate Modal */}
      <Modal isOpen={showEscalateModal} onClose={() => setShowEscalateModal(false)} title="🚨 Emergency Escalation Request">
        <form onSubmit={handleEscalateSubmit} className="space-y-4 text-xs">
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-300">
            <p className="font-bold flex items-center gap-1.5 mb-1">
              <AlertOctagon className="w-4 h-4 text-rose-400" /> Immediate Critical Priority Shift
            </p>
            <p className="text-[11px] text-rose-300/80">
              Escalating sets this issue priority to <strong>CRITICAL (Score: 100)</strong>, reduces target resolution SLA to <strong>2 Hours</strong>, and sends urgent push notifications to all campus admins and department heads.
            </p>
          </div>
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Emergency Justification / Reason *</label>
            <textarea
              required
              rows={3}
              value={escalateReason}
              onChange={(e) => setEscalateReason(e.target.value)}
              placeholder="Explain the safety, security, or major outage emergency..."
              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white resize-y"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button type="button" onClick={() => setShowEscalateModal(false)} className="px-4 py-2 bg-slate-800 text-slate-300 rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-bold">Confirm Escalation</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
