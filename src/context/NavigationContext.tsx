
"use client"

import React, { createContext, useState, ReactNode, useEffect, useCallback, useRef } from 'react';
import type { MenuItem } from '@/lib/types';
import { slugify } from '@/lib/utils';
import { useAuth } from './AuthContext';

interface NavigationContextProps {
  menuItems: MenuItem[];
  addMenuItem: (name: string) => void;
  updateMenuItem: (id: string, updates: Partial<Pick<MenuItem, 'name'>>) => void;
  deleteMenuItem: (id: string) => void;
  addSubItem: (parentId: string, name: string) => void;
}

const generateId = () => `nav-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

export const NavigationContext = createContext<NavigationContextProps | undefined>(undefined);

export const NavigationProvider = ({ children }: { children: ReactNode }) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const { registerSaveHandler, unregisterSaveHandler } = useAuth();

  const menuItemsRef = useRef(menuItems);
  useEffect(() => {
    menuItemsRef.current = menuItems;
  }, [menuItems]);

  useEffect(() => {
    try {
      const savedItems = localStorage.getItem('page-weaver-nav');
      if (savedItems) {
        setMenuItems(JSON.parse(savedItems));
      }
    } catch (error) {
      console.error("Could not load navigation from localStorage", error);
    }
    setIsLoaded(true);
  }, []);

  const handleSaveNav = useCallback(async () => {
    if (isLoaded) {
      try {
        localStorage.setItem('page-weaver-nav', JSON.stringify(menuItemsRef.current));
      } catch (error) {
        console.error("Could not save navigation to localStorage", error);
        throw error;
      }
    }
  }, [isLoaded]);

  useEffect(() => {
    if (registerSaveHandler) {
      registerSaveHandler(handleSaveNav);
    }
    return () => {
      if (unregisterSaveHandler) {
        unregisterSaveHandler(handleSaveNav);
      }
    };
  }, [registerSaveHandler, unregisterSaveHandler, handleSaveNav]);


  const addMenuItem = (name: string) => {
    const newItem: MenuItem = {
      id: generateId(),
      name,
      path: `/${slugify(name)}`,
      subItems: [],
    };
    setMenuItems(prev => [...prev, newItem]);
  };

  const addSubItem = (parentId: string, name: string) => {
    setMenuItems(prev =>
      prev.map(item => {
        if (item.id === parentId) {
          const newSubItem: MenuItem = {
            id: generateId(),
            name,
            path: `${item.path}/${slugify(name)}`,
            subItems: [],
          };
          return { ...item, subItems: [...(item.subItems || []), newSubItem] };
        }
        return item;
      })
    );
  };

  const updateMenuItem = (id: string, updates: Partial<Pick<MenuItem, 'name'>>) => {
    const updateRecursively = (items: MenuItem[]): MenuItem[] => {
      return items.map(item => {
        if (item.id === id) {
          const newName = updates.name || item.name;
          const newPath = item.path.substring(0, item.path.lastIndexOf('/') + 1) + slugify(newName);
          const updatedItem = { ...item, name: newName, path: newPath };
          // Update children paths
          updatedItem.subItems = (updatedItem.subItems || []).map(sub => ({
            ...sub,
            path: `${updatedItem.path}/${slugify(sub.name)}`,
          }));
          return updatedItem;
        }
        if (item.subItems && item.subItems.length > 0) {
          return { ...item, subItems: updateRecursively(item.subItems) };
        }
        return item;
      });
    };
    setMenuItems(prev => updateRecursively(prev));
  };

  const deleteMenuItem = (id: string) => {
     const deleteRecursively = (items: MenuItem[]): MenuItem[] => {
      return items.filter(item => item.id !== id).map(item => {
        if (item.subItems && item.subItems.length > 0) {
          return { ...item, subItems: deleteRecursively(item.subItems) };
        }
        return item;
      });
    };
    setMenuItems(prev => deleteRecursively(prev));
  };


  return (
    <NavigationContext.Provider value={{ menuItems, addMenuItem, updateMenuItem, deleteMenuItem, addSubItem }}>
      {children}
    </NavigationContext.Provider>
  );
};
