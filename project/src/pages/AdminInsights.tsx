import { useState, useEffect, useMemo, useCallback } from 'react';
import { ThumbsUp, ThumbsDown, Activity, Calendar, Search, ArrowUpDown, X, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  getAdminStatistics,
  getAllScansWithPagination,
  getImageAssetsByIds,
  type AdminStatistics,
  type ScanRecord,
  type ScanFilters,
} from '../lib/adminService';
import { generateSignedUrl, getPlaceholderImage } from '../lib/imageService';

type SortField = 'timestamp' | 'brand' | 'equipmentType' | 'manufactureDate' | 'confidence';
type SortDirection = 'asc' | 'desc';

export default function AdminInsights() {
  const [statistics, setStatistics] = useState<AdminStatistics | null>(null);
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [imageUrls, setImageUrls] = useState<Map<string, string>>(new Map());

  const [isLoadingStats, setIsLoadingStats] = useState(true);
  const [isLoadingScans, setIsLoadingScans] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(20);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [feedbackFilter, setFeedbackFilter] = useState<'all' | 'positive' | 'negative' | 'none'>('all');
  const [activeCard, setActiveCard] = useState<'all' | 'positive' | 'negative' | 'none'>('all');
  const [sortField, setSortField] = useState<SortField>('timestamp');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  const [selectedImage, setSelectedImage] = useState<ScanRecord | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadStatistics = useCallback(async () => {
    try {
      setIsLoadingStats(true);
      setError(null);
      const stats = await getAdminStatistics();
      setStatistics(stats);
      setLastRefresh(new Date());
    } catch (err) {
      console.error('Error loading statistics:', err);
      setError('Failed to load statistics');
    } finally {
      setIsLoadingStats(false);
    }
  }, []);

  const loadScans = useCallback(async () => {
    try {
      setIsLoadingScans(true);
      setError(null);

      const filters: ScanFilters = {
        searchQuery: debouncedSearch,
        feedbackType: feedbackFilter,
        sortField: sortField === 'timestamp' ? 'created_at' : sortField === 'manufactureDate' ? 'manufacturing_date' : sortField,
        sortDirection,
      };

      const result = await getAllScansWithPagination(currentPage, pageSize, filters);
      setScans(result.data);
      setTotalCount(result.totalCount);
      setTotalPages(result.totalPages);

      const imageAssetIds = result.data
        .map(scan => scan.imageAssetId)
        .filter(id => id) as string[];

      if (imageAssetIds.length > 0) {
        const assetMap = await getImageAssetsByIds(imageAssetIds);
        const urlMap = new Map<string, string>();

        await Promise.all(
          Array.from(assetMap.entries()).map(async ([id, asset]) => {
            try {
              const url = await generateSignedUrl(asset.bucket, asset.storage_key);
              urlMap.set(id, url);
            } catch (err) {
              console.error(`Error generating URL for asset ${id}:`, err);
              urlMap.set(id, getPlaceholderImage());
            }
          })
        );

        setImageUrls(urlMap);
      }
    } catch (err) {
      console.error('Error loading scans:', err);
      setError('Failed to load scan data');
    } finally {
      setIsLoadingScans(false);
    }
  }, [currentPage, pageSize, debouncedSearch, feedbackFilter, sortField, sortDirection]);

  useEffect(() => {
    loadStatistics();
  }, [loadStatistics]);

  useEffect(() => {
    loadScans();
  }, [loadScans]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleRefresh = () => {
    loadStatistics();
    loadScans();
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handleCardClick = (filterType: 'all' | 'positive' | 'negative' | 'none') => {
    setFeedbackFilter(filterType);
    setActiveCard(filterType);
    setCurrentPage(1);
  };

  const getFeedbackIcon = (feedback: 'up' | 'down' | null) => {
    if (feedback === 'up') {
      return <ThumbsUp className="w-4 h-4 text-green-600" />;
    } else if (feedback === 'down') {
      return <ThumbsDown className="w-4 h-4 text-red-600" />;
    }
    return <span className="text-gray-400 text-xs">No feedback</span>;
  };

  const getFeedbackBadge = (feedback: 'up' | 'down' | null) => {
    if (feedback === 'up') {
      return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">Positive</span>;
    } else if (feedback === 'down') {
      return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">Negative</span>;
    }
    return <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">None</span>;
  };

  const getImageUrl = (imageAssetId: string | null): string => {
    if (!imageAssetId) return getPlaceholderImage();
    return imageUrls.get(imageAssetId) || getPlaceholderImage();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-[#0078AE] to-[#006494] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold mb-2">Admin Insights Dashboard</h1>
              <p className="text-blue-100 text-lg">P3 ID Pro Scan Analytics</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm text-blue-100">
                <Calendar className="w-4 h-4" />
                <span>Last Updated: {lastRefresh.toLocaleString()}</span>
              </div>
              <button
                onClick={handleRefresh}
                disabled={isLoadingStats || isLoadingScans}
                className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors disabled:opacity-50"
                title="Refresh data"
              >
                <RefreshCw className={`w-5 h-5 ${(isLoadingStats || isLoadingScans) ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-red-700 hover:text-red-900">
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <button
            onClick={() => handleCardClick('all')}
            className={`bg-white rounded-lg shadow-md p-6 border-t-4 border-[#0078AE] text-left transition-all duration-200 hover:shadow-lg hover:scale-105 ${
              activeCard === 'all' ? 'shadow-xl' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">Total Scans</p>
                {isLoadingStats ? (
                  <div className="h-9 w-24 bg-gray-200 animate-pulse rounded"></div>
                ) : (
                  <p className="text-3xl font-bold text-gray-900">{statistics?.totalScans.toLocaleString()}</p>
                )}
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Activity className="w-6 h-6 text-[#0078AE]" />
              </div>
            </div>
          </button>

          <button
            onClick={() => handleCardClick('positive')}
            className={`bg-white rounded-lg shadow-md p-6 border-t-4 border-green-500 text-left transition-all duration-200 hover:shadow-lg hover:scale-105 ${
              activeCard === 'positive' ? 'shadow-xl' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">Positive Feedback</p>
                {isLoadingStats ? (
                  <div className="h-9 w-20 bg-gray-200 animate-pulse rounded"></div>
                ) : (
                  <>
                    <p className="text-3xl font-bold text-gray-900">{statistics?.positivePercentage}%</p>
                    <p className="text-sm text-gray-500 mt-1">{statistics?.positiveScans.toLocaleString()} scans</p>
                  </>
                )}
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <ThumbsUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </button>

          <button
            onClick={() => handleCardClick('negative')}
            className={`bg-white rounded-lg shadow-md p-6 border-t-4 border-red-500 text-left transition-all duration-200 hover:shadow-lg hover:scale-105 ${
              activeCard === 'negative' ? 'shadow-xl' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">Negative Feedback</p>
                {isLoadingStats ? (
                  <div className="h-9 w-20 bg-gray-200 animate-pulse rounded"></div>
                ) : (
                  <>
                    <p className="text-3xl font-bold text-gray-900">{statistics?.negativePercentage}%</p>
                    <p className="text-sm text-gray-500 mt-1">{statistics?.negativeScans.toLocaleString()} scans</p>
                  </>
                )}
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <ThumbsDown className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </button>

          <button
            onClick={() => handleCardClick('none')}
            className={`bg-white rounded-lg shadow-md p-6 border-t-4 border-gray-500 text-left transition-all duration-200 hover:shadow-lg hover:scale-105 ${
              activeCard === 'none' ? 'shadow-xl' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium mb-1">No Feedback</p>
                {isLoadingStats ? (
                  <div className="h-9 w-20 bg-gray-200 animate-pulse rounded"></div>
                ) : (
                  <>
                    <p className="text-3xl font-bold text-gray-900">{statistics?.noFeedbackPercentage}%</p>
                    <p className="text-sm text-gray-500 mt-1">{statistics?.noFeedbackScans.toLocaleString()} scans</p>
                  </>
                )}
              </div>
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                <Activity className="w-6 h-6 text-gray-600" />
              </div>
            </div>
          </button>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col space-y-4 mb-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">All Feedback Data</h2>
              <div className="text-sm text-gray-600">
                Showing {scans.length > 0 ? ((currentPage - 1) * pageSize + 1) : 0} - {Math.min(currentPage * pageSize, totalCount)} of {totalCount.toLocaleString()} scans
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search feedback..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0078AE] focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {isLoadingScans ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-100 animate-pulse rounded"></div>
              ))}
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b-2 border-gray-200">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort('timestamp')}>
                        <div className="flex items-center space-x-1">
                          <span>Timestamp</span>
                          <ArrowUpDown className="w-4 h-4" />
                        </div>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort('brand')}>
                        <div className="flex items-center space-x-1">
                          <span>Brand</span>
                          <ArrowUpDown className="w-4 h-4" />
                        </div>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort('equipmentType')}>
                        <div className="flex items-center space-x-1">
                          <span>Type</span>
                          <ArrowUpDown className="w-4 h-4" />
                        </div>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort('manufactureDate')}>
                        <div className="flex items-center space-x-1">
                          <span>Mfg Date</span>
                          <ArrowUpDown className="w-4 h-4" />
                        </div>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort('confidence')}>
                        <div className="flex items-center space-x-1">
                          <span>Confidence</span>
                          <ArrowUpDown className="w-4 h-4" />
                        </div>
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Feedback
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Image
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {scans.map((scan, index) => (
                      <tr key={scan.id} className={index % 2 === 0 ? 'bg-white hover:bg-gray-50' : 'bg-gray-50 hover:bg-gray-100'}>
                        <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">
                          {new Date(scan.timestamp).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{scan.brand}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{scan.equipmentType}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{scan.manufactureDate}</td>
                        <td className="px-4 py-3 text-sm">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            scan.confidence >= 90 ? 'bg-green-100 text-green-800' :
                            scan.confidence >= 80 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {scan.confidence}%
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm">
                          <div className="flex items-center space-x-2">
                            {scan.feedbackNotes}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => setSelectedImage(scan)}
                            className="w-16 h-16 rounded-lg overflow-hidden border-2 border-gray-200 hover:border-[#0078AE] transition-colors"
                          >
                            <img
                              src={getImageUrl(scan.imageAssetId)}
                              alt="Equipment"
                              className="w-full h-full object-cover"
                            />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {scans.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-gray-500 text-lg">No scan entries found matching your criteria.</p>
                </div>
              )}

              {scans.length > 0 && (
                <div className="mt-6 flex items-center justify-between border-t pt-4">
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1 || isLoadingScans}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Previous</span>
                    </button>

                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-700">
                        Page <span className="font-medium">{currentPage}</span> of <span className="font-medium">{totalPages}</span>
                      </span>
                    </div>

                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages || isLoadingScans}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-700">Jump to page:</span>
                    <input
                      type="number"
                      min="1"
                      max={totalPages}
                      value={currentPage}
                      onChange={(e) => {
                        const page = parseInt(e.target.value);
                        if (page >= 1 && page <= totalPages) {
                          handlePageChange(page);
                        }
                      }}
                      className="w-20 px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0078AE] focus:border-transparent"
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">Scan Details</h3>
              <button
                onClick={() => setSelectedImage(null)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-gray-600" />
              </button>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <img
                    src={getImageUrl(selectedImage.imageAssetId)}
                    alt="Equipment"
                    className="w-full rounded-lg border border-gray-200"
                  />
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600 font-medium">Timestamp</p>
                    <p className="text-lg text-gray-900">{new Date(selectedImage.timestamp).toLocaleString()}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 font-medium">Brand</p>
                    <p className="text-lg text-gray-900">{selectedImage.brand}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 font-medium">Equipment Type</p>
                    <p className="text-lg text-gray-900">{selectedImage.equipmentType}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 font-medium">Model Number</p>
                    <p className="text-lg text-gray-900 font-mono">{selectedImage.modelNumber}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 font-medium">Serial Number</p>
                    <p className="text-lg text-gray-900 font-mono">{selectedImage.serialNumber}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 font-medium">Tonnage</p>
                      <p className="text-lg text-gray-900">{selectedImage.tonnage}</p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-600 font-medium">Manufacture Date</p>
                      <p className="text-lg text-gray-900">{selectedImage.manufactureDate}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 font-medium">Confidence Score</p>
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                        selectedImage.confidence >= 90 ? 'bg-green-100 text-green-800' :
                        selectedImage.confidence >= 80 ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {selectedImage.confidence}%
                      </span>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 font-medium">Feedback Status</p>
                    <div className="mt-1">
                      {getFeedbackBadge(selectedImage.feedback)}
                    </div>
                  </div>

                  {selectedImage.feedbackNotes && (
                    <div>
                      <p className="text-sm text-gray-600 font-medium">Feedback Notes</p>
                      <p className="text-lg text-gray-900 bg-gray-50 p-3 rounded-lg">{selectedImage.feedbackNotes}</p>
                    </div>
                  )}

                  <div>
                    <p className="text-sm text-gray-600 font-medium">User ID</p>
                    <p className="text-sm text-gray-700 font-mono">{selectedImage.userId}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
