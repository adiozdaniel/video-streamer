export interface Video {
  id: string;
  filename: string;
  size: number;
  status: VideoStatus;
  createdAt: string;
  updatedAt: string;
  processingProgress?: number;
  errorMessage?: string;
}

export type VideoStatus = 'PENDING' | 'PROCESSING' | 'READY' | 'FAILED';

export interface InitiateUploadRequest {
  filename: string;
  size: number;
}

export interface InitiateUploadResponse {
  videoId: string;
  uploadUrl: string;
  expiresIn: number;
}

export interface VideoStatusResponse {
  id: string;
  filename: string;
  status: VideoStatus;
  processingProgress?: number;
  createdAt: string;
  updatedAt: string;
  errorMessage?: string;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percentage: number;
}
