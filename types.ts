
export enum ClothingCategory {
  TOP = 'Top',
  BOTTOM = 'Bottom',
  SHOES = 'Shoes',
  OUTERWEAR = 'Outerwear',
  ACCESSORY = 'Accessory',
  DRESS = 'Dress',
  OTHER = 'Other'
}

export interface ClothingItem {
  id: string;
  imageBase64: string;
  additionalImages?: string[]; 
  category: ClothingCategory;
  description: string;
  tags: string[];
  createdAt: number;
}

export interface UserProfile {
  email: string; // Added for "Cloud" account
  name: string;
  gender: string;
  height: string; // Now stores a range string
  bodyType: string[];
  skinTone: string; 
  hasCompletedOnboarding: boolean;
  fullBodyPhoto?: string; 
}

export interface AppSettings {
  isDarkMode: boolean;
}

export type WeatherType = 'Sunny' | 'Rainy' | 'Cold' | 'Hot' | 'Windy' | 'Snow';
export type OutfitStyle = 'Casual' | 'Formal' | 'Business' | 'Party' | 'Sporty' | 'Date Night';

export interface GeneratedOutfit {
  id: string;
  items: ClothingItem[];
  explanation: string;
  style: OutfitStyle;
  weather: WeatherType;
  createdAt: number;
}
