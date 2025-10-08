'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { optimizeThumbnailUrl, getOriginalImageUrl } from '@/lib/thumbnail-utils';

interface ImageDocument {
  _id: string;
  url: string;
  thumb_url?: string;
  title: string;
  category: string;
  cluster_id: number;
  user_id: string;
  event_id: string;
}

interface ClusterDetailModalProps {
  clusterId: number | null;
  onClose: () => void;
}

export default function ClusterDetailModal({
  clusterId,
  onClose
}: ClusterDetailModalProps) {
  const [images, setImages] = useState<ImageDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (clusterId !== null) {
      fetchClusterImages(clusterId);
    }
  }, [clusterId]);

  const fetchClusterImages = async (id: number) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/clusters/${id}`);
      if (!response.ok) {
        throw new Error('Failed to fetch cluster images');
      }
      
      const data = await response.json();
      setImages(data.images);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (clusterId === null) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              Cluster #{clusterId}
            </h2>
            <p className="text-gray-600 mt-1">
              {loading ? 'Loading...' : `${images.length} Images`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl font-bold w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-gray-500 text-lg">Loading images...</div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-red-500 text-lg">Error: {error}</div>
            </div>
          ) : (
            <div className="p-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                {images.map((image, index) => {
                  const thumbnailUrl = optimizeThumbnailUrl(image.thumb_url || '', 200) || image.thumb_url || image.url;
                  const originalUrl = getOriginalImageUrl(image);
                  
                  return (
                    <div
                      key={image._id}
                      className="relative aspect-square rounded-lg overflow-hidden border border-gray-200 hover:shadow-md transition-shadow duration-200 cursor-pointer group"
                      onClick={() => window.open(originalUrl, '_blank')}
                      title="Click to view original image in new tab"
                    >
                      <Image
                        src={thumbnailUrl}
                        alt={image.title || `Image ${index + 1}`}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-200"
                        sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 16vw"
                        loading="lazy"
                        onError={(e) => {
                          // Fallback to original URL if thumbnail fails
                          const target = e.target as HTMLImageElement;
                          if (target.src !== originalUrl) {
                            target.src = originalUrl;
                          }
                        }}
                      />
                      
                      {/* Click indicator overlay */}
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-200 flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-white bg-opacity-90 rounded-full p-2">
                          <svg className="w-4 h-4 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </div>
                      </div>
                      
                      {image.title && (
                        <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-60 text-white text-xs p-2">
                          <div className="truncate">{image.title}</div>
                          {image.category && (
                            <div className="text-gray-300 text-xs truncate">{image.category}</div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              
              {images.length === 0 && (
                <div className="text-center text-gray-500 text-lg py-12">
                  No images found in this cluster.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
