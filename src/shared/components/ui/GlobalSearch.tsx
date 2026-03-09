/**
 * Global Search Component
 */

import { memo, useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, FileText, Users, Calendar, MessageSquare, CheckSquare, Building } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useFocusTrap } from '@/core/hooks/useAccessibility';

interface SearchResult {
  id: string;
  type: 'task' | 'user' | 'organization' | 'file' | 'meeting' | 'chat';
  title: string;
  subtitle?: string;
  url: string;
}

const ICON_MAP = {
  task: CheckSquare,
  user: Users,
  organization: Building,
  file: FileText,
  meeting: Calendar,
  chat: MessageSquare,
} as const;

export const GlobalSearch = memo(() => {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const modalRef = useFocusTrap(isOpen);

  // Mock search function - replace with actual API call
  const search = async (searchQuery: string): Promise<SearchResult[]> => {
    if (!searchQuery.trim()) return [];

    // Simulate API call
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          {
            id: '1',
            type: 'task' as const,
            title: 'Complete project documentation',
            subtitle: 'Due tomorrow',
            url: '/tasks/1',
          },
          {
            id: '2',
            type: 'user' as const,
            title: 'John Doe',
            subtitle: 'Software Engineer',
            url: '/users/2',
          },
          {
            id: '3',
            type: 'organization' as const,
            title: 'Acme Corp',
            subtitle: '50 members',
            url: '/organizations/3',
          },
        ].filter((item) => 
          item.title.toLowerCase().includes(searchQuery.toLowerCase())
        ));
      }, 300);
    });
  };

  useEffect(() => {
    const handleSearch = async () => {
      const searchResults = await search(query);
      setResults(searchResults);
      setSelectedIndex(0);
    };

    if (query) {
      handleSearch();
    }
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+K or Ctrl+K to open search
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
        setTimeout(() => inputRef.current?.focus(), 100);
      }

      // ESC to close
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        setQuery('');
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      handleSelect(results[selectedIndex]);
    }
  };

  const handleSelect = (result: SearchResult) => {
    navigate(result.url);
    setIsOpen(false);
    setQuery('');
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
        aria-label={t('a11y.openSearch')}
      >
        <Search className="w-4 h-4" />
        <span className="hidden md:inline">{t('common.search')}</span>
        <kbd className="hidden md:inline-block px-2 py-0.5 text-xs font-semibold text-gray-600 bg-white border border-gray-300 rounded">
          ⌘K
        </kbd>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-start justify-center pt-20">
      <div
        ref={modalRef}
        className="w-full max-w-2xl bg-white rounded-lg shadow-2xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label={t('a11y.globalSearch')}
      >
        <div className="flex items-center px-4 py-3 border-b border-gray-200">
          <Search className="w-5 h-5 text-gray-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              const nextQuery = e.target.value;
              setQuery(nextQuery);
              if (!nextQuery) {
                setResults([]);
                setSelectedIndex(0);
              }
            }}
            onKeyDown={handleKeyDown}
            placeholder={t('searchUi.placeholder')}
            className="flex-1 px-3 py-1 text-lg outline-none"
            aria-label={t('a11y.searchInput')}
            aria-autocomplete="list"
            aria-controls="search-results"
            aria-activedescendant={results[selectedIndex]?.id}
          />
          <button
            onClick={() => {
              setIsOpen(false);
              setQuery('');
            }}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
            aria-label={t('a11y.closeSearch')}
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        {results.length > 0 && (
          <div
            id="search-results"
            className="max-h-96 overflow-y-auto"
            role="listbox"
          >
            {results.map((result, index) => {
              const Icon = ICON_MAP[result.type];
              return (
                <button
                  key={result.id}
                  id={result.id}
                  onClick={() => handleSelect(result)}
                  className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors ${
                    index === selectedIndex ? 'bg-blue-50' : ''
                  }`}
                  role="option"
                  aria-selected={index === selectedIndex}
                >
                  <Icon className="w-5 h-5 text-gray-400 shrink-0" />
                  <div className="flex-1 text-left">
                    <div className="font-medium text-gray-900">{result.title}</div>
                    {result.subtitle && (
                      <div className="text-sm text-gray-500">{result.subtitle}</div>
                    )}
                  </div>
                  <div className="text-xs text-gray-400 capitalize">{result.type}</div>
                </button>
              );
            })}
          </div>
        )}

        {query && results.length === 0 && (
          <div className="px-4 py-12 text-center text-gray-500">
            {t('searchUi.noResultsFor', { query })}
          </div>
        )}

        {!query && (
          <div className="px-4 py-12 text-center text-gray-400">
            <p className="text-sm">{t('searchUi.startTyping')}</p>
            <div className="mt-4 flex items-center justify-center gap-2 text-xs">
              <kbd className="px-2 py-1 bg-gray-100 border border-gray-300 rounded">↑</kbd>
              <kbd className="px-2 py-1 bg-gray-100 border border-gray-300 rounded">↓</kbd>
              <span>{t('searchUi.navigateHint')}</span>
              <kbd className="px-2 py-1 bg-gray-100 border border-gray-300 rounded">Enter</kbd>
              <span>{t('searchUi.selectHint')}</span>
              <kbd className="px-2 py-1 bg-gray-100 border border-gray-300 rounded">ESC</kbd>
              <span>{t('searchUi.closeHint')}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

GlobalSearch.displayName = 'GlobalSearch';
