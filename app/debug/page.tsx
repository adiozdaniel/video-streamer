'use client';

import { useEffect, useState } from 'react';
import { cdnApi } from '@/lib/api';

export default function DebugPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const test = async () => {
      try {
        console.log('Fetching from API...');
        const videos = await cdnApi.listVideos();
        console.log('Got videos:', videos);
        setData({ videos, count: videos.length });
        setError(null);
      } catch (err: any) {
        console.error('Error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    test();
  }, []);

  return (
    <div className="p-8 bg-black text-white min-h-screen">
      <h1 className="text-2xl mb-4">Debug API Test</h1>

      {loading && <p>Loading...</p>}

      {error && (
        <div className="bg-red-900 p-4 rounded mb-4">
          <h2>Error:</h2>
          <pre>{error}</pre>
        </div>
      )}

      {data && (
        <div className="bg-green-900 p-4 rounded">
          <h2 className="mb-2">Success!</h2>
          <pre>{JSON.stringify(data, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
