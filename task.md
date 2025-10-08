Act as a senior full-stack developer specializing in Next.js and MongoDB. Your task is to create a complete Next.js web application that serves as an efficient and user-friendly viewer for a large dataset of image clusters stored in a MongoDB database.

The application must be performant, handling over 12,000 images grouped into approximately 2,000 clusters.

---

### **1. Project Setup & Technology**

*   **Framework:** Next.js (using the App Router).
*   **Styling:** Tailwind CSS for modern, responsive UI components.
*   **Database:** MongoDB. Use the official `mongodb` driver for Node.js.
*   **Environment:** The MongoDB connection URI should be stored in an environment variable `MONGODB_URI` in a `.env.local` file.

---

### **2. MongoDB Data Context**

*   **Database Name:** `similarity`
*   **Collection Name:** `images`
*   **Example Document:**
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
*   Create a reusable MongoDB client connection utility in `lib/mongodb.ts`.

---

### **3. Backend API Endpoints (in `/app/api`)**

You need to create two API routes to handle the data fetching efficiently.

**A. `GET /api/clusters` - Fetch Paginated and Filtered Clusters**

This is the main endpoint for the dashboard. It should **not** return individual images, but aggregated cluster information. It must be built using a **MongoDB Aggregation Pipeline** for performance.

*   **Functionality:**
    1.  Group documents by `cluster_id`.
    2.  For each group, calculate the total number of images (`totalImages`).
    3.  For each group, create a `previewImages` array containing the URLs of the first 3 images in that cluster.
*   **Query Parameters:**
    *   `page` (number, default 1): For pagination.
    *   `limit` (number, default 30): For pagination.
    *   `sortBy` (string, 'totalImages' or '_id', default 'totalImages'): Field to sort by.
    *   `sortOrder` (string, 'asc' or 'desc', default 'desc'): Sorting direction.
    *   `minImages` (number): Filter for clusters with at least this many images.
    *   `maxImages` (number): Filter for clusters with at most this many images.
    *   `imageUrl` (string): Filter to find clusters that contain an image whose URL contains this string.

**B. `GET /api/clusters/[id]` - Fetch All Images for a Single Cluster**

This endpoint will be called when the user clicks on a cluster to see its details in a modal.

*   **Functionality:**
    1.  Accept a cluster ID as a dynamic route parameter `[id]`.
    2.  Find all documents in the `images` collection where `cluster_id` matches the given ID.
    3.  Return an array of the full image documents for that cluster.

---

### **4. Frontend UI/UX (in `/app` and `/components`)**

**A. Main Page (`/app/page.tsx`)**

*   This page will be the main dashboard.
*   It should contain a **"Controls Bar"** at the top with UI elements for all the filtering and sorting options defined in the API.
*   Below the controls, display a **responsive grid** of `ClusterCard` components.
*   Implement state management (`useState`, `useEffect`) to:
    *   Fetch cluster data from `/api/clusters` based on the current filter/sort/page state.
    *   Handle loading and error states.
    *   Manage pagination state and render pagination controls.
*   When a `ClusterCard` is clicked, it should open the `ClusterDetailModal`, passing the required `cluster_id`.

**B. `ClusterCard` Component (`/components/ClusterCard.tsx`)**

*   This is a presentational component that receives data for a single cluster as props.
*   It should display:
    *   A **"Thumbnail Stack"**: Use absolute positioning to stack the 2-3 `previewImages` with a slight offset to create a visual pile.
    *   The Cluster ID (e.g., "Cluster #10").
    *   The total image count (e.g., "34 Images").
*   The entire card should be clickable, triggering the modal opening.

**C. `ClusterDetailModal` Component (`/components/ClusterDetailModal.tsx`)**

*   This component receives a `cluster_id` and an `onClose` function as props.
*   When it becomes visible (e.g., its `cluster_id` prop is not null), it should fetch all images for that cluster from the `/api/clusters/[id]` endpoint.
*   It should display:
    *   A clear header with the cluster ID and total image count.
    *   A **scrollable, responsive grid** of all the images belonging to the cluster.
    *   Use lazy loading for the images within the modal for a better user experience.
    *   A close button (`X`) in the corner.

---

Please provide the complete code, organized into separate files as described above (`/app/page.tsx`, `/app/api/clusters/route.ts`, `/components/ClusterCard.tsx`, etc.). Include comments where the logic is complex, especially in the MongoDB aggregation pipeline.