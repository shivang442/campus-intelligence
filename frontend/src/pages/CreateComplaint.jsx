import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import adminService from '../services/adminService';
import complaintService from '../services/complaintService';
import { PlusCircle, Upload, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';

export default function CreateComplaint() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    categoryId: '',
    affectedUsers: 1,
    severity: 'MEDIUM',
  });

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await adminService.getCategories();
      setCategories(data || []);
      if (data && data.length > 0) {
        setFormData(prev => ({ ...prev, categoryId: data[0].id }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const created = await complaintService.create({
        ...formData,
        categoryId: Number(formData.categoryId),
        affectedUsers: Number(formData.affectedUsers),
      });

      // Upload file if selected
      if (file && created.id) {
        await complaintService.uploadAttachment(created.id, file, 'EVIDENCE');
      }

      navigate(`/complaint/${created.id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setLoading(false);
    }
  };

  const selectedCategory = categories.find(c => String(c.id) === String(formData.categoryId));

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <PlusCircle className="w-5 h-5 text-blue-500" /> Report Campus Issue
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Submit details about a campus problem. Smart priority engine will calculate priority score and SLA deadline automatically.
        </p>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">Issue Title *</label>
          <input
            type="text"
            name="title"
            required
            minLength={5}
            maxLength={200}
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. WiFi disconnected in Hostel B Block 3rd Floor"
            className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Problem Category *</label>
            <select
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name} ({cat.defaultDepartment?.name || 'Auto-route'})
                </option>
              ))}
            </select>
            {selectedCategory?.defaultDepartment && (
              <p className="text-[10px] text-blue-400 mt-1 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Auto-routed to: {selectedCategory.defaultDepartment.name}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Exact Location *</label>
            <input
              type="text"
              name="location"
              required
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g. Hostel B - Room 304 / CS Lab 2"
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Impacted People (Affected Users)</label>
            <input
              type="number"
              name="affectedUsers"
              min={1}
              max={1000}
              value={formData.affectedUsers}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
            />
            <p className="text-[10px] text-slate-500 mt-1">Number of students/staff affected by this issue</p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Perceived Severity *</label>
            <select
              name="severity"
              value={formData.severity}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
            >
              <option value="LOW">LOW - Minor inconvenience</option>
              <option value="MEDIUM">MEDIUM - Moderate impact</option>
              <option value="HIGH">HIGH - Major disruption</option>
              <option value="CRITICAL">CRITICAL - Emergency / Safety hazard</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">Detailed Description *</label>
          <textarea
            name="description"
            rows={5}
            required
            minLength={10}
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe what happened, symptoms, when it started, and any relevant observations..."
            className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 resize-y"
          />
        </div>

        {/* Evidence Upload */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">Evidence Attachment (Optional)</label>
          <div className="flex items-center gap-3 p-3 bg-slate-950 border border-slate-800 rounded-xl">
            <Upload className="w-5 h-5 text-slate-400" />
            <input
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
              accept="image/*,.pdf,.txt"
              className="text-xs text-slate-400 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-600/20 file:text-blue-400 hover:file:bg-blue-600/30 cursor-pointer"
            />
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Allowed: PNG, JPG, PDF, TXT (Max 10MB)</p>
        </div>

        <div className="pt-3 border-t border-slate-800 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs shadow-lg shadow-blue-500/25 flex items-center gap-2 disabled:opacity-50"
          >
            {loading ? 'Submitting Issue...' : 'Submit Complaint'}
            <CheckCircle2 className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
