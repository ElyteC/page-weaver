import { useState, useEffect } from 'react';
import { getFile } from '@/lib/fileStorage';

export function useStoredFile(src: string | undefined | null) {
  // Determine if the src is a database key. This logic runs on both server and client.
  const isDbKey = src && src.startsWith('db:');

  // Initialize state to null if it's a db key to ensure server and client render the same initial state.
  // Otherwise, use the src as is (for regular URLs).
  const [fileSrc, setFileSrc] = useState<string | undefined | null>(isDbKey ? null : src);

  useEffect(() => {
    let isCancelled = false;
    
    if (isDbKey) {
      // If it's a database key, fetch the actual data URL from IndexedDB.
      // This effect only runs on the client.
      getFile(src!).then(dataUrl => {
        if (!isCancelled && dataUrl) {
          setFileSrc(dataUrl);
        }
      }).catch(console.error);
    } else {
      // If it's a regular URL, just update the state.
      setFileSrc(src);
    }

    return () => {
      isCancelled = true;
    };
  }, [src, isDbKey]);

  return fileSrc;
}
