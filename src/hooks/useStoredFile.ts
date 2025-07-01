import { useState, useEffect } from 'react';
import { getFile } from '@/lib/fileStorage';

export function useStoredFile(src: string | undefined | null) {
  const [fileSrc, setFileSrc] = useState<string | undefined | null>(src);

  useEffect(() => {
    let isCancelled = false;
    
    if (src && src.startsWith('db:')) {
      // Set to null while loading to prevent rendering with 'db:' src
      setFileSrc(null); 
      getFile(src).then(dataUrl => {
        if (!isCancelled && dataUrl) {
          setFileSrc(dataUrl);
        }
      }).catch(console.error);
    } else {
      setFileSrc(src);
    }

    return () => {
      isCancelled = true;
    };
  }, [src]);

  return fileSrc;
}
