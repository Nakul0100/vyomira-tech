export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'RECRUITER' | 'SALES' | 'COACH';
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  phone?: string;
  avatarUrl?: string;
  lastLoginAt?: string;
  createdAt: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  user: User;
}

export interface Candidate {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  currentCompany?: string;
  currentRole?: string;
  experienceYears?: number;
  currentLocation?: string;
  preferredLocations?: string[];
  currentCtc?: number;
  expectedCtc?: number;
  noticePeriodDays?: number;
  status: 'NEW' | 'ACTIVE' | 'PLACED' | 'INACTIVE' | 'BLACKLISTED';
  source?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  summary?: string;
  aiRiskScore?: number;
  assignedRecruiterId?: string;
  assignedRecruiterName?: string;
  skills: CandidateSkill[];
  createdAt: string;
  updatedAt: string;
}

export interface CandidateSkill {
  id: string;
  name: string;
  category?: string;
  proficiencyLevel?: number;
  yearsOfExperience?: number;
}

export interface Company {
  id: string;
  name: string;
  industry?: string;
  website?: string;
  companySize?: string;
  headquartersLocation?: string;
  description?: string;
  logoUrl?: string;
  isActive: boolean;
  assignedSalesId?: string;
  assignedSalesName?: string;
  contacts: CompanyContact[];
  mandatesCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CompanyContact {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  designation?: string;
  department?: string;
  isPrimary: boolean;
  linkedinUrl?: string;
}

export interface JobMandate {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  description?: string;
  requirements?: string;
  requiredSkills?: string[];
  experienceMin?: number;
  experienceMax?: number;
  salaryMin?: number;
  salaryMax?: number;
  location?: string;
  remotePolicy?: string;
  positionsCount: number;
  positionsFilled: number;
  status: 'OPEN' | 'IN_PROGRESS' | 'FILLED' | 'CLOSED' | 'ON_HOLD';
  priority?: number;
  deadline?: string;
  assignedRecruiterId?: string;
  assignedRecruiterName?: string;
  assignedSalesId?: string;
  assignedSalesName?: string;
  createdAt: string;
  updatedAt: string;
}

export type PipelineStage = 'SOURCED' | 'AI_SCREENED' | 'TECHNICAL_ROUND' | 'CLIENT_SUBMISSION' | 'INTERVIEW' | 'OFFERED' | 'HIRED';

export interface PipelineEntry {
  id: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  candidateCurrentRole?: string;
  mandateId: string;
  mandateTitle: string;
  stage: PipelineStage;
  stageOrder: number;
  notes?: string;
  aiMatchScore?: number;
  movedAt: string;
  createdAt: string;
}

export interface DashboardData {
  totalCandidates: number;
  activeCandidates: number;
  placedCandidates: number;
  openMandates: number;
  inProgressMandates: number;
  totalCompanies: number;
  activeCompanies: number;
  totalSubmissions: number;
  pendingSubmissions: number;
  pipelineStageCount: Record<string, number>;
  recentSubmissions: RecentSubmission[];
  recruiterProductivity?: Record<string, number>;
}

export interface RecentSubmission {
  candidateName: string;
  companyName: string;
  mandateTitle: string;
  status: string;
  submittedAt?: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  enrollmentDate?: string;
  graduationDate?: string;
  course?: string;
  batch?: string;
  status: string;
  coachId?: string;
}

export interface Portfolio {
  id: string;
  slug: string;
  headline?: string;
  bio?: string;
  profilePhotoUrl?: string;
  resumeUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  websiteUrl?: string;
  skills?: string[];
  isPublished: boolean;
  theme: string;
  projects: PortfolioProject[];
  certifications: PortfolioCertification[];
}

export interface PortfolioProject {
  id?: string;
  title: string;
  description?: string;
  techStack?: string[];
  projectUrl?: string;
  githubUrl?: string;
  imageUrl?: string;
  displayOrder: number;
}

export interface PortfolioCertification {
  id?: string;
  name: string;
  issuingOrganization?: string;
  issueDate?: string;
  expiryDate?: string;
  credentialUrl?: string;
  displayOrder: number;
}
