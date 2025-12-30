
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MobileLayout, Button, Input, Select, TagInput } from '../components/Layout';
import { StorageService } from '../services/storage';
import { GeminiService } from '../services/geminiService';
import { ClothingItem, ClothingCategory } from '../types';
import { Trash2, Plus, Camera, Loader2, Tag, Sparkles, X, Image as ImageIcon } from 'lucide-react';

export const MyCloset: React.FC = () => {
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [filter, setFilter] = useState<string>('All');
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();

  const loadItems = () => {
    const storedItems = StorageService.getCloset();
    setItems(storedItems);
  };

  useEffect(() => {
    loadItems();
  }, []);

  const toggleSelect = (id: string) => {
    if (selectedItems.includes(id)) {
      setSelectedItems(selectedItems.filter(i => i !== id));
    } else {
      setSelectedItems([...selectedItems, id]);
    }
  };

  const handleItemClick = (id: string) => {
    if (selectedItems.length > 0) {
      toggleSelect(id);
    } else {
      navigate(`/closet/${id}`);
    }
  };

  const deleteSelected = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (window.confirm(`Delete ${selectedItems.length} items permanently?`)) {
        setIsDeleting(true);
        // Small delay to let React render loading state
        await new Promise(r => setTimeout(r, 50));
        
        const success = StorageService.deleteItems(selectedItems);
        
        if (success) {
            setSelectedItems([]);
            loadItems();
        } else {
            alert("Failed to delete items.");
        }
        setIsDeleting(false);
    }
  };

  const filteredItems = filter === 'All' ? items : items.filter(i => i.category === filter);

  return (
    <MobileLayout title="My Closet">
      <div className="p-4">
        {/* Filter Chips */}
        <div className="flex overflow-x-auto gap-2 pb-4 scrollbar-hide mb-2">
          {['All', ...Object.values(ClothingCategory)].map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${
                filter === cat 
                ? 'bg-dark-gold text-dark-bg font-semibold' 
                : 'bg-light-panel dark:bg-dark-surface text-light-subtext dark:text-dark-subtext'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center opacity-60">
            <Tag className="w-12 h-12 mb-4" />
            <p>Your closet is empty.</p>
            <Button variant="secondary" className="mt-4 w-32" onClick={() => navigate('/add')}>Add Item</Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 pb-20">
            {filteredItems.map(item => (
              <div 
                key={item.id} 
                className={`relative group aspect-[3/4] rounded-xl overflow-hidden bg-white dark:bg-dark-surface border ${selectedItems.includes(item.id) ? 'border-dark-gold ring-2 ring-dark-gold' : 'border-transparent'}`}
                onClick={() => handleItemClick(item.id)}
                onContextMenu={(e) => { e.preventDefault(); toggleSelect(item.id); }}
              >
                <img src={item.imageBase64} alt={item.description} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-100 flex flex-col justify-end p-3">
                    <span className="text-white text-xs font-bold uppercase tracking-wider">{item.category}</span>
                    <span className="text-gray-200 text-[10px] truncate">{item.description}</span>
                </div>
                {selectedItems.length > 0 && (
                   <div className="absolute top-2 right-2 w-6 h-6 rounded-full border-2 border-white flex items-center justify-center bg-black/40 pointer-events-none">
                     {selectedItems.includes(item.id) && <div className="w-4 h-4 rounded-full bg-dark-gold" />}
                   </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Bulk Action Bar */}
        {selectedItems.length > 0 && (
          <div className="fixed bottom-24 left-1/2 transform -translate-x-1/2 z-[100] w-[90%] max-w-md animate-slide-up">
            <div className="bg-dark-surface border border-dark-border p-3 rounded-xl flex justify-between items-center shadow-2xl">
                <span className="text-white font-semibold ml-2">{selectedItems.length} selected</span>
                <button 
                  type="button"
                  onClick={deleteSelected} 
                  disabled={isDeleting}
                  className="bg-dark-error/20 text-dark-error px-4 py-2 rounded-lg font-medium flex items-center transition-colors active:bg-dark-error/30 hover:bg-dark-error/40 cursor-pointer disabled:opacity-50"
                >
                  {isDeleting ? <Loader2 size={18} className="mr-2 animate-spin" /> : <Trash2 size={18} className="mr-2 pointer-events-none" />} 
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
            </div>
          </div>
        )}
      </div>
    </MobileLayout>
  );
};

export const AddClothing: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const [category, setCategory] = useState<ClothingCategory>(ClothingCategory.TOP);
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  
  // To handle auto-scroll or focus
  const formRef = useRef<HTMLDivElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeImage = async () => {
    if (!image) return;
    setIsAnalyzing(true);
    try {
      const result = await GeminiService.analyzeClothing(image);
      setCategory(result.category);
      setDescription(result.description);
      setTags(result.tags);
      // Scroll to form if needed
      setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch (err) {
      alert("AI Analysis failed. Please check your network connection.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const saveItem = async () => {
    if (!image) return;
    const newItem: ClothingItem = {
      id: Date.now().toString(),
      imageBase64: image,
      category,
      description,
      tags,
      createdAt: Date.now()
    };
    await StorageService.saveItem(newItem);
    navigate('/closet');
  };

  return (
    <MobileLayout title="Add Item" backAction={() => navigate('/closet')}>
      <div className="p-6 pb-24">
        <div 
          onClick={() => !image && fileInputRef.current?.click()}
          className={`w-full aspect-[3/4] rounded-2xl border-2 border-dashed flex flex-col items-center justify-center mb-6 relative overflow-hidden transition-all ${
            image ? 'border-dark-gold' : 'border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface hover:bg-light-panel dark:hover:bg-dark-bg'
          }`}
        >
          {image ? (
            <>
              <img src={image} className="w-full h-full object-cover" alt="Preview" />
              <button 
                type="button"
                onClick={(e) => { e.stopPropagation(); setImage(null); }}
                className="absolute top-2 right-2 bg-black/50 p-2 rounded-full text-white cursor-pointer hover:bg-black/70"
              >
                <Trash2 size={20} className="pointer-events-none" />
              </button>
            </>
          ) : (
            <>
              <Camera className="w-12 h-12 text-light-muted dark:text-dark-muted mb-2" />
              <span className="text-sm text-light-muted dark:text-dark-muted">Tap to upload photo</span>
            </>
          )}
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleFileChange}
          />
        </div>

        {/* AI Analysis Button - Always visible if image is present */}
        {image && !isAnalyzing && (
           <Button onClick={analyzeImage} className="mb-8 bg-gradient-to-r from-dark-gold to-yellow-600 border-none">
             <Sparkles className="mr-2 w-5 h-5" /> Analyze with AI
           </Button>
        )}

        {isAnalyzing && (
           <div className="flex flex-col items-center py-8">
             <Loader2 className="w-8 h-8 text-dark-gold animate-spin mb-4" />
             <p className="text-light-subtext dark:text-dark-subtext animate-pulse">Analyzing style, fabric & color...</p>
           </div>
        )}

        {(description || (image && !isAnalyzing)) && (
          <div ref={formRef} className="space-y-4 animate-slide-up">
            <Select label="Category" value={category} onChange={e => setCategory(e.target.value as ClothingCategory)}>
              {Object.values(ClothingCategory).map(c => <option key={c} value={c}>{c}</option>)}
            </Select>

            <Input 
              label="Description" 
              value={description} 
              onChange={e => setDescription(e.target.value)} 
              placeholder="e.g. Blue denim jacket"
            />
            
            <TagInput 
                label="Tags"
                tags={tags}
                onChange={setTags}
            />

            <Button onClick={saveItem} className="mt-8">Save to Closet</Button>
          </div>
        )}
      </div>
    </MobileLayout>
  );
};

export const EditClothing: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const mainPhotoRef = useRef<HTMLInputElement>(null);
  const additionalPhotoRef = useRef<HTMLInputElement>(null);
  
  const [item, setItem] = useState<ClothingItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (id) {
      const found = StorageService.getItem(id);
      if (found) {
        setItem(found);
      } else {
        navigate('/closet');
      }
    }
  }, [id, navigate]);

  const handleSave = async () => {
    if (!item) return;
    if (!item.imageBase64) return;
    setIsSaving(true);
    await StorageService.updateItem(item);
    setIsSaving(false);
    navigate('/closet');
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!item) return;
    
    if (window.confirm("Delete this item permanently?")) {
      setIsDeleting(true);
      await new Promise(r => setTimeout(r, 50));
      const success = StorageService.deleteItems([item.id]);
      if (success) {
          navigate('/closet', { replace: true });
      } else {
          alert("Could not delete item.");
          setIsDeleting(false);
      }
    }
  };

  const handleMainPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && item) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setItem({ ...item, imageBase64: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && item) {
          const reader = new FileReader();
          reader.onloadend = () => {
              const newImage = reader.result as string;
              setItem({ 
                  ...item, 
                  additionalImages: [...(item.additionalImages || []), newImage] 
              });
          };
          reader.readAsDataURL(file);
      }
  };

  const removeAdditionalPhoto = (index: number) => {
      if (item && item.additionalImages) {
          const updated = [...item.additionalImages];
          updated.splice(index, 1);
          setItem({ ...item, additionalImages: updated });
      }
  };

  if (!item) return null;

  return (
    <MobileLayout title="Edit Item" backAction={() => navigate('/closet')}>
      <div className="p-6 pb-24 space-y-6">
        
        {/* Main Image */}
        <div>
            <label className="block text-sm font-medium text-light-subtext dark:text-dark-subtext mb-2">Main Photo</label>
            <div 
                className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-lg border border-light-border dark:border-dark-border cursor-pointer group"
                onClick={() => mainPhotoRef.current?.click()}
            >
                <img src={item.imageBase64} className="w-full h-full object-cover" alt="Main" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <span className="text-white font-medium bg-black/50 px-3 py-1 rounded-full">Change</span>
                </div>
                <input type="file" ref={mainPhotoRef} className="hidden" accept="image/*" onChange={handleMainPhotoChange} />
            </div>
        </div>

        {/* Additional Photos */}
        <div>
            <label className="block text-sm font-medium text-light-subtext dark:text-dark-subtext mb-2">Additional Photos</label>
            <div className="flex gap-3 overflow-x-auto pb-2">
                {item.additionalImages?.map((img, idx) => (
                    <div key={idx} className="relative w-24 h-24 flex-shrink-0 rounded-xl overflow-hidden border border-light-border dark:border-dark-border group">
                        <img src={img} className="w-full h-full object-cover" />
                        <button 
                            onClick={() => removeAdditionalPhoto(idx)}
                            className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-80 hover:opacity-100"
                        >
                            <X size={12} />
                        </button>
                    </div>
                ))}
                
                <button 
                    onClick={() => additionalPhotoRef.current?.click()}
                    className="w-24 h-24 flex-shrink-0 rounded-xl border-2 border-dashed border-light-border dark:border-dark-border flex flex-col items-center justify-center text-light-muted dark:text-dark-muted hover:bg-light-panel dark:hover:bg-dark-surface"
                >
                    <Plus size={24} />
                    <span className="text-[10px] mt-1">Add</span>
                </button>
                <input type="file" ref={additionalPhotoRef} className="hidden" accept="image/*" onChange={handleAddPhoto} />
            </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-light-divider dark:border-dark-divider">
             <Select 
                label="Category" 
                value={item.category} 
                onChange={e => setItem({...item, category: e.target.value as ClothingCategory})}
             >
              {Object.values(ClothingCategory).map(c => <option key={c} value={c}>{c}</option>)}
            </Select>

            <Input 
              label="Description" 
              value={item.description} 
              onChange={e => setItem({...item, description: e.target.value})} 
            />

            <TagInput 
                label="Tags"
                tags={item.tags || []}
                onChange={(newTags) => setItem({ ...item, tags: newTags })}
            />
        </div>

        <div className="pt-6 space-y-3">
            <Button onClick={handleSave} isLoading={isSaving}>Save Changes</Button>
            
            <Button 
                variant="danger"
                onClick={handleDelete}
                isLoading={isDeleting}
            >
                Delete Item
            </Button>
        </div>
      </div>
    </MobileLayout>
  );
};
