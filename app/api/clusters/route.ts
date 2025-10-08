import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Extract query parameters
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '30');
    const sortBy = searchParams.get('sortBy') || 'totalImages';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const minImages = searchParams.get('minImages');
    const maxImages = searchParams.get('maxImages');
    const imageUrl = searchParams.get('imageUrl');
    const title = searchParams.get('title');

    const db = await getDatabase();
    const collection = db.collection('images');

    // First, get distinct cluster IDs with basic filtering
    const matchStage: any = {};
    if (imageUrl) {
      matchStage.url = { $regex: imageUrl, $options: 'i' };
    }
    if (title) {
      matchStage.title = { $regex: title, $options: 'i' };
    }

    // Get cluster IDs and their counts using a more memory-efficient approach
    const clusterCountPipeline: any[] = [];
    
    if (Object.keys(matchStage).length > 0) {
      clusterCountPipeline.push({ $match: matchStage });
    }

    clusterCountPipeline.push({
      $group: {
        _id: '$cluster_id',
        count: { $sum: 1 }
      }
    });

    // Apply min/max image filters
    const countMatchStage: any = {};
    if (minImages) {
      countMatchStage.count = { $gte: parseInt(minImages) };
    }
    if (maxImages) {
      countMatchStage.count = { ...countMatchStage.count, $lte: parseInt(maxImages) };
    }

    if (Object.keys(countMatchStage).length > 0) {
      clusterCountPipeline.push({ $match: countMatchStage });
    }

    // Sort by count or cluster ID
    const sortField = sortBy === '_id' ? '_id' : 'count';
    const sortDirection = sortOrder === 'asc' ? 1 : -1;
    clusterCountPipeline.push({ $sort: { [sortField]: sortDirection } });

    // Get total count for pagination
    const countPipeline = [...clusterCountPipeline, { $count: 'total' }];
    const countResult = await collection.aggregate(countPipeline, { allowDiskUse: true }).toArray();
    const total = countResult[0]?.total || 0;

    // Add pagination to get the cluster IDs for this page
    const skip = (page - 1) * limit;
    clusterCountPipeline.push({ $skip: skip }, { $limit: limit });

    const clusterCounts = await collection.aggregate(clusterCountPipeline, { allowDiskUse: true }).toArray();

    // Now get preview images for these clusters
    const clusterIds = clusterCounts.map(cluster => cluster._id);
    
    if (clusterIds.length === 0) {
      return NextResponse.json({
        clusters: [],
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      });
    }

    // Get preview images for the clusters on this page
    const previewPipeline: any[] = [
      { $match: { cluster_id: { $in: clusterIds } } }
    ];

    if (Object.keys(matchStage).length > 0) {
      previewPipeline.push({ $match: matchStage });
    }

    previewPipeline.push(
      {
        $group: {
          _id: '$cluster_id',
          previewImages: { $push: '$thumb_url' }
        }
      },
      {
        $addFields: {
          previewImages: { $slice: ['$previewImages', 3] }
        }
      }
    );

    const previewResults = await collection.aggregate(previewPipeline, { allowDiskUse: true }).toArray();
    
    // Create a map for quick lookup
    const previewMap = new Map();
    previewResults.forEach(item => {
      previewMap.set(item._id, item.previewImages);
    });

    // Combine the results
    const clusters = clusterCounts.map(cluster => ({
      _id: cluster._id,
      totalImages: cluster.count,
      previewImages: previewMap.get(cluster._id) || []
    }));

    return NextResponse.json({
      clusters,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching clusters:', error);
    return NextResponse.json(
      { error: 'Failed to fetch clusters' },
      { status: 500 }
    );
  }
}