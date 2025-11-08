'use client';

import { useState, useRef } from 'react';
import { cdnApi } from '@/lib/api';
import type { UploadProgress } from '@/types';

interface VideoUploaderProps {
  onUploadComplete?: (videoId: string) => void;
}

type UploadState = 'idle' | 'uploading' | 'processing' | 'error';

export default function VideoUploader({ onUploadComplete }: VideoUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploadState, setUploadState] = useState<UploadState>('idle');
  const [progress, setProgress] = useState<UploadProgress>({
    loaded: 0,
    total: 0,
    percentage: 0,
  });
  const [error, setError] = useState<string | null>(null);
  const [videoId, setVideoId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // Validate file type
      const validTypes = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'];
      if (!validTypes.includes(selectedFile.type) && !selectedFile.name.match(/\.(mp4|mov|avi|mkv)$/i)) {
        setError('Invalid file type. Please select a video file (MP4, MOV, AVI, MKV)');
        return;
      }

      // Validate file size (5GB limit)
      const maxSize = 5 * 1024 * 1024 * 1024; // 5GB
      if (selectedFile.size > maxSize) {
        setError('File too large. Maximum size is 5GB');
        return;
      }

      setFile(selectedFile);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploadState('uploading');
    setError(null);
    setProgress({ loaded: 0, total: file.size, percentage: 0 });

    try {
      // Step 1: Initiate upload and get presigned URL
      const { videoId: newVideoId, uploadUrl } = await cdnApi.initiateUpload(
        file.name,
        file.size
      );
      setVideoId(newVideoId);

      // Step 2: Upload file to presigned URL
      await cdnApi.uploadFile(file, uploadUrl, (uploadProgress) => {
        setProgress(uploadProgress);
      });

      // Step 3: Mark upload as complete and trigger processing
      await cdnApi.completeUpload(newVideoId);

      setUploadState('processing');

      // Notify parent component
      if (onUploadComplete) {
        onUploadComplete(newVideoId);
      }

      // Reset form
      setTimeout(() => {
        setFile(null);
        setUploadState('idle');
        setProgress({ loaded: 0, total: 0, percentage: 0 });
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }, 2000);
    } catch (err) {
      console.error('Upload error:', err);
      setError(
        err instanceof Error
          ? err.message
          : 'Upload failed. Please check if the CDN backend is running and try again.'
      );
      setUploadState('error');
    }
  };

  const handleCancel = () => {
    setFile(null);
    setError(null);
    setUploadState('idle');
    setProgress({ loaded: 0, total: 0, percentage: 0 });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* File Input */}
      {!file && uploadState === 'idle' && (
        <div>
          <label
            htmlFor="video-upload"
            className="flex flex-col items-center justify-center w-full h-64 border-2 border-gray-600 border-dashed rounded-lg cursor-pointer bg-gray-800/30 hover:bg-gray-800/50 transition-all"
          >
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              <svg
                className="w-12 h-12 mb-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
              <p className="mb-2 text-sm text-gray-300">
                <span className="font-semibold">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-gray-400">MP4, MOV, AVI, or MKV (MAX. 5GB)</p>
            </div>
            <input
              id="video-upload"
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept="video/mp4,video/quicktime,video/x-msvideo,video/x-matroska"
              onChange={handleFileSelect}
            />
          </label>
        </div>
      )}

      {/* Selected File Info */}
      {file && uploadState === 'idle' && (
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white mb-1">{file.name}</h3>
              <p className="text-sm text-gray-400">{formatBytes(file.size)}</p>
            </div>
            <button
              onClick={handleCancel}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <button
            onClick={handleUpload}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 py-3 rounded-lg font-medium transition-all"
          >
            Start Upload
          </button>
        </div>
      )}

      {/* Upload Progress */}
      {uploadState === 'uploading' && (
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Uploading...</h3>
          <div className="space-y-3">
            <div className="w-full bg-gray-700 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-300"
                style={{ width: `${progress.percentage}%` }}
              ></div>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-300">{progress.percentage}%</span>
              <span className="text-gray-400">
                {formatBytes(progress.loaded)} / {formatBytes(progress.total)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Processing State */}
      {uploadState === 'processing' && videoId && (
        <div className="bg-blue-500/10 border border-blue-500/50 rounded-lg p-6 text-center">
          <div className="text-blue-400 text-lg font-semibold mb-2">
            Upload Complete!
          </div>
          <p className="text-gray-300 mb-1">
            Video ID: <span className="font-mono text-sm">{videoId}</span>
          </p>
          <p className="text-gray-400 text-sm">
            Processing has started. This may take a few minutes.
          </p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-300 px-4 py-3 rounded-lg">
          <div className="flex items-start">
            <svg className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <span>{error}</span>
          </div>
        </div>
      )}
    </div>
  );
}
