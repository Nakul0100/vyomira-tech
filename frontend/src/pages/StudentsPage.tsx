import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, GraduationCap, ExternalLink } from 'lucide-react';
import Header from '../components/layout/Header';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { studentApi } from '../services/api';
import type { Student } from '../types';

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPortfolioModal, setShowPortfolioModal] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', phone: '',
    course: '', batch: '', enrollmentDate: '', graduationDate: '',
  });
  const [portfolioData, setPortfolioData] = useState({
    slug: '', headline: '', bio: '', githubUrl: '', linkedinUrl: '',
    websiteUrl: '', theme: 'default',
  });

  const loadStudents = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string | number> = { size: 50 };
      if (search) params.search = search;
      const response = await studentApi.list(params);
      const data = response.data.content || response.data;
      setStudents(Array.isArray(data) ? data : []);
    } catch {
      setStudents([]);
    } finally {
      setIsLoading(false);
    }
  }, [search]);

  useEffect(() => { loadStudents(); }, [loadStudents]);

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await studentApi.create(formData);
      setShowCreateModal(false);
      setFormData({ firstName: '', lastName: '', email: '', phone: '', course: '', batch: '', enrollmentDate: '', graduationDate: '' });
      loadStudents();
    } catch { /* handled */ }
  };

  const handleCreatePortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await studentApi.createPortfolio(selectedStudentId, portfolioData);
      setShowPortfolioModal(false);
      loadStudents();
    } catch { /* handled */ }
  };

  const openPortfolioModal = (studentId: string, firstName: string, lastName: string) => {
    setSelectedStudentId(studentId);
    setPortfolioData({
      slug: `${firstName}-${lastName}`.toLowerCase().replace(/\s+/g, '-'),
      headline: '', bio: '', githubUrl: '', linkedinUrl: '', websiteUrl: '', theme: 'default',
    });
    setShowPortfolioModal(true);
  };

  return (
    <div>
      <Header title="Student Portfolio Management" />
      <div className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search students..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-80 rounded-lg border border-gray-300 pl-10 pr-4 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Student
          </Button>
        </div>

        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {students.map((student) => (
              <div key={student.id} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100">
                    <GraduationCap className="h-5 w-5 text-primary-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{student.firstName} {student.lastName}</h3>
                    <p className="text-sm text-gray-500">{student.email}</p>
                  </div>
                </div>
                <div className="mt-3 space-y-1 text-sm text-gray-600">
                  {student.course && <p>Course: {student.course}</p>}
                  {student.batch && <p>Batch: {student.batch}</p>}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                  <Badge variant={student.status === 'ACTIVE' ? 'success' : 'default'}>
                    {student.status}
                  </Badge>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openPortfolioModal(student.id, student.firstName, student.lastName)}
                    >
                      Create Portfolio
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => window.open(`/portfolio/public/${student.firstName}-${student.lastName}`.toLowerCase(), '_blank')}
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            {students.length === 0 && (
              <div className="col-span-full py-12 text-center text-gray-500">No students found</div>
            )}
          </div>
        )}

        {/* Create Student Modal */}
        <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Add Student" size="lg">
          <form onSubmit={handleCreateStudent} className="space-y-4">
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
                <label className="mb-1 block text-sm font-medium text-gray-700">Course</label>
                <input type="text" value={formData.course} onChange={(e) => setFormData(p => ({ ...p, course: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Batch</label>
                <input type="text" value={formData.batch} onChange={(e) => setFormData(p => ({ ...p, batch: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" type="button" onClick={() => setShowCreateModal(false)}>Cancel</Button>
              <Button type="submit">Create Student</Button>
            </div>
          </form>
        </Modal>

        {/* Portfolio Modal */}
        <Modal isOpen={showPortfolioModal} onClose={() => setShowPortfolioModal(false)} title="Create Portfolio" size="lg">
          <form onSubmit={handleCreatePortfolio} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">URL Slug *</label>
                <input type="text" required value={portfolioData.slug} onChange={(e) => setPortfolioData(p => ({ ...p, slug: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
                <p className="mt-1 text-xs text-gray-400">vyomira.tech/portfolio/{portfolioData.slug}</p>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Theme</label>
                <select value={portfolioData.theme} onChange={(e) => setPortfolioData(p => ({ ...p, theme: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500">
                  <option value="default">Default</option>
                  <option value="modern">Modern</option>
                  <option value="minimal">Minimal</option>
                  <option value="creative">Creative</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="mb-1 block text-sm font-medium text-gray-700">Headline</label>
                <input type="text" value={portfolioData.headline} onChange={(e) => setPortfolioData(p => ({ ...p, headline: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" placeholder="e.g. Full Stack Developer" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">GitHub URL</label>
                <input type="url" value={portfolioData.githubUrl} onChange={(e) => setPortfolioData(p => ({ ...p, githubUrl: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">LinkedIn URL</label>
                <input type="url" value={portfolioData.linkedinUrl} onChange={(e) => setPortfolioData(p => ({ ...p, linkedinUrl: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Bio</label>
              <textarea rows={4} value={portfolioData.bio} onChange={(e) => setPortfolioData(p => ({ ...p, bio: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500" />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" type="button" onClick={() => setShowPortfolioModal(false)}>Cancel</Button>
              <Button type="submit">Create Portfolio</Button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
}
