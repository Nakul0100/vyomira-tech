import { useState, useEffect } from 'react';
import { Users, Briefcase, Building2, FileText, TrendingUp, UserCheck } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import Header from '../components/layout/Header';
import StatsCard from '../components/ui/StatsCard';
import Badge from '../components/ui/Badge';
import { dashboardApi } from '../services/api';
import type { DashboardData } from '../types';
import { themeConfig } from '../config/theme.config';

const STAGE_COLORS = themeConfig.pipelineStages.map((s) => s.color);

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await dashboardApi.get();
      setData(response.data);
    } catch {
      // Use mock data for initial display
      setData({
        totalCandidates: 0,
        activeCandidates: 0,
        placedCandidates: 0,
        openMandates: 0,
        inProgressMandates: 0,
        totalCompanies: 0,
        activeCompanies: 0,
        totalSubmissions: 0,
        pendingSubmissions: 0,
        pipelineStageCount: {},
        recentSubmissions: [],
      });
    } finally {
      setIsLoading(false);
    }
  };

  const pipelineChartData = data
    ? themeConfig.pipelineStages.map((stage) => ({
        name: stage.label,
        count: data.pipelineStageCount[stage.key] || 0,
        color: stage.color,
      }))
    : [];

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <Header title="Dashboard" />
      <div className="p-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <StatsCard title="Total Candidates" value={data?.totalCandidates ?? 0} icon={Users} color="blue" />
          <StatsCard title="Active Candidates" value={data?.activeCandidates ?? 0} icon={UserCheck} color="green" />
          <StatsCard title="Placed" value={data?.placedCandidates ?? 0} icon={TrendingUp} color="purple" />
          <StatsCard title="Open Mandates" value={data?.openMandates ?? 0} icon={Briefcase} color="amber" />
          <StatsCard title="Companies" value={data?.totalCompanies ?? 0} icon={Building2} color="cyan" />
          <StatsCard title="Submissions" value={data?.totalSubmissions ?? 0} icon={FileText} color="red" />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Pipeline Chart */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">Pipeline Overview</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={pipelineChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} angle={-20} textAnchor="end" height={60} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {pipelineChartData.map((entry, index) => (
                    <Cell key={index} fill={STAGE_COLORS[index % STAGE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Pipeline Pie Chart */}
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">Pipeline Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pipelineChartData.filter((d) => d.count > 0)}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, count }) => `${name}: ${count}`}
                >
                  {pipelineChartData.map((entry, index) => (
                    <Cell key={index} fill={STAGE_COLORS[index % STAGE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Submissions */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold text-gray-900">Recent Submissions</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Candidate</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Company</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Mandate</th>
                  <th className="px-4 py-3 text-left text-xs font-medium uppercase text-gray-500">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {data?.recentSubmissions?.length ? (
                  data.recentSubmissions.map((sub, idx) => (
                    <tr key={idx}>
                      <td className="px-4 py-3 text-sm text-gray-900">{sub.candidateName}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{sub.companyName}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{sub.mandateTitle}</td>
                      <td className="px-4 py-3">
                        <Badge variant={sub.status === 'SELECTED' ? 'success' : sub.status === 'REJECTED' ? 'danger' : 'info'}>
                          {sub.status}
                        </Badge>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-sm text-gray-500">
                      No recent submissions
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
