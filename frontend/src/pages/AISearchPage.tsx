import { useState } from 'react';
import { Search, Brain, User } from 'lucide-react';
import Header from '../components/layout/Header';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { aiApi2 } from '../services/api';

interface SearchResult {
  candidate_id: string;
  name: string;
  score: number;
  summary: string;
  skills: string[];
}

export default function AISearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setIsSearching(true);
    setHasSearched(true);
    try {
      const response = await aiApi2.semanticSearch(query, 20);
      setResults(response.data.results || []);
    } catch {
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div>
      <Header title="AI Semantic Search" />
      <div className="p-6">
        {/* Search Section */}
        <div className="mx-auto max-w-3xl">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-100">
              <Brain className="h-8 w-8 text-primary-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Semantic Candidate Search</h2>
            <p className="mt-2 text-gray-500">
              Search using natural language. Example: "Senior React developer with fintech experience"
            </p>
          </div>

          <form onSubmit={handleSearch} className="mb-8">
            <div className="flex gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Describe the candidate you're looking for..."
                  className="h-12 w-full rounded-xl border border-gray-300 pl-12 pr-4 text-base focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
              <Button type="submit" size="lg" isLoading={isSearching}>
                <Search className="mr-2 h-5 w-5" />
                Search
              </Button>
            </div>
          </form>

          {/* Results */}
          {isSearching && (
            <div className="flex justify-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-600 border-t-transparent" />
            </div>
          )}

          {!isSearching && hasSearched && results.length === 0 && (
            <div className="py-12 text-center">
              <p className="text-gray-500">No candidates found matching your query.</p>
              <p className="mt-1 text-sm text-gray-400">Try a different search or add more candidates to the database.</p>
            </div>
          )}

          {results.length > 0 && (
            <div className="space-y-3">
              <p className="text-sm text-gray-500">{results.length} candidates found</p>
              {results.map((result, idx) => (
                <div key={idx} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100">
                      <User className="h-5 w-5 text-primary-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900">{result.name}</h3>
                        <Badge variant={result.score >= 0.8 ? 'success' : result.score >= 0.6 ? 'warning' : 'default'}>
                          {(result.score * 100).toFixed(0)}% match
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-gray-600">{result.summary}</p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {result.skills?.map((skill, i) => (
                          <Badge key={i} variant="info">{skill}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Example queries */}
          {!hasSearched && (
            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <h3 className="mb-4 font-semibold text-gray-900">Example Queries</h3>
              <div className="space-y-2">
                {[
                  'Someone who built high traffic fintech payment systems',
                  'Full-stack developer with React and Node.js experience in healthcare',
                  'Machine learning engineer with NLP specialization',
                  'DevOps engineer experienced with Kubernetes and AWS',
                  'Java backend developer with microservices architecture experience',
                ].map((example, idx) => (
                  <button
                    key={idx}
                    onClick={() => setQuery(example)}
                    className="block w-full rounded-lg px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    "{example}"
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
