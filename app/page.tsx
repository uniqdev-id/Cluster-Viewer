'use client';

import { useState, useEffect } from 'react';
import ClusterCard from '@/components/ClusterCard';
import ClusterDetailModal from '@/components/ClusterDetailModal';

interface Cluster {
  _id: number;
  totalImages: number;
  previewImages: string[];
}

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ApiResponse {
  clusters: Cluster[];
  pagination: PaginationInfo;
}

export default function Home() {
  const [clusters, setClusters] = useState<Cluster[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 30,
    total: 0,
    totalPages: 0
  });

  // Filter and sort state
  const [filters, setFilters] = useState({
    sortBy: 'totalImages',
    sortOrder: 'desc',
    minImages: '',
    maxImages: '',
    imageUrl: '',
    title: ''
  });

  const [selectedClusterId, setSelectedClusterId] = useState<number | null>(null);

  // Fetch clusters data
  const fetchClusters = async () => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
        ...(filters.minImages && { minImages: filters.minImages }),
        ...(filters.maxImages && { maxImages: filters.maxImages }),
        ...(filters.imageUrl && { imageUrl: filters.imageUrl }),
        ...(filters.title && { title: filters.title })
      });

      const response = await fetch(`/api/clusters?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch clusters');
      }

      const data: ApiResponse = await response.json();
      setClusters(data.clusters);
      setPagination(data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  // Fetch clusters when filters or pagination change
  useEffect(() => {
    fetchClusters();
  }, [pagination.page, filters]);

  // Handle filter changes
  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page when filters change
  };

  // Handle pagination
  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  // Handle cluster card click
  const handleClusterClick = (clusterId: number) => {
    setSelectedClusterId(clusterId);
  };

  // Close modal
  const handleCloseModal = () => {
    setSelectedClusterId(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Image Cluster Viewer
          </h1>
          <p className="text-gray-600">
            Browse and explore image clusters from your MongoDB database
          </p>
        </div>

        {/* Controls Bar */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {/* Sort By */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Sort By
              </label>
              <select
                value={filters.sortBy}
                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="totalImages">Image Count</option>
                <option value="_id">Cluster ID</option>
              </select>
            </div>

            {/* Sort Order */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Order
              </label>
              <select
                value={filters.sortOrder}
                onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>

            {/* Min Images */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Min Images
              </label>
              <input
                type="number"
                value={filters.minImages}
                onChange={(e) => handleFilterChange('minImages', e.target.value)}
                placeholder="e.g., 5"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Max Images */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Images
              </label>
              <input
                type="number"
                value={filters.maxImages}
                onChange={(e) => handleFilterChange('maxImages', e.target.value)}
                placeholder="e.g., 100"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Image URL Filter */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Image URL Contains
              </label>
              <input
                type="text"
                value={filters.imageUrl}
                onChange={(e) => handleFilterChange('imageUrl', e.target.value)}
                placeholder="Search in image URLs..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Title Filter */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title Contains
              </label>
              <input
                type="text"
                value={filters.title}
                onChange={(e) => handleFilterChange('title', e.target.value)}
                placeholder="Search in image titles..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Results Summary */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex flex-wrap items-center justify-between text-sm text-gray-600">
              <div>
                {loading ? (
                  'Loading...'
                ) : (
                  `Showing ${clusters.length} of ${pagination.total} clusters`
                )}
              </div>
              <div>
                Page {pagination.page} of {pagination.totalPages}
              </div>
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-8">
            <div className="text-red-800">
              <strong>Error:</strong> {error}
            </div>
            <button
              onClick={fetchClusters}
              className="mt-2 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center py-12">
            <div className="text-gray-500 text-lg">Loading clusters...</div>
          </div>
        )}

        {/* Clusters Grid */}
        {!loading && !error && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {clusters.map((cluster) => (
                <ClusterCard
                  key={cluster._id}
                  clusterId={cluster._id}
                  totalImages={cluster.totalImages}
                  previewImages={cluster.previewImages}
                  onClick={handleClusterClick}
                />
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-8 flex justify-center">
                <nav className="flex items-center space-x-2">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page === 1}
                    className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  
                  {/* Page Numbers */}
                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    const pageNum = Math.max(1, pagination.page - 2) + i;
                    if (pageNum > pagination.totalPages) return null;
                    
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`px-3 py-2 text-sm font-medium border rounded-md ${
                          pageNum === pagination.page
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'text-gray-500 bg-white border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  
                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page === pagination.totalPages}
                    className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </nav>
              </div>
            )}
          </>
        )}
      </div>

      {/* Cluster Detail Modal */}
      <ClusterDetailModal
        clusterId={selectedClusterId}
        onClose={handleCloseModal}
      />
    </div>
  );
}
