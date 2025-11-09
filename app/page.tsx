'use client';

import { useEffect, useState } from 'react';
import { cdnApi } from '@/lib/api';
import VideoPlayer from '@/components/VideoPlayer';

interface Video {
  id: string;
  filename: string;
  status: string;
  createdAt: string;
  processingProgress?: number;
}

export default function Dashboard() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadVideos();
    // Refresh every 5 seconds to update processing status
    const interval = setInterval(loadVideos, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadVideos = async () => {
    try {
      const data = await cdnApi.listVideos();
      setVideos(data);
      setError(null);
    } catch (err: any) {
      // Handle 503 Service Unavailable (video-service not ready)
      if (err?.response?.status === 503 || err?.code === 'ERR_NETWORK') {
        setError('Video catalog is currently unavailable. Coming soon!');
      } else {
        setError('Failed to load videos. Make sure the CDN backend is running.');
      }
      console.error('Error loading videos:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      UPLOADING: 'bg-gray-500/20 text-gray-300',
      UPLOADED: 'bg-yellow-500/20 text-yellow-300',
      PENDING: 'bg-yellow-500/20 text-yellow-300',
      PROCESSING: 'bg-blue-500/20 text-blue-300',
      PLAYABLE: 'bg-purple-500/20 text-purple-300',
      READY: 'bg-green-500/20 text-green-300',
      FAILED: 'bg-red-500/20 text-red-300',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-500/20 text-gray-300';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Loading videos...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-white">Video Library</h1>
        <a
          href="/upload"
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all"
        >
          Upload Video
        </a>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-300 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {selectedVideo && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white">Now Playing</h2>
            <button
              onClick={() => setSelectedVideo(null)}
              className="text-gray-400 hover:text-white"
            >
              Close
            </button>
          </div>
          <VideoPlayer videoId={selectedVideo} />
        </div>
      )}

      {videos.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            {error ? 'Video catalog coming soon!' : 'No videos uploaded yet'}
          </div>
          {!error && (
            <a
              href="/upload"
              className="text-blue-400 hover:text-blue-300 underline"
            >
              Upload your first video
            </a>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video) => (
            <div
              key={video.id}
              className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-lg p-6 hover:border-gray-600 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-semibold text-white truncate flex-1">
                  {video.filename}
                </h3>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusBadge(video.status)}`}>
                  {video.status}
                </span>
              </div>

              <p className="text-sm text-gray-400 mb-4">
                ID: {video.id}
              </p>

              {video.status === 'PROCESSING' && video.processingProgress !== undefined && (
                <div className="mb-4">
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all"
                      style={{ width: `${video.processingProgress}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{video.processingProgress}% complete</p>
                </div>
              )}

              {video.status === 'PLAYABLE' && (
                <div>
                  <button
                    onClick={() => setSelectedVideo(video.id)}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-colors mb-2"
                  >
                    ▶ Play Now
                  </button>
                  <p className="text-xs text-purple-300">
                    🎬 Additional qualities still processing in background
                  </p>
                </div>
              )}

              {video.status === 'READY' && (
                <button
                  onClick={() => setSelectedVideo(video.id)}
                  className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                >
                  ▶ Play Video (All Qualities)
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
