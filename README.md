# Cluster Viewer

A Next.js web application for efficiently viewing and browsing image clusters stored in MongoDB. This application can handle over 12,000 images grouped into approximately 2,000 clusters with optimal performance.

## Features

- **Efficient Cluster Browsing**: View aggregated cluster information with pagination
- **Advanced Filtering**: Filter by image count, URL patterns, and more
- **Responsive Design**: Modern UI with Tailwind CSS
- **Modal Details**: Click any cluster to see all images in a modal
- **Lazy Loading**: Images load on demand for better performance
- **MongoDB Aggregation**: Optimized database queries using aggregation pipelines

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Database**: MongoDB with official Node.js driver
- **Language**: TypeScript

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Create a `.env.local` file in the root directory:

```env
MONGODB_URI=mongodb://localhost:27017/similarity
```

Replace the MongoDB URI with your actual connection string.

### 3. Database Setup

Ensure your MongoDB database has the following structure:

- **Database**: `similarity`
- **Collection**: `images`
- **Document Schema**:
  ```json
  {
    "_id": { "$oid": "64f82b5f8c767d86c452406c" },
    "url": "https://path/to/image.jpg",
    "title": "Cuban vibe",
    "category": "City Life",
    "cluster_id": 10,
    "user_id": { "$oid": "64f824f38c767d86c4520e25" },
    "event_id": { "$oid": "64f828058c767d86c452114f" }
  }
  ```

### 4. Run the Application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## API Endpoints

### GET `/api/clusters`

Fetches paginated and filtered cluster information.

**Query Parameters:**
- `page` (number, default: 1): Page number for pagination
- `limit` (number, default: 30): Items per page
- `sortBy` (string): Sort by 'totalImages' or '_id' (default: 'totalImages')
- `sortOrder` (string): 'asc' or 'desc' (default: 'desc')
- `minImages` (number): Minimum number of images in cluster
- `maxImages` (number): Maximum number of images in cluster
- `imageUrl` (string): Filter clusters containing images with URL matching this string

### GET `/api/clusters/[id]`

Fetches all images for a specific cluster.

**Parameters:**
- `id` (number): Cluster ID

## Components

### ClusterCard

Displays cluster information with:
- Thumbnail stack of preview images
- Cluster ID and image count
- Click handler for modal opening

### ClusterDetailModal

Modal component that shows:
- All images in the selected cluster
- Responsive grid layout
- Lazy loading for performance
- Image metadata (title, category)

## Performance Features

- **MongoDB Aggregation Pipeline**: Efficient database queries
- **Image Lazy Loading**: Images load only when visible
- **Pagination**: Handle large datasets efficiently
- **Optimized Images**: Next.js Image component with proper sizing
- **Client-side State Management**: Efficient React state handling

## File Structure

```
├── app/
│   ├── api/
│   │   └── clusters/
│   │       ├── route.ts          # Main clusters endpoint
│   │       └── [id]/
│   │           └── route.ts      # Individual cluster endpoint
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Main dashboard page
├── components/
│   ├── ClusterCard.tsx           # Cluster card component
│   └── ClusterDetailModal.tsx    # Cluster detail modal
├── lib/
│   └── mongodb.ts                # MongoDB connection utility
└── package.json
```

## Development

### Available Scripts

- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm run start`: Start production server
- `npm run lint`: Run ESLint

### Environment Variables

- `MONGODB_URI`: MongoDB connection string (required)

## License

This project is created for educational and development purposes.
