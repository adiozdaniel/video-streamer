'use client';

import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { cdnApi } from '@/lib/api';

interface VideoPlayerProps {
  videoId: string;
}

export default function VideoPlayer({ videoId }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentQuality, setCurrentQuality] = useState<string>('Auto');
  const [availableQualities, setAvailableQualities] = useState<string[]>(['Auto']);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const videoUrl = cdnApi.getVideoUrl(videoId);

    // Check if HLS is supported
    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
        backBufferLength: 90,
      });

      hlsRef.current = hls;

      hls.loadSource(videoUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (event, data) => {
        console.log('HLS manifest loaded, found ' + data.levels.length + ' quality levels');

        // Extract quality levels
        const qualities = data.levels.map((level) => {
          return `${level.height}p`;
        });
        setAvailableQualities(['Auto', ...qualities]);
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (event, data) => {
        const level = hls.levels[data.level];
        console.log('Quality switched to:', level.height + 'p');
      });

      hls.on(Hls.Events.ERROR, (event, data) => {
        console.error('HLS error:', data);
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              setError('Network error: Failed to load video. Please check if the video is processed.');
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              setError('Media error: Failed to play video.');
              hls.recoverMediaError();
              break;
            default:
              setError('Fatal error: Unable to play video.');
              hls.destroy();
              break;
          }
        }
      });

      return () => {
        hls.destroy();
      };
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Native HLS support (Safari)
      video.src = videoUrl;
      video.addEventListener('loadedmetadata', () => {
        console.log('Video loaded (native HLS)');
      });
      video.addEventListener('error', () => {
        setError('Failed to load video. Please check if the video is processed.');
      });
    } else {
      setError('HLS is not supported in this browser.');
    }
  }, [videoId]);

  const handleQualityChange = (quality: string) => {
    const hls = hlsRef.current;
    if (!hls) return;

    setCurrentQuality(quality);

    if (quality === 'Auto') {
      hls.currentLevel = -1; // Auto quality
    } else {
      // Find level index by height
      const height = parseInt(quality);
      const levelIndex = hls.levels.findIndex((level) => level.height === height);
      if (levelIndex !== -1) {
        hls.currentLevel = levelIndex;
      }
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-300 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      <div className="relative bg-black rounded-lg overflow-hidden shadow-2xl">
        <video
          ref={videoRef}
          controls
          className="w-full aspect-video"
          playsInline
        >
          Your browser does not support the video tag.
        </video>
      </div>

      {/* Quality Selector */}
      {hlsRef.current && availableQualities.length > 1 && (
        <div className="flex items-center justify-between bg-gray-800/50 border border-gray-700 rounded-lg p-4">
          <span className="text-sm text-gray-300 font-medium">Quality:</span>
          <div className="flex gap-2">
            {availableQualities.map((quality) => (
              <button
                key={quality}
                onClick={() => handleQualityChange(quality)}
                className={`px-3 py-1 rounded text-sm font-medium transition-all ${
                  currentQuality === quality
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {quality}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Video Info */}
      <div className="bg-gray-800/30 border border-gray-700 rounded-lg p-4">
        <p className="text-sm text-gray-400">
          Video ID: <span className="font-mono text-gray-300">{videoId}</span>
        </p>
        <p className="text-xs text-gray-500 mt-1">
          Using {Hls.isSupported() ? 'HLS.js' : 'Native HLS'} for adaptive streaming
        </p>
      </div>
    </div>
  );
}
