import { supabase } from './supabase';

export interface AdminStatistics {
  totalScans: number;
  positiveScans: number;
  negativeScans: number;
  noFeedbackScans: number;
  positivePercentage: string;
  negativePercentage: string;
  noFeedbackPercentage: string;
  averageConfidence: number;
}

export interface ScanRecord {
  id: number;
  timestamp: string;
  brand: string;
  equipmentType: string;
  modelNumber: string;
  serialNumber: string;
  tonnage: string;
  manufactureDate: string;
  confidence: number;
  feedback: 'up' | 'down' | null;
  feedbackNotes: string | null;
  imageAssetId: string | null;
  userId: string;
}

export interface PaginatedScans {
  data: ScanRecord[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ScanFilters {
  searchQuery?: string;
  feedbackType?: 'all' | 'positive' | 'negative' | 'none';
  sortField?: string;
  sortDirection?: 'asc' | 'desc';
}

export const getAdminStatistics = async (): Promise<AdminStatistics> => {
  const { data: scans, error } = await supabase
    .from('usage_events')
    .select('feedback, overall_confidence');

  if (error) {
    console.error('Error fetching admin statistics:', error);
    throw error;
  }
  const totalScans = scans?.length || 0;
  const positiveScans = scans?.filter(s => s.feedback === 'up').length || 0;
  const negativeScans = scans?.filter(s => s.feedback === 'down').length || 0;
  const noFeedbackScans = scans?.filter(s => !s.feedback).length || 0;

  const positivePercentage = totalScans > 0
    ? ((positiveScans / totalScans) * 100).toFixed(1)
    : '0.0';
  const negativePercentage = totalScans > 0
    ? ((negativeScans / totalScans) * 100).toFixed(1)
    : '0.0';
  const noFeedbackPercentage = totalScans > 0
    ? ((noFeedbackScans / totalScans) * 100).toFixed(1)
    : '0.0';

  const confidenceValues = scans
    ?.map(s => Number(s.overall_confidence) || 0)
    .filter(c => c > 0) || [];

  const averageConfidence = confidenceValues.length > 0
    ? confidenceValues.reduce((sum, val) => sum + val, 0) / confidenceValues.length * 100
    : 0;

  return {
    totalScans,
    positiveScans,
    negativeScans,
    noFeedbackScans,
    positivePercentage,
    negativePercentage,
    noFeedbackPercentage,
    averageConfidence: Math.round(averageConfidence),
  };
};

export const getAllScansWithPagination = async (
  page: number = 1,
  pageSize: number = 25,
  filters: ScanFilters = {}
): Promise<PaginatedScans> => {
  const {
    searchQuery,
    feedbackType = 'all',
    sortField = 'created_at',
    sortDirection = 'desc',
  } = filters;

  let query = supabase
    .from('usage_events')
    .select('*', { count: 'exact' });

  if (feedbackType === 'positive') {
    query = query.eq('feedback', 'up');
  } else if (feedbackType === 'negative') {
    query = query.eq('feedback', 'down');
  } else if (feedbackType === 'none') {
    query = query.is('feedback', null);
  }

  if (searchQuery && searchQuery.trim()) {
    const search = searchQuery.trim();
    query = query.or(
      `brand.ilike.%${search}%,` +
      `equipment_type.ilike.%${search}%,` +
      `result_summary_json->>modelNumber.ilike.%${search}%,` +
      `result_summary_json->>serialNumber.ilike.%${search}%,` +
      `feedback_notes.ilike.%${search}%`
    );
  }

  const ascending = sortDirection === 'asc';
  query = query.order(sortField, { ascending });

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;

  if (error) {
    console.error('Error fetching scans:', error);
    throw error;
  }

  const scanRecords: ScanRecord[] = (data || []).map((scan: any) => {
    const summary = scan.result_summary_json || {};
    const detail = scan.result_detail_json || {};

    return {
      id: scan.id,
      timestamp: scan.created_at,
      brand: scan.brand || summary.brand || 'Unknown',
      equipmentType: scan.equipment_type || summary.equipmentType || 'Unknown',
      modelNumber: summary.modelNumber || detail.modelNumber || 'N/A',
      serialNumber: summary.serialNumber || detail.serialNumber || 'N/A',
      tonnage: summary.tonnage || detail.tonnage || 'N/A',
      manufactureDate: scan.manufacturing_date || summary.manufactureDate || 'N/A',
      confidence: Math.round((Number(scan.overall_confidence) || 0) * 100),
      feedback: scan.feedback,
      feedbackNotes: scan.feedback_notes,
      imageAssetId: scan.image_asset_id,
      userId: scan.user_id,
    };
  });

  const totalCount = count || 0;
  const totalPages = Math.ceil(totalCount / pageSize);

  return {
    data: scanRecords,
    totalCount,
    page,
    pageSize,
    totalPages,
  };
};

export const getImageAssetsByIds = async (
  imageAssetIds: string[]
): Promise<Map<string, { bucket: string; storage_key: string; mime_type: string }>> => {
  const uniqueIds = [...new Set(imageAssetIds.filter(id => id))];

  if (uniqueIds.length === 0) {
    return new Map();
  }

  const { data, error } = await supabase
    .from('image_assets')
    .select('id, bucket, storage_key, mime_type')
    .in('id', uniqueIds);

  if (error) {
    console.error('Error fetching image assets:', error);
    return new Map();
  }

  const assetMap = new Map();
  data?.forEach((asset: any) => {
    assetMap.set(asset.id, {
      bucket: asset.bucket,
      storage_key: asset.storage_key,
      mime_type: asset.mime_type,
    });
  });

  return assetMap;
};
