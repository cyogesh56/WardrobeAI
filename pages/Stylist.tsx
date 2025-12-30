
import React, { useState } from 'react';
import { MobileLayout, Button, Select } from '../components/Layout';
import { StorageService } from '../services/storage';
import { GeminiService } from '../services/geminiService';
import { ClothingItem, WeatherType, OutfitStyle, ClothingCategory } from '../types';
import { Sparkles, CloudSun, Shirt, Check, Download, Plus, X, User, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const AIStylist: React.FC = () => {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'recommendation' | 'try-on'>('recommendation');
  
  // Recommendation State
  const [weather, setWeather] = useState<WeatherType>('Sunny');
  const [style, setStyle] = useState<OutfitStyle>('Casual');
  const [loading, setLoading] = useState(false);
  const [outfit, setOutfit] = useState<{ items: ClothingItem[], explanation: string } | null>(null);

  // Try-On State
  const [tryOnItems, setTryOnItems] = useState<ClothingItem[]>([]);
  const [tryOnResult, setTryOnResult] = useState<string | null>(null);
  const [isTryOnLoading, setIsTryOnLoading] = useState(false);
  const [showItemSelector, setShowItemSelector] = useState(false);

  const generateOutfit = async () => {
    setLoading(true);
    setOutfit(null);
    try {
      const closet = StorageService.getCloset();
      const profile = StorageService.getProfile();
      if (!profile) return;
      
      const result = await GeminiService.generateOutfit(closet, profile, weather, style);
      const selectedItems = closet.filter(item => result.selectedItemIds.includes(item.id));
      setOutfit({ items: selectedItems, explanation: result.explanation });
    } catch (e) {
      alert("Could not generate outfit. Try different settings.");
    } finally {
      setLoading(false);
    }
  };

  const handleTryOn = async () => {
      const profile = StorageService.getProfile();
      if (!profile?.fullBodyPhoto) {
          alert("Please upload a full-body photo in Settings first.");
          navigate('/settings');
          return;
      }
      if (tryOnItems.length === 0) {
          alert("Select at least one item to try on.");
          return;
      }

      setIsTryOnLoading(true);
      setTryOnResult(null);

      try {
          const itemImages = tryOnItems.map(i => i.imageBase64);
          const resultImage = await GeminiService.virtualTryOn(profile.fullBodyPhoto, itemImages);
          setTryOnResult(resultImage);
      } catch (e) {
          console.error(e);
          alert("Virtual Try-On failed.");
      } finally {
          setIsTryOnLoading(false);
      }
  };

  const toggleTryOnItem = (item: ClothingItem) => {
      if (tryOnItems.find(i => i.id === item.id)) {
          setTryOnItems(tryOnItems.filter(i => i.id !== item.id));
      } else {
          setTryOnItems([...tryOnItems, item]);
      }
  };

  const downloadImage = () => {
      if (tryOnResult) {
          const link = document.createElement('a');
          link.href = tryOnResult;
          link.download = `wardrobe-tryon-${Date.now()}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
      }
  };

  return (
    <MobileLayout title="AI Stylist">
      {/* Multi Item Selector Modal */}
      {showItemSelector && (
          <div className="fixed inset-0 z-50 bg-black/90 flex flex-col pt-10 animate-fade-in">
              <div className="flex justify-between items-center px-4 pb-4">
                  <h2 className="text-white font-bold text-xl">Select Items ({tryOnItems.length})</h2>
                  <button onClick={() => setShowItemSelector(false)} className="text-white bg-dark-gold px-4 py-1 rounded-full text-sm font-bold text-dark-bg">Done</button>
              </div>
              <div className="flex-1 overflow-y-auto grid grid-cols-3 gap-2 p-2 pb-20">
                  {StorageService.getCloset().map(item => {
                      const isSelected = tryOnItems.some(i => i.id === item.id);
                      return (
                        <div key={item.id} onClick={() => toggleTryOnItem(item)} className={`aspect-[3/4] bg-white rounded-lg overflow-hidden relative cursor-pointer ${isSelected ? 'ring-4 ring-dark-gold' : ''}`}>
                            <img src={item.imageBase64} className="w-full h-full object-cover" alt={item.description} />
                            {isSelected && (
                                <div className="absolute top-1 right-1 bg-dark-gold rounded-full p-1">
                                    <Check size={12} className="text-dark-bg" />
                                </div>
                            )}
                        </div>
                      );
                  })}
              </div>
          </div>
      )}

      <div className="p-6 pb-24">
        <div className="flex bg-light-panel dark:bg-dark-surface p-1 rounded-xl mb-6 border border-light-border dark:border-dark-border">
            <button onClick={() => setMode('recommendation')} className={`flex-1 py-2 rounded-lg text-sm font-medium ${mode === 'recommendation' ? 'bg-dark-gold text-dark-bg' : 'text-light-subtext dark:text-dark-subtext'}`}>Outfit Ideas</button>
            <button onClick={() => setMode('try-on')} className={`flex-1 py-2 rounded-lg text-sm font-medium ${mode === 'try-on' ? 'bg-dark-gold text-dark-bg' : 'text-light-subtext dark:text-dark-subtext'}`}>Virtual Try-On</button>
        </div>

        {mode === 'recommendation' ? (
            <>
                <div className="bg-light-surface dark:bg-dark-surface p-4 rounded-xl border border-light-border dark:border-dark-border shadow-sm mb-6">
                    <div className="grid grid-cols-2 gap-4">
                        <Select label="Weather" value={weather} onChange={e => setWeather(e.target.value as WeatherType)}>
                            {['Sunny', 'Rainy', 'Cold', 'Hot', 'Windy', 'Snow'].map(w => <option key={w}>{w}</option>)}
                        </Select>
                        <Select label="Occasion" value={style} onChange={e => setStyle(e.target.value as OutfitStyle)}>
                            {['Casual', 'Formal', 'Business', 'Party', 'Sporty', 'Date Night'].map(s => <option key={s}>{s}</option>)}
                        </Select>
                    </div>
                    <Button onClick={generateOutfit} isLoading={loading} className="mt-2">
                        <Sparkles className="mr-2 w-5 h-5" /> Style Me
                    </Button>
                </div>
                {outfit && (
                <div className="animate-slide-up space-y-6">
                    <div className="bg-dark-gold/10 p-4 rounded-xl border border-dark-gold/30">
                        <p className="text-light-text dark:text-dark-text text-sm italic">"{outfit.explanation}"</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        {outfit.items.map(item => (
                            <img key={item.id} src={item.imageBase64} className="rounded-xl w-full" />
                        ))}
                    </div>
                </div>
                )}
            </>
        ) : (
            <div className="animate-fade-in space-y-6">
                <div className="flex gap-4 overflow-x-auto pb-2">
                    {/* User Photo */}
                    <div className="w-24 h-32 flex-shrink-0 rounded-xl bg-light-panel dark:bg-dark-surface overflow-hidden relative border border-light-border dark:border-dark-border">
                        {StorageService.getProfile()?.fullBodyPhoto ? (
                            <img src={StorageService.getProfile()?.fullBodyPhoto} className="w-full h-full object-cover" />
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center" onClick={() => navigate('/settings')}>
                                <User className="text-light-muted" />
                                <span className="text-[10px] mt-1">Add Me</span>
                            </div>
                        )}
                        <span className="absolute bottom-0 w-full bg-black/60 text-white text-[9px] text-center">You</span>
                    </div>

                    {/* Selected Items */}
                    {tryOnItems.map(item => (
                        <div key={item.id} className="w-24 h-32 flex-shrink-0 rounded-xl overflow-hidden relative border border-dark-gold">
                            <img src={item.imageBase64} className="w-full h-full object-cover" />
                            <button onClick={() => toggleTryOnItem(item)} className="absolute top-1 right-1 bg-black/50 rounded-full p-1"><X size={10} className="text-white"/></button>
                        </div>
                    ))}

                    {/* Add Button */}
                    <button onClick={() => setShowItemSelector(true)} className="w-24 h-32 flex-shrink-0 rounded-xl border-2 border-dashed border-light-border dark:border-dark-border flex flex-col items-center justify-center text-light-muted dark:text-dark-muted hover:bg-light-panel dark:hover:bg-dark-surface">
                        <Plus />
                        <span className="text-xs mt-1">Add Item</span>
                    </button>
                </div>

                <Button 
                    onClick={handleTryOn} 
                    isLoading={isTryOnLoading} 
                    disabled={tryOnItems.length === 0 || !StorageService.getProfile()?.fullBodyPhoto}
                >
                    <Sparkles className="mr-2 w-5 h-5" /> Generate Try-On
                </Button>

                {tryOnResult && (
                    <div className="mt-8 animate-slide-up">
                        <div className="aspect-[3/4] rounded-xl overflow-hidden shadow-2xl border border-dark-gold mb-4">
                            <img src={tryOnResult} className="w-full h-full object-cover" alt="Result" />
                        </div>
                        <Button variant="secondary" onClick={downloadImage}>
                            <Download className="mr-2 w-5 h-5" /> Save to Photos
                        </Button>
                    </div>
                )}
            </div>
        )}
      </div>
    </MobileLayout>
  );
};

export const AskAI: React.FC = () => {
    // State for inputs
    const [weather, setWeather] = useState<WeatherType>('Sunny');
    const [style, setStyle] = useState<OutfitStyle>('Casual');
    
    // State for selected items map: Category -> Item | null
    const [selections, setSelections] = useState<Partial<Record<ClothingCategory, ClothingItem | null>>>({});
    
    // State for modal
    const [activeCategory, setActiveCategory] = useState<ClothingCategory | null>(null);
    const [showPermissionModal, setShowPermissionModal] = useState(false);

    // Results
    const [compatibility, setCompatibility] = useState<{ compatible: boolean, advice: string } | null>(null);
    const [loading, setLoading] = useState(false);
    
    const closet = StorageService.getCloset();

    // Available categories for slots
    const categories = Object.values(ClothingCategory);

    const handlePick = (item: ClothingItem) => {
        if (activeCategory) {
            setSelections(prev => ({
                ...prev,
                [activeCategory]: item
            }));
            setActiveCategory(null);
            setCompatibility(null);
        }
    };

    const handleRemove = (category: ClothingCategory) => {
        setSelections(prev => {
            const next = { ...prev };
            delete next[category];
            return next;
        });
        setCompatibility(null);
    };

    const performCheck = async () => {
        setLoading(true);
        try {
            const items = Object.values(selections).filter(i => i !== null && i !== undefined) as ClothingItem[];
            const res = await GeminiService.checkCompatibility(items, weather, style);
            setCompatibility(res);
        } catch(e) {
            console.error(e);
            alert("AI check failed. Please check your connection.");
        } finally {
            setLoading(false);
        }
    };

    const selectedCount = Object.values(selections).filter(i => i).length;

    return (
        <MobileLayout title="Ask AI">
             {/* Item Picker Modal Overlay */}
             {activeCategory && (
                <div className="fixed inset-0 z-50 bg-black/90 flex flex-col pt-10 animate-fade-in">
                    <div className="flex justify-between items-center px-4 pb-4">
                        <h2 className="text-white font-bold text-xl">Select {activeCategory}</h2>
                        <button onClick={() => setActiveCategory(null)} className="text-white p-2">Close</button>
                    </div>
                    <div className="flex-1 overflow-y-auto grid grid-cols-3 gap-2 p-2 pb-20">
                        {closet.filter(i => i.category === activeCategory).length === 0 && (
                            <div className="col-span-3 text-center text-gray-400 mt-10">
                                No {activeCategory} found in closet.
                            </div>
                        )}
                        {closet.filter(i => i.category === activeCategory).map(item => (
                            <div key={item.id} onClick={() => handlePick(item)} className="aspect-[3/4] bg-white rounded-lg overflow-hidden relative cursor-pointer">
                                <img src={item.imageBase64} className="w-full h-full object-cover" alt={item.description} />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="p-6 pb-32">
                {/* Context Controls */}
                <div className="bg-light-surface dark:bg-dark-surface p-4 rounded-xl border border-light-border dark:border-dark-border shadow-sm mb-6">
                    <h3 className="text-sm font-bold text-light-text dark:text-dark-text mb-3">Context</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <Select label="Weather" value={weather} onChange={e => setWeather(e.target.value as WeatherType)}>
                            {['Sunny', 'Rainy', 'Cold', 'Hot', 'Windy', 'Snow'].map(w => <option key={w}>{w}</option>)}
                        </Select>
                        <Select label="Occasion" value={style} onChange={e => setStyle(e.target.value as OutfitStyle)}>
                            {['Casual', 'Formal', 'Business', 'Party', 'Sporty', 'Date Night'].map(s => <option key={s}>{s}</option>)}
                        </Select>
                    </div>
                </div>

                <div className="mb-8">
                    <h3 className="text-sm font-bold text-light-text dark:text-dark-text mb-3">Build Your Outfit</h3>
                    <p className="text-xs text-light-subtext dark:text-dark-subtext mb-4">Select at least 2 items to check compatibility.</p>
                    
                    {/* Category Grid */}
                    <div className="grid grid-cols-3 gap-3">
                        {categories.map((cat) => {
                            const selectedItem = selections[cat];
                            return (
                                <button 
                                    key={cat}
                                    onClick={() => !selectedItem && setActiveCategory(cat)}
                                    className={`
                                        aspect-[3/4] rounded-xl border-2 border-dashed flex flex-col items-center justify-center relative overflow-hidden transition-all
                                        ${selectedItem 
                                            ? 'border-dark-gold bg-light-surface dark:bg-dark-surface' 
                                            : 'border-light-border dark:border-dark-border hover:border-dark-gold/50 hover:bg-light-panel dark:hover:bg-dark-border'
                                        }
                                    `}
                                >
                                    {selectedItem ? (
                                        <>
                                            <img src={selectedItem.imageBase64} className="w-full h-full object-cover" alt={cat} />
                                            <div 
                                                onClick={(e) => { e.stopPropagation(); handleRemove(cat); }}
                                                className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 z-10"
                                            >
                                                <X size={12} />
                                            </div>
                                            <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[10px] py-1 text-center truncate px-1">
                                                {selectedItem.description}
                                            </div>
                                        </>
                                    ) : (
                                        <div className="flex flex-col items-center text-light-muted dark:text-dark-muted p-2">
                                            <Plus className="mb-1 w-6 h-6 opacity-50" />
                                            <span className="text-[10px] font-medium text-center leading-tight">{cat}</span>
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="min-h-[8rem]">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center p-8 bg-light-surface dark:bg-dark-surface rounded-xl border border-light-border dark:border-dark-border">
                            <Loader2 className="animate-spin text-dark-gold w-8 h-8 mb-2"/>
                            <span className="text-sm text-light-subtext dark:text-dark-subtext">AI is analyzing your style...</span>
                        </div>
                    ) : compatibility ? (
                        <div className={`p-4 rounded-xl border ${compatibility.compatible ? 'bg-dark-success/10 border-dark-success' : 'bg-dark-error/10 border-dark-error'} animate-fade-in`}>
                            <div className="flex items-center mb-2">
                                {compatibility.compatible ? <CheckCircle className="text-dark-success mr-2"/> : <XCircle className="text-dark-error mr-2"/>}
                                <span className={`font-bold ${compatibility.compatible ? 'text-dark-success' : 'text-dark-error'}`}>
                                    {compatibility.compatible ? 'Great Match!' : 'Might Clash'}
                                </span>
                            </div>
                            <p className="text-sm text-light-text dark:text-dark-text">{compatibility.advice}</p>
                            <Button variant="secondary" onClick={() => setCompatibility(null)} className="mt-4 text-xs h-8 py-0">Clear Result</Button>
                        </div>
                    ) : (
                        <Button 
                            onClick={performCheck} 
                            disabled={selectedCount < 2}
                            className="shadow-xl"
                        >
                            <Sparkles className="mr-2 w-4 h-4" /> Check Compatibility
                        </Button>
                    )}
                </div>
            </div>
        </MobileLayout>
    );
};
