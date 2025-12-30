
import { AppSettings, ClothingItem, UserProfile, GeneratedOutfit } from '../types';

// Helper to get keys based on current user
const getUserKey = (baseKey: string) => {
    const email = localStorage.getItem('wardrobe_current_user_email');
    return email ? `${email}_${baseKey}` : baseKey;
};

const KEYS = {
  SETTINGS: 'wardrobe_settings', // Global settings
  PROFILE: 'wardrobe_profile',
  CLOSET: 'wardrobe_closet',
  OUTFITS: 'wardrobe_outfits',
  USER_SESSION: 'wardrobe_current_user_email'
};

// Image compression helper 
export const compressImage = (base64: string, maxWidth = 800): Promise<string> => {
  return new Promise((resolve) => {
    const timeoutId = setTimeout(() => {
        console.warn("Image compression timed out, using original");
        resolve(base64);
    }, 2000);

    const img = new Image();
    img.src = base64;
    img.onload = () => {
      clearTimeout(timeoutId);
      try {
          const canvas = document.createElement('canvas');
          const ratio = maxWidth / img.width;
          const width = maxWidth;
          const height = img.height * ratio;
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', 0.7)); 
          } else {
            resolve(base64);
          }
      } catch (e) {
          console.error("Compression error:", e);
          resolve(base64);
      }
    };
    img.onerror = () => {
        clearTimeout(timeoutId);
        resolve(base64);
    };
  });
};

export const StorageService = {
  // Session Management
  setCurrentUser: (email: string) => {
      localStorage.setItem(KEYS.USER_SESSION, email);
  },

  getCurrentUser: (): string | null => {
      return localStorage.getItem(KEYS.USER_SESSION);
  },

  logout: () => {
      localStorage.removeItem(KEYS.USER_SESSION);
  },

  // Settings (Global)
  getSettings: (): AppSettings => {
    try {
        const data = localStorage.getItem(KEYS.SETTINGS);
        return data ? JSON.parse(data) : { isDarkMode: true };
    } catch {
        return { isDarkMode: true };
    }
  },

  saveSettings: (settings: AppSettings) => {
    try {
        localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
        if (settings.isDarkMode) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
    } catch (e) {
        console.error("Failed to save settings", e);
    }
  },

  // User Specific Data
  getProfile: (): UserProfile | null => {
    try {
        const data = localStorage.getItem(getUserKey(KEYS.PROFILE));
        return data ? JSON.parse(data) : null;
    } catch {
        return null;
    }
  },

  saveProfile: (profile: UserProfile): boolean => {
    try {
        localStorage.setItem(getUserKey(KEYS.PROFILE), JSON.stringify(profile));
        return true;
    } catch (e) {
        console.error("Failed to save profile", e);
        alert("Failed to save profile. Storage might be full.");
        return false;
    }
  },

  getCloset: (): ClothingItem[] => {
    try {
        const data = localStorage.getItem(getUserKey(KEYS.CLOSET));
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
  },

  getItem: (id: string): ClothingItem | undefined => {
    const items = StorageService.getCloset();
    return items.find(i => i.id === id);
  },

  saveItem: async (item: ClothingItem) => {
    try {
        const items = StorageService.getCloset();
        
        // Ensure image is compressed before saving
        if (item.imageBase64 && item.imageBase64.length > 500000) {
            item.imageBase64 = await compressImage(item.imageBase64);
        }
        
        if (item.additionalImages && item.additionalImages.length > 0) {
            const compressedExtras = await Promise.all(item.additionalImages.map(async (img) => {
                return img && img.length > 500000 ? await compressImage(img) : img;
            }));
            item.additionalImages = compressedExtras;
        }

        items.unshift(item);
        localStorage.setItem(getUserKey(KEYS.CLOSET), JSON.stringify(items));
        return true;
    } catch (e) {
        console.error("Failed to save item", e);
        alert("Failed to save item. Storage might be full.");
        return false;
    }
  },

  updateItem: async (updatedItem: ClothingItem) => {
      try {
          const items = StorageService.getCloset();
          const index = items.findIndex(i => i.id === updatedItem.id);
          
          if (index !== -1) {
              if (updatedItem.imageBase64 && updatedItem.imageBase64.length > 500000) {
                  updatedItem.imageBase64 = await compressImage(updatedItem.imageBase64);
              }
              
              if (updatedItem.additionalImages && updatedItem.additionalImages.length > 0) {
                  const compressedExtras = await Promise.all(updatedItem.additionalImages.map(async (img) => {
                      return img && img.length > 500000 ? await compressImage(img) : img;
                  }));
                  updatedItem.additionalImages = compressedExtras;
              }

              items[index] = updatedItem;
              localStorage.setItem(getUserKey(KEYS.CLOSET), JSON.stringify(items));
              return true;
          }
          return false;
      } catch (e) {
          console.error("Failed to update item", e);
          return false;
      }
  },

  deleteItems: (ids: string[]) => {
    if (!ids || ids.length === 0) return true;
    
    try {
        const key = getUserKey(KEYS.CLOSET);
        const data = localStorage.getItem(key);
        if (!data) return true; // Already empty

        let items: ClothingItem[] = JSON.parse(data);
        const initialCount = items.length;
        
        // Create a Set of normalized IDs to remove for efficient lookup
        // We trim and ensure string to catch potential type mismatches
        const idsToRemove = new Set(ids.map(id => String(id).trim()));

        items = items.filter(item => !idsToRemove.has(String(item.id).trim()));
        
        const finalCount = items.length;
        const deletedCount = initialCount - finalCount;
        
        console.log(`Storage: Requested delete of ${ids.length}, actually deleted ${deletedCount} items.`);

        localStorage.setItem(key, JSON.stringify(items));
        return true;
    } catch (e) {
        console.error("Failed to delete items in storage", e);
        return false;
    }
  },

  saveOutfit: (outfit: GeneratedOutfit) => {
      try {
          const outfits = StorageService.getOutfits();
          outfits.unshift(outfit);
          localStorage.setItem(getUserKey(KEYS.OUTFITS), JSON.stringify(outfits));
      } catch (e) { console.error(e); }
  },

  getOutfits: (): GeneratedOutfit[] => {
      try {
        const data = localStorage.getItem(getUserKey(KEYS.OUTFITS));
        return data ? JSON.parse(data) : [];
      } catch { return []; }
  },
  
  clearCache: () => {
      localStorage.removeItem(getUserKey(KEYS.OUTFITS));
  }
};
