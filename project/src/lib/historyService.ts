import { ScanResult } from './mockScanData';
import { supabase } from './supabase';
import { generateSignedUrlsForAssets, getPlaceholderImage } from './imageService';

export type SortField = 'timestamp' | 'brand' | 'equipmentType' | 'confidenceLevel';
export type SortDirection = 'asc' | 'desc';
export type DateFilter = 'all' | '7days' | '30days' | '90days' | 'custom';
export type FeedbackFilter = 'all' | 'positive' | 'negative' | 'none';

export interface FilterOptions {
  dateFilter: DateFilter;
  customDateRange?: { start: Date; end: Date };
  feedbackFilter: FeedbackFilter;
}

export interface SortOptions {
  field: SortField;
  direction: SortDirection;
}

interface ImageAsset {
  id: string;
  bucket: string;
  storage_key: string;
  mime_type: string;
}

export const getFilteredScans = async (
  filters: FilterOptions,
  sort: SortOptions
): Promise<ScanResult[]> => {
  let query = supabase
    .from('usage_events')
    .select('*')
    .eq('user_id', localStorage.getItem('toolbox_user_id'));

  const now = new Date();
  switch (filters.dateFilter) {
    case '7days': {
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      query = query.gte('created_at', sevenDaysAgo.toISOString());
      break;
    }
    case '30days': {
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      query = query.gte('created_at', thirtyDaysAgo.toISOString());
      break;
    }
    case '90days': {
      const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
      query = query.gte('created_at', ninetyDaysAgo.toISOString());
      break;
    }
    case 'custom': {
      if (filters.customDateRange) {
        query = query
          .gte('created_at', filters.customDateRange.start.toISOString())
          .lte('created_at', filters.customDateRange.end.toISOString());
      }
      break;
    }
  }

  if (filters.feedbackFilter !== 'all') {
    switch (filters.feedbackFilter) {
      case 'positive':
        query = query.eq('feedback', 'up');
        break;
      case 'negative':
        query = query.eq('feedback', 'down');
        break;
      case 'none':
        query = query.is('feedback', null);
        break;
    }
  }

  const dbFieldMap: Record<SortField, string> = {
    timestamp: 'created_at',
    brand: 'brand',
    equipmentType: 'equipment_type',
    confidenceLevel: 'overall_confidence',
  };

  const sortField = dbFieldMap[sort.field];
  query = query.order(sortField, { ascending: sort.direction === 'asc' });

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching scans:', error);
    return [];
  }

  const imageAssetIds = data
    .filter(event => event.image_asset_id)
    .map(event => event.image_asset_id);

  let imageUrlMap = new Map<string, string>();

  if (imageAssetIds.length > 0) {
    const { data: imageAssets, error: imageError } = await supabase
      .from('image_assets')
      .select('id, bucket, storage_key, mime_type')
      .in('id', imageAssetIds);

    if (!imageError && imageAssets) {
      imageUrlMap = await generateSignedUrlsForAssets(imageAssets);
    }
  }

  console.log(data);

  return data.map(event => {
    const summaryJson = event.result_summary_json || {};
    const detailJson = event.result_detail_json || {};

    const confidenceDecimal = event.overall_confidence || 0;
    const confidencePercent = Math.round(confidenceDecimal * 100);

    let userFeedback: 'positive' | 'negative' | null = null;
    if (event.feedback === 'up') {
      userFeedback = 'positive';
    } else if (event.feedback === 'down') {
      userFeedback = 'negative';
    }

    const thumbnailUrl = event.image_asset_id
      ? imageUrlMap.get(event.image_asset_id) || getPlaceholderImage()
      : getPlaceholderImage();

    return {
      id: event.id.toString(),
      timestamp: new Date(event.created_at),
      brand: summaryJson.brand || event.brand || 'Unknown',
      equipmentType: detailJson.equipmentType || event.equipment_type || 'HVAC',
      tonnage: summaryJson.tonnage || 'N/A',
      modelNumber: summaryJson.modelNumber || 'N/A',
      serialNumber: summaryJson.serialNumber || 'N/A',
      manufacturingDate: summaryJson.manufactureDate || 'Unknown',
      confidenceLevel: confidencePercent,
      userFeedback,
      thumbnailUrl,
    };
  });
};

export const getPaginatedScans = (
  scans: ScanResult[],
  offset: number,
  limit: number
): ScanResult[] => {
  return scans.slice(offset, offset + limit);
};

export const getScanById = async (id: string): Promise<ScanResult | null> => {
  const { data, error } = await supabase
    .from('usage_events')
    .select('*')
    .eq('id', parseInt(id))
    .maybeSingle();

  if (error || !data) {
    console.error('Error fetching scan by ID:', error);
    return null;
  }

  const summaryJson = data.result_summary_json || {};
  const detailJson = data.result_detail_json || {};

  const confidenceDecimal = data.overall_confidence || 0;
  const confidencePercent = Math.round(confidenceDecimal * 100);

  let userFeedback: 'positive' | 'negative' | null = null;
  if (data.feedback === 'up') {
    userFeedback = 'positive';
  } else if (data.feedback === 'down') {
    userFeedback = 'negative';
  }

  let thumbnailUrl = getPlaceholderImage();

  if (data.image_asset_id) {
    const { data: imageAsset, error: imageError } = await supabase
      .from('image_assets')
      .select('id, bucket, storage_key, mime_type')
      .eq('id', data.image_asset_id)
      .maybeSingle();

    if (!imageError && imageAsset) {
      const imageUrlMap = await generateSignedUrlsForAssets([imageAsset]);
      thumbnailUrl = imageUrlMap.get(imageAsset.id);
    }
  }

  return {
    id: data.id.toString(),
    timestamp: new Date(data.created_at),
    brand: summaryJson.brand || data.brand || 'Unknown',
    equipmentType: detailJson.equipmentType || data.equipment_type || 'HVAC',
    tonnage: summaryJson.tonnage || 'N/A',
    modelNumber: summaryJson.modelNumber || 'N/A',
    serialNumber: summaryJson.serialNumber || 'N/A',
    manufacturingDate: summaryJson.manufactureDate || 'Unknown',
    confidenceLevel: confidencePercent,
    userFeedback,
    thumbnailUrl,
  };
};

export const getConfidenceBadge = (confidence: number): { label: string; color: string } => {
  if (confidence >= 85) {
    return { label: 'High Confidence', color: 'green' };
  } else if (confidence >= 70) {
    return { label: 'Medium Confidence', color: 'yellow' };
  } else {
    return { label: 'Low Confidence', color: 'orange' };
  }
};

export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
};
