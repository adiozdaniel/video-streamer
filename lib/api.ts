import axios, { AxiosProgressEvent } from 'axios';
import type {
  Video,
  InitiateUploadRequest,
  InitiateUploadResponse,
  VideoStatusResponse,
  UploadProgress,
} from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_CDN_API_URL || 'http://localhost';

class CDNApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  /**
   * Initiate a video upload and get presigned URL
   */
  async initiateUpload(
    filename: string,
    size: number
  ): Promise<InitiateUploadResponse> {
    const response = await axios.post<InitiateUploadResponse>(
      `${this.baseUrl}/api/upload/initiate`,
      {
        filename,
        size,
      } as InitiateUploadRequest
    );
    return response.data;
  }

  /**
   * Upload video file to presigned URL
   */
  async uploadFile(
    file: File,
    uploadUrl: string,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<void> {
    await axios.put(uploadUrl, file, {
      headers: {
        'Content-Type': file.type || 'application/octet-stream',
      },
      onUploadProgress: (progressEvent: AxiosProgressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentage = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress({
            loaded: progressEvent.loaded,
            total: progressEvent.total,
            percentage,
          });
        }
      },
    });
  }

  /**
   * Mark upload as complete and trigger processing
   */
  async completeUpload(videoId: string): Promise<void> {
    await axios.post(`${this.baseUrl}/api/upload/${videoId}/complete`);
  }

  /**
   * Get video processing status
   */
  async getVideoStatus(videoId: string): Promise<VideoStatusResponse> {
    const response = await axios.get<VideoStatusResponse>(
      `${this.baseUrl}/api/upload/${videoId}/status`
    );
    return response.data;
  }

  /**
   * List all videos (mock implementation - needs backend endpoint)
   */
  async listVideos(): Promise<Video[]> {
    try {
      // This endpoint may not exist yet in the backend
      // For now, return empty array or implement pagination
      const response = await axios.get<Video[]>(`${this.baseUrl}/api/videos`);
      return response.data;
    } catch (error) {
      console.warn('List videos endpoint not available:', error);
      // Return mock data for development
      return [];
    }
  }

  /**
   * Get HLS master playlist URL for a video
   */
  getVideoUrl(videoId: string): string {
    return `${this.baseUrl}/videos/processed/${videoId}/master.m3u8`;
  }

  /**
   * Get video thumbnail URL (if available)
   */
  getThumbnailUrl(videoId: string): string {
    return `${this.baseUrl}/videos/processed/${videoId}/thumbnail.jpg`;
  }
}

export const cdnApi = new CDNApiClient(API_BASE_URL);
