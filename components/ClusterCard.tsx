'use client';

import Image from 'next/image';
import { optimizeThumbnailUrl } from '@/lib/thumbnail-utils';

interface ClusterCardProps {
  clusterId: number;
  totalImages: number;
  previewImages: string[];
  onClick: (clusterId: number) => void;
}

export default function ClusterCard({
  clusterId,
  totalImages,
  previewImages,
  onClick
}: ClusterCardProps) {
  return (
    <div
      className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 cursor-pointer p-4 border border-gray-200 hover:border-gray-300"
      onClick={() => onClick(clusterId)}
    >
      {/* Thumbnail Stack */}
      <div className="relative h-32 mb-3">
        {previewImages.map((imageUrl, index) => (
          <div
            key={index}
            className="absolute top-0 left-0 w-full h-full"
            style={{
              transform: `translate(${index * 8}px, ${index * 4}px)`,
              zIndex: previewImages.length - index
            }}
          >
            <div className="relative w-full h-full rounded-md overflow-hidden border-2 border-white shadow-sm">
              <Image
                src={optimizeThumbnailUrl(imageUrl, 120) || imageUrl}
                alt={`Preview ${index + 1} for cluster ${clusterId}`}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                onError={(e) => {
                  // Fallback to original URL if thumbnail fails
                  const target = e.target as HTMLImageElement;
                  if (target.src !== imageUrl) {
                    target.src = imageUrl;
                  }
                }}
              />
            </div>
          </div>
        ))}
        
        {/* Overlay for additional images indicator */}
        {totalImages > 3 && (
          <div className="absolute bottom-1 right-1 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">
            +{totalImages - 3}
          </div>
        )}
      </div>

      {/* Cluster Info */}
      <div className="text-center">
        <h3 className="font-semibold text-gray-800 text-lg">
          Cluster #{clusterId}
        </h3>
        <p className="text-gray-600 text-sm">
          {totalImages} {totalImages === 1 ? 'Image' : 'Images'}
        </p>
      </div>
    </div>
  );
}
