"use client"

import { useState, useEffect } from 'react';
import { getFile } from '@/lib/indexedDB';

export const useFileStorage = (srcKey: string | null | undefined) => {
  const [displayUrl, setDisplayUrl] = useState<string | null>(null);

  useEffect(() => {
    let objectUrl: string | null = null;
    let isMounted = true;

    const loadUrl = async () => {
      // Always reset URL at the beginning of an effect run to avoid showing stale content
      setDisplayUrl(null); 
      
      if (srcKey) {
        if (srcKey.startsWith('db:')) {
          try {
            const file = await getFile(srcKey);
            if (isMounted && file) {
              objectUrl = URL.createObjectURL(file);
              setDisplayUrl(objectUrl);
            }
          } catch (error) {
            console.error(`Failed to load file for key ${srcKey} from IndexedDB`, error);
          }
        } else {
          // It's a regular web URL, not a blob from DB
          setDisplayUrl(srcKey);
        }
      }
    };

    loadUrl();

    return () => {
      isMounted = false;
      if (objectUrl) {
        // Revoke the object URL to avoid memory leaks
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [srcKey]);

  return displayUrl;
};
