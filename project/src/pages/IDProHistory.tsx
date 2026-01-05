import { useState, useEffect, useMemo } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ThumbsUp,
  ThumbsDown,
  Minus,
  Filter,
  X,
} from 'lucide-react';
import HistoryScanDetailModal from '../components/HistoryScanDetailModal';
import { ScanResult } from '../lib/mockScanData';
import {
  getFilteredScans,
  getPaginatedScans,
  getConfidenceBadge,
  formatDate,
  FilterOptions,
  SortOptions,
  SortField,
  DateFilter,
  FeedbackFilter,
} from '../lib/historyService';

const ITEMS_PER_PAGE = 10;

export default function IDProHistory() {
  const [allScans, setAllScans] = useState<ScanResult[]>([]);
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const [selectedScan, setSelectedScan] = useState<ScanResult | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [filters, setFilters] = useState<FilterOptions>({
    dateFilter: 'all' as DateFilter,
    feedbackFilter: 'all' as FeedbackFilter,
  });

  const [sort, setSort] = useState<SortOptions>({
    field: 'timestamp',
    direction: 'desc',
  });

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const scans = await getFilteredScans(filters, sort);
      setAllScans(scans);
      setIsLoading(false);
    };

    fetchData();
  }, [filters, sort]);

  const displayedScans = useMemo(() => {
    return getPaginatedScans(allScans, 0, visibleCount);
  }, [allScans, visibleCount]);

  const handleSort = (field: SortField) => {
    setSort(prev => ({
      field,
      direction: prev.field === field && prev.direction === 'desc' ? 'asc' : 'desc',
    }));
    setVisibleCount(ITEMS_PER_PAGE);
  };

  const handleDateFilterChange = (dateFilter: DateFilter) => {
    setFilters(prev => ({ ...prev, dateFilter }));
    setVisibleCount(ITEMS_PER_PAGE);
  };

  const handleFeedbackFilterChange = (feedbackFilter: FeedbackFilter) => {
    setFilters(prev => ({ ...prev, feedbackFilter }));
    setVisibleCount(ITEMS_PER_PAGE);
  };

  const handleClearFilters = () => {
    setFilters({
      dateFilter: 'all',
      feedbackFilter: 'all',
    });
    setVisibleCount(ITEMS_PER_PAGE);
  };

  const handleLoadMore = () => {
    setVisibleCount(prev => prev + ITEMS_PER_PAGE);
  };

  const activeFilterCount =
    (filters.dateFilter !== 'all' ? 1 : 0) +
    (filters.feedbackFilter !== 'all' ? 1 : 0);

  const hasMoreResults = visibleCount < allScans.length;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Scan History</h1>
          <p className="text-gray-600">
            View and manage your previous equipment scans
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <Filter className="w-4 h-4" />
                <span className="font-medium">Filters</span>
                {activeFilterCount > 0 && (
                  <span className="ml-1 px-2 py-0.5 bg-blue-600 text-white text-xs rounded-full">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {activeFilterCount > 0 && (
                <button
                  onClick={handleClearFilters}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  Clear all filters
                </button>
              )}
            </div>

            <p className="text-sm text-gray-600">
              Showing {displayedScans.length} of {allScans.length} results
            </p>
          </div>

          {showFilters && (
            <div className="p-4 border-b border-gray-200 bg-gray-50">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date Range
                  </label>
                  <select
                    value={filters.dateFilter}
                    onChange={e => handleDateFilterChange(e.target.value as DateFilter)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">All time</option>
                    <option value="7days">Last 7 days</option>
                    <option value="30days">Last 30 days</option>
                    <option value="90days">Last 90 days</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Feedback
                  </label>
                  <select
                    value={filters.feedbackFilter}
                    onChange={e => handleFeedbackFilterChange(e.target.value as FeedbackFilter)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">All feedback</option>
                    <option value="positive">Positive</option>
                    <option value="negative">Negative</option>
                    <option value="none">No feedback</option>
                  </select>
                </div>
              </div>

              {activeFilterCount > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {filters.dateFilter !== 'all' && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      {filters.dateFilter === '7days' && 'Last 7 days'}
                      {filters.dateFilter === '30days' && 'Last 30 days'}
                      {filters.dateFilter === '90days' && 'Last 90 days'}
                      <button
                        onClick={() => handleDateFilterChange('all')}
                        className="hover:bg-blue-200 rounded-full p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {filters.feedbackFilter !== 'all' && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      {filters.feedbackFilter === 'positive' && 'Positive feedback'}
                      {filters.feedbackFilter === 'negative' && 'Negative feedback'}
                      {filters.feedbackFilter === 'none' && 'No feedback'}
                      <button
                        onClick={() => handleFeedbackFilterChange('all')}
                        className="hover:bg-blue-200 rounded-full p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {isLoading ? (
            <div className="p-8">
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="animate-pulse flex gap-4">
                    <div className="w-20 h-20 bg-gray-200 rounded"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : displayedScans.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-gray-500 text-lg mb-4">No scans found matching your filters</p>
              {activeFilterCount > 0 && (
                <button
                  onClick={handleClearFilters}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Image
                      </th>
                      <th
                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort('timestamp')}
                      >
                        <div className="flex items-center gap-1">
                          Date
                          {sort.field === 'timestamp' &&
                            (sort.direction === 'desc' ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronUp className="w-4 h-4" />
                            ))}
                        </div>
                      </th>
                      <th
                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort('brand')}
                      >
                        <div className="flex items-center gap-1">
                          Brand
                          {sort.field === 'brand' &&
                            (sort.direction === 'asc' ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronUp className="w-4 h-4" />
                            ))}
                        </div>
                      </th>
                      <th
                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort('equipmentType')}
                      >
                        <div className="flex items-center gap-1">
                          Equipment Type
                          {sort.field === 'equipmentType' &&
                            (sort.direction === 'asc' ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronUp className="w-4 h-4" />
                            ))}
                        </div>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Mfg Date
                      </th>
                      <th
                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => handleSort('confidenceLevel')}
                      >
                        <div className="flex items-center gap-1">
                          Confidence
                          {sort.field === 'confidenceLevel' &&
                            (sort.direction === 'desc' ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronUp className="w-4 h-4" />
                            ))}
                        </div>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Feedback 
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {displayedScans.map(scan => {
                      const confidenceBadge = getConfidenceBadge(scan.confidenceLevel);
                      return (
                        <tr
                          key={scan.id}
                          className="hover:bg-gray-50 cursor-pointer transition-colors border-l-4 border-transparent hover:border-blue-500"
                          onClick={() => setSelectedScan(scan)}
                        >
                          <td className="px-4 py-4">
                            <img
                              src={scan.thumbnailUrl}
                              alt={`${scan.brand} ${scan.equipmentType}`}
                              className="w-20 h-20 object-cover rounded border border-gray-200"
                            />
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-900">
                            {formatDate(scan.timestamp)}
                          </td>
                          <td className="px-4 py-4 text-sm font-medium text-gray-900">
                            {scan.brand}
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-900">
                            {scan.equipmentType}
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-900">
                            {scan.manufacturingDate}
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                confidenceBadge.color === 'green'
                                  ? 'bg-green-100 text-green-800'
                                  : confidenceBadge.color === 'yellow'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-orange-100 text-orange-800'
                              }`}
                            >
                              {scan.confidenceLevel}%
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            {scan.userFeedback === 'positive' && (
                              <ThumbsUp className="w-5 h-5 text-green-600" />
                            )}
                            {scan.userFeedback === 'negative' && (
                              <ThumbsDown className="w-5 h-5 text-red-600" />
                            )}
                            {scan.userFeedback === null && (
                              <Minus className="w-5 h-5 text-gray-400" />
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="md:hidden divide-y divide-gray-200">
                {displayedScans.map(scan => {
                  const confidenceBadge = getConfidenceBadge(scan.confidenceLevel);
                  return (
                    <div
                      key={scan.id}
                      className="p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => setSelectedScan(scan)}
                    >
                      <div className="flex gap-4">
                        <img
                          src={scan.thumbnailUrl}
                          alt={`${scan.brand} ${scan.equipmentType}`}
                          className="w-24 h-24 object-cover rounded border border-gray-200 flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="font-semibold text-gray-900">{scan.brand}</h3>
                              <p className="text-sm text-gray-600">{scan.equipmentType}</p>
                            </div>
                            {scan.userFeedback === 'positive' && (
                              <ThumbsUp className="w-5 h-5 text-green-600 flex-shrink-0" />
                            )}
                            {scan.userFeedback === 'negative' && (
                              <ThumbsDown className="w-5 h-5 text-red-600 flex-shrink-0" />
                            )}
                            {scan.userFeedback === null && (
                              <Minus className="w-5 h-5 text-gray-400 flex-shrink-0" />
                            )}
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs text-gray-500">
                              {formatDate(scan.timestamp)}
                            </p>
                            <p className="text-xs text-gray-500">
                              Mfg: {scan.manufacturingDate}
                            </p>
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                confidenceBadge.color === 'green'
                                  ? 'bg-green-100 text-green-800'
                                  : confidenceBadge.color === 'yellow'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-orange-100 text-orange-800'
                              }`}
                            >
                              {scan.confidenceLevel}%
                            </span>
                          </div>
                        </div>
                      </div> 
                    </div>
                  );
                })}
              </div>

              {hasMoreResults && (
                <div className="p-6 text-center border-t border-gray-200">
                  <button
                    onClick={handleLoadMore}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    Load More ({allScans.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {selectedScan && (
          <HistoryScanDetailModal scan={selectedScan} onClose={() => setSelectedScan(null)} />
        )}
      </div>
  );
}
