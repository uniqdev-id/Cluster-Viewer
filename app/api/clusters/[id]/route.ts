import { NextRequest, NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const clusterId = parseInt(params.id);
    
    if (isNaN(clusterId)) {
      return NextResponse.json(
        { error: 'Invalid cluster ID' },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const collection = db.collection('images');

    // Find all images in the specified cluster
    const images = await collection
      .find({ cluster_id: clusterId })
      .toArray();

    return NextResponse.json({
      clusterId,
      images,
      totalImages: images.length
    });

  } catch (error) {
    console.error('Error fetching cluster details:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cluster details' },
      { status: 500 }
    );
  }
}
