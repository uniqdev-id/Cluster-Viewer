/**
 * Helper function to optimize thumbnail URLs
 * If the URL is from Cloudinary and contains "upload/", we can optimize it
 * Otherwise, return the original thumb_url
 */
export function optimizeThumbnailUrl(thumbUrl: string, size: number = 150): string {
  // If no thumb_url provided, return empty string
  if (!thumbUrl) {
    return '';
  }

  // Check if it's a Cloudinary URL
  if (thumbUrl.includes('res.cloudinary.com') && thumbUrl.includes('/upload/')) {
    // Insert the size parameter after '/upload/'
    const optimizedUrl = thumbUrl.replace('/upload/', `/upload/h_${size}/`);
    return optimizedUrl;
  }

  // For non-Cloudinary URLs, return as-is
  return thumbUrl;
}

/**
 * Get the best available image URL (thumb_url with fallback to url)
 */
export function getImageUrl(document: any, useThumbnail: boolean = true): string {
  if (useThumbnail && document.thumb_url) {
    return optimizeThumbnailUrl(document.thumb_url);
  }
  return document.url || '';
}

/**
 * Get the original image URL for opening in new tab
 */
export function getOriginalImageUrl(document: any): string {
  return document.url || '';
}

