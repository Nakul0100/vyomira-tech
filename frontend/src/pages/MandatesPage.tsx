import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Briefcase, Calendar, MapPin } from 'lucide-react';
import Header from '../components/layout/Header';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { mandateApi } from '../services/api';
import type { JobMandate, PageResponse } from '../types';

const statusVariant: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple'> = {
  OPEN: 'success',
  IN_PROGRESS: 'info',
  FILLED: 'purple',
  CLOSED: 'default',
  ON_HOLD: 'warning',
};

export default function MandatesPage() {
  const [mandates, setMandates] = useState<JobMandate[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '', description: '', requirements: '', location: '',
    experienceMin: '', experienceMax: '', salaryMin: '', salaryMax: '',
    positionsCount: '1', remotePolicy: 'HYBRID', priority: '2',
  });

  const loadMandates = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string | number> = { page, size: 20 };
      if (search) params.search = search;
      const response = await mandateApi.list(params);
      const data: PageResponse<JobMandate> = response.data;
      setMandates(data.content);
      setTotalPages(data.totalPages);
    } catch {
      setMandates([]);
    } finally {
      setIsLoading(false);
    }
  }, [page, search]);

  useEffect(() => { loadMandates(); }, [loadMandates]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await mandateApi.create({
        ...formData,
        experienceMin: formData.experienceMin ? Number(formData.experienceMin) : undefined,
        experienceMax: formData.experienceMax ? Number(formData.experienceMax) : undefined,
        salaryMin: formData.salaryMin ? Number(formData.salaryMin) : undefined,
        salaryMax: formData.salaryMax ? Number(formData.salaryMax) : undefined,
        positionsCount: Number(formData.positionsCount),
        priority: Number(formData.priority),
      });
      setShowCreateModal(false);
      loadMandates();
    } catch { /* handled */ }
  };

  return (
    <div>
      <Header title="Job Mandates" />
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search mandates..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              className="h-10 w-80 rounded-lg border border-gray-300 pl-10 pr-4 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Create Mandate
          </Button>
        </div>

        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
          </div>
        ) : (
          <div className="space-y-3">
            {mandates.map((mandate) => (
              <div key={mandate.id} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50">
                      <Briefcase className="h-5 w-5 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{mandate.title}</h3>
                      <p className="text-sm text-gray-500">{mandate.companyName}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-500">
                        {mandate.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {mandate.location}
                          </span>
                        )}
                        {mandate.deadline && (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" /> Due: {new Date(mandate.deadline).toLocaleDateString()}
                          </span>
                        )}
                        <span>{mandate.experienceMin}–{mandate.experienceMax} yrs exp</span>
                        <span>{mandate.positionsFilled}/{mandate.positionsCount} positions filled</span>
                      </div>
                      {mandate.requiredSkills && mandate.requiredSkills.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {mandate.requiredSkills.slice(0, 5).map((skill, i) => (
                            <Badge key={i} variant="info">{skill}</Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge variant={statusVariant[mandate.status] || 'default'}>{mandate.status}</Badge>
                    {mandate.assignedRecruiterName && (
                      <span className="text-xs text-gray-500">Recruiter: {mandate.assignedRecruiterName}</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {mandates.length === 0 && (
              <div className="py-12 text-center text-gray-500">No mandates found</div>
            )}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center gap-2">
            <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Previous</Button>
            <span className="flex items-center px-3 text-sm text-gray-600">Page {page + 1} of {totalPages}</span>
            <Button variant="outline" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next</Button>
          </div>
        )}

        <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create Job Mandate" size="xl">
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Title *</label>
              <input type="text" required value={formData.title} onChange={(e) => setFormData(p => ({ ...p, title: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Location</label>
                <input type="text" value={formData.location} onChange={(e) => setFormData(p => ({ ...p, location: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Remote Policy</label>
                <select value={formData.remotePolicy} onChange={(e) => setFormData(p => ({ ...p, remotePolicy: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500">
                  <option value="ONSITE">Onsite</option>
                  <option value="REMOTE">Remote</option>
                  <option value="HYBRID">Hybrid</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Min Experience</label>
                <input type="number" value={formData.experienceMin} onChange={(e) => setFormData(p => ({ ...p, experienceMin: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Max Experience</label>
                <input type="number" value={formData.experienceMax} onChange={(e) => setFormData(p => ({ ...p, experienceMax: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Positions</label>
                <input type="number" value={formData.positionsCount} onChange={(e) => setFormData(p => ({ ...p, positionsCount: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Priority</label>
                <select value={formData.priority} onChange={(e) => setFormData(p => ({ ...p, priority: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500">
                  <option value="1">Low</option>
                  <option value="2">Medium</option>
                  <option value="3">High</option>
                  <option value="4">Urgent</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
              <textarea rows={3} value={formData.description} onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Requirements</label>
              <textarea rows={3} value={formData.requirements} onChange={(e) => setFormData(p => ({ ...p, requirements: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" type="button" onClick={() => setShowCreateModal(false)}>Cancel</Button>
              <Button type="submit">Create Mandate</Button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
}
