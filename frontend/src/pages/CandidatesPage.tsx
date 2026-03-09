import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Filter } from 'lucide-react';
import Header from '../components/layout/Header';
import DataTable from '../components/ui/DataTable';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { candidateApi } from '../services/api';
import type { Candidate, PageResponse } from '../types';

const statusVariant: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple'> = {
  NEW: 'info',
  ACTIVE: 'success',
  PLACED: 'purple',
  INACTIVE: 'default',
  BLACKLISTED: 'danger',
};

export default function CandidatesPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    currentCompany: '', currentRole: '', experienceYears: '',
    currentLocation: '', source: '', linkedinUrl: '', summary: '',
  });

  const loadCandidates = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string | number> = { page, size: 20 };
      if (search) params.search = search;
      const response = await candidateApi.list(params);
      const data: PageResponse<Candidate> = response.data;
      setCandidates(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
    } catch {
      setCandidates([]);
    } finally {
      setIsLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    loadCandidates();
  }, [loadCandidates]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await candidateApi.create({
        ...formData,
        experienceYears: formData.experienceYears ? Number(formData.experienceYears) : undefined,
      });
      setShowCreateModal(false);
      setFormData({ firstName: '', lastName: '', email: '', phone: '', currentCompany: '', currentRole: '', experienceYears: '', currentLocation: '', source: '', linkedinUrl: '', summary: '' });
      loadCandidates();
    } catch {
      // Error handled by interceptor
    }
  };

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (c: Candidate) => (
        <div>
          <p className="font-medium">{c.firstName} {c.lastName}</p>
          <p className="text-xs text-gray-500">{c.email}</p>
        </div>
      ),
    },
    { key: 'currentRole', header: 'Role', render: (c: Candidate) => c.currentRole || '-' },
    { key: 'currentCompany', header: 'Company', render: (c: Candidate) => c.currentCompany || '-' },
    { key: 'experienceYears', header: 'Exp (yrs)', render: (c: Candidate) => c.experienceYears ?? '-' },
    { key: 'currentLocation', header: 'Location', render: (c: Candidate) => c.currentLocation || '-' },
    {
      key: 'skills',
      header: 'Skills',
      render: (c: Candidate) => (
        <div className="flex flex-wrap gap-1 max-w-xs">
          {c.skills?.slice(0, 3).map((s, i) => (
            <Badge key={i} variant="info">{s.name}</Badge>
          ))}
          {c.skills?.length > 3 && <Badge>+{c.skills.length - 3}</Badge>}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (c: Candidate) => <Badge variant={statusVariant[c.status] || 'default'}>{c.status}</Badge>,
    },
  ];

  return (
    <div>
      <Header title="Candidates" />
      <div className="p-6 space-y-4">
        {/* Toolbar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search candidates..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                className="h-10 w-80 rounded-lg border border-gray-300 pl-10 pr-4 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </div>
            <Button variant="outline" size="sm">
              <Filter className="mr-2 h-4 w-4" />
              Filters
            </Button>
          </div>
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Candidate
          </Button>
        </div>

        {/* Table */}
        <DataTable
          columns={columns as any}
          data={candidates as any}
          page={page}
          totalPages={totalPages}
          totalElements={totalElements}
          onPageChange={setPage}
          isLoading={isLoading}
        />

        {/* Create Modal */}
        <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Add Candidate" size="lg">
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">First Name *</label>
                <input type="text" required value={formData.firstName} onChange={(e) => setFormData(p => ({ ...p, firstName: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Last Name *</label>
                <input type="text" required value={formData.lastName} onChange={(e) => setFormData(p => ({ ...p, lastName: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Email *</label>
                <input type="email" required value={formData.email} onChange={(e) => setFormData(p => ({ ...p, email: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Phone</label>
                <input type="text" value={formData.phone} onChange={(e) => setFormData(p => ({ ...p, phone: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Current Company</label>
                <input type="text" value={formData.currentCompany} onChange={(e) => setFormData(p => ({ ...p, currentCompany: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Current Role</label>
                <input type="text" value={formData.currentRole} onChange={(e) => setFormData(p => ({ ...p, currentRole: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Experience (years)</label>
                <input type="number" value={formData.experienceYears} onChange={(e) => setFormData(p => ({ ...p, experienceYears: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Location</label>
                <input type="text" value={formData.currentLocation} onChange={(e) => setFormData(p => ({ ...p, currentLocation: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Summary</label>
              <textarea rows={3} value={formData.summary} onChange={(e) => setFormData(p => ({ ...p, summary: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" type="button" onClick={() => setShowCreateModal(false)}>Cancel</Button>
              <Button type="submit">Create Candidate</Button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
}
