
import React, { useState, useEffect, useRef } from 'react';
import { MobileLayout, Button, Input, Select } from '../components/Layout';
import { StorageService, compressImage } from '../services/storage';
import { Shirt, User, ArrowRight, AlertTriangle, Sparkles, Camera, Trash2, Cloud, Zap, CheckCircle2, Loader2 } from 'lucide-react';
import { AppSettings, UserProfile } from '../types';
import { useUser } from '../contexts/UserContext';

export const OnboardingFlow: React.FC = () => {
  const [step, setStep] = useState(0);
  const { login, completeOnboarding } = useUser();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  
  // Profile State
  const [profile, setProfile] = useState<Partial<UserProfile>>({
    email: '',
    name: '',
    gender: 'Female',
    height: "5'4\" - 5'7\"",
    bodyType: [],
    skinTone: '#EAC0A6',
    fullBodyPhoto: ''
  });

  // Check if already connected on mount
  useEffect(() => {
    const checkConnection = async () => {
        if (window.aistudio && await window.aistudio.hasSelectedApiKey()) {
            setStep(1); // Skip connection step if key exists
        }
    };
    checkConnection();
  }, []);

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const handleConnectGoogle = async () => {
      setIsConnecting(true);
      try {
          // seamless connection via Google AI Studio environment
          if (window.aistudio) {
              await window.aistudio.openSelectKey();
              // After selection, we assume success and proceed
              // We rely on the environment to inject process.env.API_KEY
              nextStep();
          } else {
              alert("Google Account connection is only available in the AI Studio environment. Please ensure you are running this app correctly.");
          }
      } catch (e) {
          console.error("Connection failed", e);
          // If user cancelled, we stay on step 0
      } finally {
          setIsConnecting(false);
      }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        const compressed = await compressImage(base64, 600);
        setProfile({ ...profile, fullBodyPhoto: compressed });
      };
      reader.readAsDataURL(file);
    }
  };

  // 0. Connect Screen (Seamless)
  if (step === 0) {
      return (
        <MobileLayout showNav={false}>
            <div className="flex flex-col h-full p-8 justify-center animate-fade-in text-center">
                <div className="flex flex-col items-center mb-12">
                    <div className="w-24 h-24 bg-dark-gold rounded-3xl flex items-center justify-center shadow-xl mb-6 ring-4 ring-dark-gold/20">
                        <Sparkles className="text-dark-bg w-12 h-12" />
                    </div>
                    <h1 className="text-3xl font-bold text-light-text dark:text-dark-text mb-2">WardrobeAI</h1>
                    <p className="text-light-subtext dark:text-dark-subtext max-w-xs mx-auto">
                        Your personal AI stylist. Organize your closet and get outfit ideas instantly.
                    </p>
                </div>
                
                <div className="space-y-6">
                    <Button onClick={handleConnectGoogle} isLoading={isConnecting} className="h-14 text-lg">
                        <Cloud className="mr-3 w-6 h-6"/> Connect Google Account
                    </Button>
                    <p className="text-xs text-light-muted dark:text-dark-muted px-4">
                        By connecting, you enable the Gemini API to analyze your wardrobe securely.
                    </p>
                </div>
            </div>
        </MobileLayout>
      );
  }

  // 1. Welcome Screen
  if (step === 1) {
    return (
      <MobileLayout showNav={false}>
        <div className="flex flex-col h-full p-8 justify-between animate-fade-in text-center">
            <div className="mt-8">
                 <h2 className="text-2xl font-bold text-light-text dark:text-dark-text mb-6">Features</h2>
                <div className="space-y-6 text-left bg-light-panel dark:bg-dark-surface p-6 rounded-2xl border border-light-border dark:border-dark-border">
                    <FeatureRow icon={<Cloud />} title="Smart Sync" desc="Your closet, available everywhere." />
                    <FeatureRow icon={<Sparkles />} title="Realistic AI" desc="Honest style advice for any weather." />
                    <FeatureRow icon={<Shirt />} title="Virtual Try-On" desc="Mix & Match multiple items instantly." />
                </div>
            </div>
          <Button onClick={nextStep} className="mt-8">Get Started <ArrowRight size={20} className="ml-2" /></Button>
        </div>
      </MobileLayout>
    );
  }

  // 2. Limits & Info
  if (step === 2) {
    return (
      <MobileLayout showNav={false} title="Privacy & Usage" backAction={prevStep}>
        <div className="p-6 h-full flex flex-col justify-between animate-slide-up">
          <div className="space-y-6">
            <div className="p-4 bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl">
              <h3 className="font-bold mb-2 flex items-center"><CheckCircle2 className="mr-2 text-dark-success" size={18}/> Connected</h3>
              <p className="text-sm text-light-subtext dark:text-dark-subtext">
                Your Google Account is connected. AI processing happens on secure servers. Your specific body measurements are used solely for styling logic.
              </p>
            </div>

            <div className="p-4 bg-light-surface dark:bg-dark-surface border border-light-border dark:border-dark-border rounded-xl">
              <h3 className="font-bold mb-3 flex items-center"><Zap className="mr-2 text-dark-gold" size={18}/> Free Tier Limits</h3>
              <p className="text-sm text-light-subtext dark:text-dark-subtext mb-4">
                This app uses the Gemini API Free Tier:
              </p>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-light-divider dark:border-dark-divider">
                    <span className="text-sm">Clothing Analysis</span>
                    <span className="font-mono text-sm font-bold text-dark-gold">~50 / day</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-light-divider dark:border-dark-divider">
                    <span className="text-sm">Virtual Try-On</span>
                    <span className="font-mono text-sm font-bold text-dark-gold">~15 / day</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-sm">Outfit Gen</span>
                    <span className="font-mono text-sm font-bold text-dark-gold">~50 / day</span>
                </div>
              </div>
            </div>
          </div>
          <Button onClick={nextStep}>I Understand</Button>
        </div>
      </MobileLayout>
    );
  }

  // 3. User Profile Setup
  if (step === 3) {
    const handleComplete = () => {
      // Validate
      if (!profile.name) { alert("Please enter your name."); return; }
      const finalEmail = profile.email && profile.email.includes('@') ? profile.email : `guest_${Date.now()}@wardrobe.ai`;

      try {
        const settings: AppSettings = { isDarkMode: true };
        
        // 1. Initialize Login Session
        login(finalEmail);

        // 2. Save Profile Data
        const userProfile: UserProfile = { 
            ...profile, 
            email: finalEmail,
            hasCompletedOnboarding: true 
        } as UserProfile;
        
        StorageService.saveSettings(settings);
        const success = StorageService.saveProfile(userProfile);
        
        if (success) {
            completeOnboarding();
        }
      } catch (error) {
          console.error("Setup failed", error);
          alert("Something went wrong during setup.");
      }
    };

    return (
      <MobileLayout showNav={false} title="Your Profile" backAction={prevStep}>
        <div className="p-6 animate-slide-up pb-20">
          <div className="text-center mb-6">
            <div className="w-20 h-20 bg-light-panel dark:bg-dark-surface rounded-full mx-auto flex items-center justify-center mb-3">
              <User size={32} className="text-dark-gold" />
            </div>
            <p className="text-sm text-light-muted dark:text-dark-muted">
              Help the AI understand your style and fit.
            </p>
          </div>

          <div className="space-y-6">
            <div className="space-y-4">
              <Input 
                label="Name" 
                placeholder="Your Name" 
                value={profile.name} 
                onChange={e => setProfile({...profile, name: e.target.value})} 
              />

              <Input 
                label="Email (Optional)" 
                placeholder="For cloud sync ID" 
                value={profile.email} 
                onChange={e => setProfile({...profile, email: e.target.value})} 
              />
              
              <div className="grid grid-cols-2 gap-4">
                 <Select 
                   label="Gender" 
                   value={profile.gender}
                   onChange={e => setProfile({...profile, gender: e.target.value})}
                 >
                   <option>Female</option>
                   <option>Male</option>
                   <option>Non-binary</option>
                 </Select>
                 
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
              </div>

              <div>
                <label className="block text-sm font-medium text-light-subtext dark:text-dark-subtext mb-2">Body Type</label>
                <div className="flex flex-wrap gap-2">
                  {['Petite', 'Curvy', 'Athletic', 'Tall', 'Average', 'Plus Size'].map(type => (
                    <button
                      key={type}
                      onClick={() => {
                          const types = profile.bodyType || [];
                          const newTypes = types.includes(type) ? types.filter(t => t !== type) : [...types, type];
                          setProfile({...profile, bodyType: newTypes});
                      }}
                      className={`px-4 py-2 rounded-full text-sm border ${
                        profile.bodyType?.includes(type) 
                        ? 'bg-dark-gold text-dark-bg border-dark-gold' 
                        : 'border-light-border dark:border-dark-border text-light-subtext dark:text-dark-subtext'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                 <label className="block text-sm font-medium text-light-subtext dark:text-dark-subtext mb-2">Skin Tone</label>
                 <div className="flex gap-3 overflow-x-auto pb-2">
                   {['#F9E4D4', '#EAC0A6', '#D6A689', '#AE795B', '#8D5638', '#583625'].map(color => (
                     <button
                      key={color}
                      onClick={() => setProfile({...profile, skinTone: color})}
                      className={`w-10 h-10 rounded-full flex-shrink-0 border-2 ${profile.skinTone === color ? 'border-dark-gold scale-110' : 'border-transparent'}`}
                      style={{ backgroundColor: color }}
                     />
                   ))}
                 </div>
              </div>
            </div>

            {/* Full Body Photo Section */}
            <div className="pt-4 border-t border-light-divider dark:border-dark-divider">
                <label className="block text-sm font-medium text-light-subtext dark:text-dark-subtext mb-3">Full Body Photo (for Virtual Try-On)</label>
                <div 
                    onClick={() => !profile.fullBodyPhoto && fileInputRef.current?.click()}
                    className={`w-full h-48 rounded-xl border-2 border-dashed flex flex-col items-center justify-center relative overflow-hidden transition-all cursor-pointer
                    ${profile.fullBodyPhoto 
                        ? 'border-dark-gold' 
                        : 'border-light-border dark:border-dark-border hover:bg-light-panel dark:hover:bg-dark-surface'
                    }`}
                >
                    {profile.fullBodyPhoto ? (
                        <>
                            <img src={profile.fullBodyPhoto} className="w-full h-full object-cover" alt="Full body" />
                            <button 
                                onClick={(e) => { e.stopPropagation(); setProfile({ ...profile, fullBodyPhoto: '' }); }}
                                className="absolute top-2 right-2 bg-black/60 p-2 rounded-full text-white hover:bg-dark-error transition-colors"
                            >
                                <Trash2 size={18} />
                            </button>
                        </>
                    ) : (
                        <div className="text-center p-4">
                            <Camera className="mx-auto w-10 h-10 text-light-muted dark:text-dark-muted mb-2" />
                            <p className="text-sm text-light-muted dark:text-dark-muted">Tap to upload a full-length photo</p>
                        </div>
                    )}
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*" 
                        onChange={handlePhotoUpload}
                    />
                </div>
            </div>
          </div>

          <Button onClick={handleComplete} className="mt-8">Complete Setup</Button>
        </div>
      </MobileLayout>
    );
  }

  return null;
};

const FeatureRow = ({ icon, title, desc }: { icon: any, title: string, desc: string }) => (
  <div className="flex items-start space-x-4">
    <div className="bg-dark-gold/10 p-2 rounded-lg text-dark-gold">{icon}</div>
    <div>
      <h3 className="font-semibold text-light-text dark:text-dark-text">{title}</h3>
      <p className="text-sm text-light-subtext dark:text-dark-subtext">{desc}</p>
    </div>
  </div>
);
