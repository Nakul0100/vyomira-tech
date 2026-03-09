/**
 * Vyomira Tech - Central Theme Configuration
 *
 * Admin can change these values to customize the platform appearance
 * without modifying backend code.
 */

export const themeConfig = {
  // Brand
  appName: 'Vyomira Tech',
  tagline: 'AI Powered ATS + CRM Platform',

  // Colors (CSS custom properties)
  colors: {
    primary: '#3b82f6',
    secondary: '#8b5cf6',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#06b6d4',
  },

  // Typography
  fontFamily: 'Inter, system-ui, -apple-system, sans-serif',

  // Logo
  logo: '/vite.svg',

  // Pipeline stages configuration
  pipelineStages: [
    { key: 'SOURCED', label: 'Sourced', color: '#6b7280' },
    { key: 'AI_SCREENED', label: 'AI Screened', color: '#8b5cf6' },
    { key: 'TECHNICAL_ROUND', label: 'Technical Round', color: '#3b82f6' },
    { key: 'CLIENT_SUBMISSION', label: 'Client Submission', color: '#f59e0b' },
    { key: 'INTERVIEW', label: 'Interview', color: '#06b6d4' },
    { key: 'OFFERED', label: 'Offered', color: '#10b981' },
    { key: 'HIRED', label: 'Hired', color: '#059669' },
  ],

  // Dashboard layout
  dashboard: {
    showRecentSubmissions: true,
    showPipelineChart: true,
    showProductivityMetrics: true,
    maxRecentItems: 10,
  },

  // Pagination
  defaultPageSize: 20,
  pageSizeOptions: [10, 20, 50, 100],
};
