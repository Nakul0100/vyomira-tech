import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Github, Linkedin, Globe, ExternalLink, Mail } from 'lucide-react';
import { studentApi } from '../services/api';
import type { Portfolio } from '../types';

export default function PublicPortfolioPage() {
  const { slug } = useParams<{ slug: string }>();
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (slug) loadPortfolio(slug);
  }, [slug]);

  const loadPortfolio = async (portfolioSlug: string) => {
    try {
      const response = await studentApi.getPublicPortfolio(portfolioSlug);
      setPortfolio(response.data);
    } catch {
      setError('Portfolio not found');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  if (error || !portfolio) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Portfolio Not Found</h1>
          <p className="mt-2 text-gray-500">The portfolio you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary-600 to-secondary-600 py-16 text-white">
        <div className="mx-auto max-w-4xl px-6 text-center">
          {portfolio.profilePhotoUrl && (
            <img
              src={portfolio.profilePhotoUrl}
              alt="Profile"
              className="mx-auto mb-6 h-32 w-32 rounded-full border-4 border-white/20 object-cover"
            />
          )}
          <h1 className="text-4xl font-bold">{portfolio.headline || 'Student Portfolio'}</h1>
          {portfolio.bio && <p className="mt-4 text-lg text-white/80 max-w-2xl mx-auto">{portfolio.bio}</p>}

          {/* Social Links */}
          <div className="mt-6 flex justify-center gap-4">
            {portfolio.githubUrl && (
              <a href={portfolio.githubUrl} target="_blank" rel="noopener noreferrer" className="rounded-full bg-white/10 p-3 hover:bg-white/20 transition-colors">
                <Github className="h-5 w-5" />
              </a>
            )}
            {portfolio.linkedinUrl && (
              <a href={portfolio.linkedinUrl} target="_blank" rel="noopener noreferrer" className="rounded-full bg-white/10 p-3 hover:bg-white/20 transition-colors">
                <Linkedin className="h-5 w-5" />
              </a>
            )}
            {portfolio.websiteUrl && (
              <a href={portfolio.websiteUrl} target="_blank" rel="noopener noreferrer" className="rounded-full bg-white/10 p-3 hover:bg-white/20 transition-colors">
                <Globe className="h-5 w-5" />
              </a>
            )}
            {portfolio.resumeUrl && (
              <a href={portfolio.resumeUrl} target="_blank" rel="noopener noreferrer" className="rounded-full bg-white/10 p-3 hover:bg-white/20 transition-colors">
                <Mail className="h-5 w-5" />
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-6 py-12 space-y-12">
        {/* Skills */}
        {portfolio.skills && portfolio.skills.length > 0 && (
          <section>
            <h2 className="mb-4 text-2xl font-bold text-gray-900">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {portfolio.skills.map((skill, idx) => (
                <span key={idx} className="rounded-full bg-primary-100 px-4 py-1.5 text-sm font-medium text-primary-700">
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Projects */}
        {portfolio.projects && portfolio.projects.length > 0 && (
          <section>
            <h2 className="mb-6 text-2xl font-bold text-gray-900">Projects</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {portfolio.projects.map((project, idx) => (
                <div key={idx} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
                  {project.imageUrl && (
                    <img src={project.imageUrl} alt={project.title} className="mb-4 h-40 w-full rounded-lg object-cover" />
                  )}
                  <h3 className="text-lg font-semibold text-gray-900">{project.title}</h3>
                  {project.description && <p className="mt-2 text-sm text-gray-600">{project.description}</p>}
                  {project.techStack && project.techStack.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {project.techStack.map((tech, i) => (
                        <span key={i} className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600">{tech}</span>
                      ))}
                    </div>
                  )}
                  <div className="mt-4 flex gap-3">
                    {project.projectUrl && (
                      <a href={project.projectUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-primary-600 hover:underline">
                        <ExternalLink className="h-3.5 w-3.5" /> Live Demo
                      </a>
                    )}
                    {project.githubUrl && (
                      <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-gray-600 hover:underline">
                        <Github className="h-3.5 w-3.5" /> Source
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Certifications */}
        {portfolio.certifications && portfolio.certifications.length > 0 && (
          <section>
            <h2 className="mb-4 text-2xl font-bold text-gray-900">Certifications</h2>
            <div className="space-y-3">
              {portfolio.certifications.map((cert, idx) => (
                <div key={idx} className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4">
                  <div>
                    <h3 className="font-medium text-gray-900">{cert.name}</h3>
                    {cert.issuingOrganization && <p className="text-sm text-gray-500">{cert.issuingOrganization}</p>}
                  </div>
                  {cert.credentialUrl && (
                    <a href={cert.credentialUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-600 hover:underline">
                      Verify
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="border-t border-gray-200 pt-8 text-center text-sm text-gray-400">
          Powered by Vyomira Tech
        </footer>
      </div>
    </div>
  );
}
