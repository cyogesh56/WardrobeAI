
import React, { useState, useEffect, useRef } from 'react';
import { MobileLayout, Button, Input, Select } from '../components/Layout';
import { StorageService, compressImage } from '../services/storage';
import { AppSettings, UserProfile } from '../types';
import { LogOut, Trash, Moon, Sun, Save, Camera, Key } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../contexts/UserContext';

export const Settings: React.FC = () => {
    const navigate = useNavigate();
    const { logout } = useUser();
    const [settings, setSettings] = useState<AppSettings>({ isDarkMode: true });
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setSettings(StorageService.getSettings());
        setProfile(StorageService.getProfile());
    }, []);

    const handleSave = () => {
        StorageService.saveSettings(settings);
        if (profile) StorageService.saveProfile(profile);
        alert("Settings Saved");
    };

    const toggleTheme = () => {
        const newSettings = { ...settings, isDarkMode: !settings.isDarkMode };
        setSettings(newSettings);
        StorageService.saveSettings(newSettings);
    };

    const clearCache = () => {
        if(window.confirm("Delete generated outfits and temporary files?")) {
            StorageService.clearCache();
            alert("Cache cleared.");
        }
    };

    const handleSignOut = () => {
        logout();
        navigate('/');
    };

    const openKeyManager = async () => {
        if (window.aistudio) {
            try {
                await window.aistudio.openSelectKey();
            } catch (e) {
                console.error(e);
            }
        } else {
            alert("API Key selection is not available in this environment.");
        }
    };

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && profile) {
          const reader = new FileReader();
          reader.onloadend = async () => {
            const base64 = reader.result as string;
            const compressed = await compressImage(base64, 600);
            setProfile({ ...profile, fullBodyPhoto: compressed });
          };
          reader.readAsDataURL(file);
        }
    };

    return (
        <MobileLayout title="Settings">
            <div className="p-6 space-y-8 pb-24">
                {/* Theme */}
                <div className="flex items-center justify-between p-4 bg-light-surface dark:bg-dark-surface rounded-xl border border-light-border dark:border-dark-border">
                    <span className="font-medium text-light-text dark:text-dark-text">Appearance</span>
                    <button onClick={toggleTheme} className="p-2 rounded-full bg-light-panel dark:bg-dark-bg text-dark-gold">
                        {settings.isDarkMode ? <Moon size={20} /> : <Sun size={20} />}
                    </button>
                </div>

                {/* Profile Edit */}
                {profile && (
                    <div className="space-y-4">
                         <h3 className="font-bold text-light-text dark:text-dark-text">Profile</h3>
                         <div className="text-xs text-dark-gold mb-2">Logged in as: {profile.email}</div>
                         <Input 
                            label="Name" 
                            value={profile.name}
                            onChange={e => setProfile({...profile, name: e.target.value})}
                         />
                         
                         <Select 
                           label="Height Range" 
                           value={profile.height} 
                           onChange={e => setProfile({...profile, height: e.target.value})}
                         >
                            <option>Under 5'0"</option>
                            <option>5'0" - 5'3"</option>
                            <option>5'4" - 5'7"</option>
                            <option>5'8" - 5'11"</option>
                            <option>6'0" - 6'3"</option>
                            <option>Over 6'3"</option>
                         </Select>

                         {/* Full Body Photo Edit */}
                         <div className="pt-2">
                            <label className="block text-sm font-medium text-light-subtext dark:text-dark-subtext mb-2">Virtual Try-On Photo</label>
                            <div className="flex items-center gap-4">
                                <div 
                                    onClick={() => fileInputRef.current?.click()}
                                    className={`w-20 h-28 flex-shrink-0 rounded-lg border-2 border-dashed flex flex-col items-center justify-center relative overflow-hidden cursor-pointer
                                    ${profile.fullBodyPhoto 
                                        ? 'border-dark-gold' 
                                        : 'border-light-border dark:border-dark-border hover:bg-light-panel dark:hover:bg-dark-surface'
                                    }`}
                                >
                                    {profile.fullBodyPhoto ? (
                                        <img src={profile.fullBodyPhoto} className="w-full h-full object-cover" alt="Full body" />
                                    ) : (
                                        <Camera className="text-light-muted dark:text-dark-muted" size={24} />
                                    )}
                                    <input 
                                        type="file" 
                                        ref={fileInputRef} 
                                        className="hidden" 
                                        accept="image/*" 
                                        onChange={handlePhotoUpload}
                                    />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <button 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="text-sm font-medium text-dark-gold hover:underline text-left"
                                    >
                                        Change Photo
                                    </button>
                                </div>
                            </div>
                         </div>
                    </div>
                )}

                <Button onClick={handleSave} className="mt-4"><Save className="mr-2 w-4 h-4"/> Save Changes</Button>

                {/* Account Actions */}
                <div className="pt-8 border-t border-light-divider dark:border-dark-divider space-y-4">
                    <h3 className="font-bold text-light-text dark:text-dark-text">Account & Data</h3>
                    
                    <button 
                        onClick={openKeyManager}
                        className="w-full p-4 flex items-center text-light-text dark:text-dark-text bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl hover:bg-light-panel dark:hover:bg-dark-border"
                    >
                        <Key className="mr-3 text-light-subtext dark:text-dark-subtext" size={20} />
                        Change API Key
                    </button>

                    <button 
                        onClick={clearCache}
                        className="w-full p-4 flex items-center text-light-text dark:text-dark-text bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl hover:bg-light-panel dark:hover:bg-dark-border"
                    >
                        <Trash className="mr-3 text-light-subtext dark:text-dark-subtext" size={20} />
                        Clear Cache (Outfits only)
                    </button>

                    <button 
                        onClick={handleSignOut}
                        className="w-full p-4 flex items-center text-dark-error bg-dark-error/10 border border-dark-error/20 rounded-xl"
                    >
                        <LogOut className="mr-3" size={20} />
                        Sign Out
                    </button>
                </div>
            </div>
        </MobileLayout>
    );
};
