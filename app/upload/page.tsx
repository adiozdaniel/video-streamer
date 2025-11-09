'use client';

import { useState } from 'react';
import VideoUploader from '@/components/VideoUploader';

export default function UploadPage() {
  const [uploadComplete, setUploadComplete] = useState(false);
  const [uploadedVideoId, setUploadedVideoId] = useState<string | null>(null);

  const handleUploadComplete = (videoId: string) => {
    setUploadedVideoId(videoId);
    setUploadComplete(true);
  };

  const handleUploadAnother = () => {
    setUploadComplete(false);
    setUploadedVideoId(null);
  };

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-8">Upload Video</h1>

      {uploadComplete && uploadedVideoId ? (
        <div className="bg-green-500/10 border border-green-500/50 rounded-lg p-8 text-center">
          <div className="text-green-400 text-xl font-semibold mb-2">
            Upload Successful!
          </div>
          <p className="text-gray-300 mb-1">
            Video ID: <span className="font-mono text-sm">{uploadedVideoId}</span>
          </p>
          <p className="text-gray-400 text-sm mb-6">
            Your video is now being processed. You can view the progress in the dashboard.
          </p>
          <div className="flex gap-4 justify-center">
            <a
              href="/"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
            >
              Go to Dashboard
            </a>
            <button
              onClick={handleUploadAnother}
              className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
            >
              Upload Another
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-8">
          <VideoUploader onUploadComplete={handleUploadComplete} />
        </div>
      )}

      <div className="mt-8 bg-blue-500/10 border border-blue-500/50 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-3">Upload Requirements</h2>
        <ul className="text-gray-300 space-y-2 text-sm">
          <li>Supported formats: MP4, MOV, AVI, MKV</li>
          <li>Maximum file size: 5GB (configurable)</li>
          <li>Processing time: Varies based on video length and quality</li>
          <li>Output formats: HLS adaptive streaming (240p to 1080p, based on source resolution)</li>
          <li className="text-purple-300">✨ Progressive playback: Video playable as soon as first quality is ready!</li>
        </ul>
      </div>
    </div>
  );
}
