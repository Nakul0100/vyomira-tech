-- Vyomira Tech - Initial Database Schema
-- PostgreSQL with pgvector extension

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================
-- ENUM TYPES
-- ============================================

CREATE TYPE user_role AS ENUM ('ADMIN', 'RECRUITER', 'SALES', 'COACH');
CREATE TYPE user_status AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');
CREATE TYPE candidate_status AS ENUM ('NEW', 'ACTIVE', 'PLACED', 'INACTIVE', 'BLACKLISTED');
CREATE TYPE pipeline_stage_type AS ENUM ('SOURCED', 'AI_SCREENED', 'TECHNICAL_ROUND', 'CLIENT_SUBMISSION', 'INTERVIEW', 'OFFERED', 'HIRED');
CREATE TYPE submission_status AS ENUM ('PENDING', 'SUBMITTED', 'SHORTLISTED', 'REJECTED', 'SELECTED');
CREATE TYPE mandate_status AS ENUM ('OPEN', 'IN_PROGRESS', 'FILLED', 'CLOSED', 'ON_HOLD');
CREATE TYPE resume_format AS ENUM ('PDF', 'DOCX');
CREATE TYPE activity_type AS ENUM ('LOGIN', 'LOGOUT', 'CREATE', 'UPDATE', 'DELETE', 'UPLOAD', 'SEARCH', 'EXPORT', 'SUBMISSION');

-- ============================================
-- USERS TABLE
-- ============================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role user_role NOT NULL DEFAULT 'RECRUITER',
    status user_status NOT NULL DEFAULT 'ACTIVE',
    phone VARCHAR(20),
    avatar_url VARCHAR(500),
    last_login_at TIMESTAMPTZ,
    password_reset_token VARCHAR(255),
    password_reset_expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_status ON users(status);

-- ============================================
-- CANDIDATES TABLE
-- ============================================

CREATE TABLE candidates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    alternate_phone VARCHAR(20),
    current_company VARCHAR(255),
    current_role VARCHAR(255),
    experience_years DECIMAL(4,1),
    current_location VARCHAR(255),
    preferred_locations TEXT[],
    current_ctc DECIMAL(12,2),
    expected_ctc DECIMAL(12,2),
    notice_period_days INTEGER,
    status candidate_status NOT NULL DEFAULT 'NEW',
    source VARCHAR(100),
    linkedin_url VARCHAR(500),
    github_url VARCHAR(500),
    portfolio_url VARCHAR(500),
    summary TEXT,
    notes TEXT,
    ai_risk_score DECIMAL(5,2),
    embedding vector(1536),
    assigned_recruiter_id UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_candidates_email ON candidates(email);
CREATE INDEX idx_candidates_phone ON candidates(phone);
CREATE INDEX idx_candidates_status ON candidates(status);
CREATE INDEX idx_candidates_name_trgm ON candidates USING gin ((first_name || ' ' || last_name) gin_trgm_ops);
CREATE INDEX idx_candidates_embedding ON candidates USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
CREATE INDEX idx_candidates_recruiter ON candidates(assigned_recruiter_id);

-- ============================================
-- SKILLS TABLE
-- ============================================

CREATE TABLE skills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    category VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_skills_name ON skills(name);
CREATE INDEX idx_skills_category ON skills(category);

-- ============================================
-- CANDIDATE_SKILLS TABLE
-- ============================================

CREATE TABLE candidate_skills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    skill_id UUID NOT NULL REFERENCES skills(id) ON DELETE CASCADE,
    proficiency_level INTEGER CHECK (proficiency_level BETWEEN 1 AND 10),
    years_of_experience DECIMAL(4,1),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(id),
    UNIQUE(candidate_id, skill_id)
);

CREATE INDEX idx_candidate_skills_candidate ON candidate_skills(candidate_id);
CREATE INDEX idx_candidate_skills_skill ON candidate_skills(skill_id);

-- ============================================
-- RESUMES TABLE
-- ============================================

CREATE TABLE resumes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    original_filename VARCHAR(500) NOT NULL,
    file_format resume_format NOT NULL,
    s3_raw_key VARCHAR(500) NOT NULL,
    s3_parsed_key VARCHAR(500),
    s3_masked_key VARCHAR(500),
    parsed_data JSONB,
    is_primary BOOLEAN NOT NULL DEFAULT false,
    parsed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_resumes_candidate ON resumes(candidate_id);
CREATE INDEX idx_resumes_primary ON resumes(candidate_id, is_primary) WHERE is_primary = true;

-- ============================================
-- COMPANIES TABLE
-- ============================================

CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    industry VARCHAR(100),
    website VARCHAR(500),
    company_size VARCHAR(50),
    headquarters_location VARCHAR(255),
    description TEXT,
    logo_url VARCHAR(500),
    is_active BOOLEAN NOT NULL DEFAULT true,
    assigned_sales_id UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_companies_name ON companies(name);
CREATE INDEX idx_companies_industry ON companies(industry);
CREATE INDEX idx_companies_sales ON companies(assigned_sales_id);

-- ============================================
-- COMPANY_CONTACTS TABLE
-- ============================================

CREATE TABLE company_contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(20),
    designation VARCHAR(100),
    department VARCHAR(100),
    is_primary BOOLEAN NOT NULL DEFAULT false,
    linkedin_url VARCHAR(500),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_company_contacts_company ON company_contacts(company_id);
CREATE INDEX idx_company_contacts_email ON company_contacts(email);

-- ============================================
-- JOB_MANDATES TABLE
-- ============================================

CREATE TABLE job_mandates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    contact_id UUID REFERENCES company_contacts(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    requirements TEXT,
    required_skills TEXT[],
    experience_min DECIMAL(4,1),
    experience_max DECIMAL(4,1),
    salary_min DECIMAL(12,2),
    salary_max DECIMAL(12,2),
    location VARCHAR(255),
    remote_policy VARCHAR(50),
    positions_count INTEGER NOT NULL DEFAULT 1,
    positions_filled INTEGER NOT NULL DEFAULT 0,
    status mandate_status NOT NULL DEFAULT 'OPEN',
    priority INTEGER CHECK (priority BETWEEN 1 AND 5) DEFAULT 3,
    deadline DATE,
    embedding vector(1536),
    assigned_recruiter_id UUID REFERENCES users(id),
    assigned_sales_id UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_job_mandates_company ON job_mandates(company_id);
CREATE INDEX idx_job_mandates_status ON job_mandates(status);
CREATE INDEX idx_job_mandates_recruiter ON job_mandates(assigned_recruiter_id);
CREATE INDEX idx_job_mandates_embedding ON job_mandates USING ivfflat (embedding vector_cosine_ops) WITH (lists = 50);

-- ============================================
-- PIPELINE_STAGES TABLE
-- ============================================

CREATE TABLE pipeline_entries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    candidate_id UUID NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
    mandate_id UUID NOT NULL REFERENCES job_mandates(id) ON DELETE CASCADE,
    stage pipeline_stage_type NOT NULL DEFAULT 'SOURCED',
    stage_order INTEGER NOT NULL DEFAULT 0,
    notes TEXT,
    ai_match_score DECIMAL(5,2),
    moved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    moved_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(id),
    UNIQUE(candidate_id, mandate_id)
);

CREATE INDEX idx_pipeline_candidate ON pipeline_entries(candidate_id);
CREATE INDEX idx_pipeline_mandate ON pipeline_entries(mandate_id);
CREATE INDEX idx_pipeline_stage ON pipeline_entries(stage);

-- ============================================
-- SUBMISSIONS TABLE
-- ============================================

CREATE TABLE submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    pipeline_entry_id UUID NOT NULL REFERENCES pipeline_entries(id) ON DELETE CASCADE,
    candidate_id UUID NOT NULL REFERENCES candidates(id),
    mandate_id UUID NOT NULL REFERENCES job_mandates(id),
    company_id UUID NOT NULL REFERENCES companies(id),
    resume_id UUID REFERENCES resumes(id),
    status submission_status NOT NULL DEFAULT 'PENDING',
    submitted_at TIMESTAMPTZ,
    client_feedback TEXT,
    internal_notes TEXT,
    masked_resume_url VARCHAR(500),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_submissions_candidate ON submissions(candidate_id);
CREATE INDEX idx_submissions_mandate ON submissions(mandate_id);
CREATE INDEX idx_submissions_company ON submissions(company_id);
CREATE INDEX idx_submissions_status ON submissions(status);

-- ============================================
-- STUDENTS TABLE
-- ============================================

CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20),
    enrollment_date DATE,
    graduation_date DATE,
    course VARCHAR(255),
    batch VARCHAR(100),
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    coach_id UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_students_email ON students(email);
CREATE INDEX idx_students_coach ON students(coach_id);

-- ============================================
-- STUDENT_PORTFOLIOS TABLE
-- ============================================

CREATE TABLE student_portfolios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    slug VARCHAR(255) NOT NULL UNIQUE,
    headline VARCHAR(255),
    bio TEXT,
    profile_photo_url VARCHAR(500),
    resume_url VARCHAR(500),
    github_url VARCHAR(500),
    linkedin_url VARCHAR(500),
    website_url VARCHAR(500),
    skills TEXT[],
    is_published BOOLEAN NOT NULL DEFAULT false,
    theme VARCHAR(50) DEFAULT 'default',
    custom_css TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_portfolios_student ON student_portfolios(student_id);
CREATE INDEX idx_portfolios_slug ON student_portfolios(slug);

-- ============================================
-- PORTFOLIO_PROJECTS TABLE
-- ============================================

CREATE TABLE portfolio_projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    portfolio_id UUID NOT NULL REFERENCES student_portfolios(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    tech_stack TEXT[],
    project_url VARCHAR(500),
    github_url VARCHAR(500),
    image_url VARCHAR(500),
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_portfolio_projects_portfolio ON portfolio_projects(portfolio_id);

-- ============================================
-- PORTFOLIO_CERTIFICATIONS TABLE
-- ============================================

CREATE TABLE portfolio_certifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    portfolio_id UUID NOT NULL REFERENCES student_portfolios(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    issuing_organization VARCHAR(255),
    issue_date DATE,
    expiry_date DATE,
    credential_url VARCHAR(500),
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_portfolio_certs_portfolio ON portfolio_certifications(portfolio_id);

-- ============================================
-- CRM NOTES TABLE
-- ============================================

CREATE TABLE crm_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    contact_id UUID REFERENCES company_contacts(id),
    mandate_id UUID REFERENCES job_mandates(id),
    note_type VARCHAR(50) NOT NULL DEFAULT 'GENERAL',
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_crm_notes_company ON crm_notes(company_id);
CREATE INDEX idx_crm_notes_contact ON crm_notes(contact_id);

-- ============================================
-- ACTIVITY_LOGS TABLE
-- ============================================

CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    activity_type activity_type NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID,
    description TEXT,
    metadata JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID REFERENCES users(id)
);

CREATE INDEX idx_activity_logs_user ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_type ON activity_logs(activity_type);
CREATE INDEX idx_activity_logs_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_activity_logs_created ON activity_logs(created_at);

-- ============================================
-- UPDATED_AT TRIGGER FUNCTION
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to all tables
DO $$
DECLARE
    t text;
BEGIN
    FOR t IN
        SELECT table_name FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_type = 'BASE TABLE'
        AND table_name != 'schema_version'
    LOOP
        EXECUTE format('
            CREATE TRIGGER update_%I_updated_at
            BEFORE UPDATE ON %I
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()',
            t, t);
    END LOOP;
END;
$$;

-- ============================================
-- SEED DEFAULT ADMIN USER
-- password: Admin@123 (bcrypt hash)
-- ============================================

INSERT INTO users (email, password_hash, first_name, last_name, role, status)
VALUES (
    'admin@vyomira.tech',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'System',
    'Admin',
    'ADMIN',
    'ACTIVE'
);
