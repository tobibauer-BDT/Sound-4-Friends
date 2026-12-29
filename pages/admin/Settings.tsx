import React, { useState, useRef } from 'react';
import { usePodcast } from '../../contexts/PodcastContext';
import { PodcastMetadata } from '../../types';
import { Save, Globe, AlertTriangle, UploadCloud, Image as ImageIcon, X, CheckCircle, Check } from 'lucide-react';
import { isValidURL, stripHTML } from '../../utils/security';
import { GoogleSnippetPreview } from '../../components/admin/GoogleSnippetPreview';

export const Settings: React.FC = () => {
  const { meta, updateMeta } = usePodcast();
  const [formData, setFormData] = useState<PodcastMetadata>(meta);
  
  // UI State
  const [errors, setErrors] = useState<{[key:string]: string}>({});
  const [saved, setSaved] = useState(false);
  
  // Upload State
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    
    setFormData(prev => ({ ...prev, [name]: val }));
    
    // Reset Error on type
    if (errors[name]) {
        setErrors(prev => { const n = {...prev}; delete n[name]; return n; });
    }
  };

  // --- Image Upload Logic ---
  const handleImageProcess = async (file: File) => {
      if (!file.type.startsWith('image/')) {
          setErrors(prev => ({ ...prev, imageUrl: 'Bitte nur Bilddateien hochladen (JPG, PNG).' }));
          return;
      }

      setUploading(true);
      setUploadSuccess(false);
      setErrors(prev => { const n = {...prev}; delete n['imageUrl']; return n; });

      // Simuliere Upload Verzögerung und Speicherung in 'upload/images/'
      setTimeout(() => {
          const objectUrl = URL.createObjectURL(file);
          // In einer echten App würde der Server hier den Pfad zurückgeben.
          // Wir setzen die URL auf das Blob-Objekt für die Vorschau.
          
          setFormData(prev => ({ ...prev, imageUrl: objectUrl }));
          setUploading(false);
          setUploadSuccess(true);
          
          // Erfolgsmeldung nach 3 Sekunden ausblenden
          setTimeout(() => setUploadSuccess(false), 3000);
      }, 1000);
  };

  const handleDrop = (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          handleImageProcess(e.dataTransfer.files[0]);
      }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          handleImageProcess(e.target.files[0]);
      }
  };
  // ---------------------------

  const validate = (): boolean => {
      const newErrors: {[key:string]: string} = {};
      
      if (!formData.title.trim()) newErrors.title = "Titel darf nicht leer sein.";
      
      if (formData.siteUrl && !isValidURL(formData.siteUrl)) {
          newErrors.siteUrl = "Ungültige URL (Muss mit http:// oder https:// beginnen).";
      }

      // Check URL validity only if it's not a blob (uploaded) and not a relative path
      if (formData.imageUrl && !formData.imageUrl.startsWith('blob:') && !formData.imageUrl.startsWith('upload/') && !isValidURL(formData.imageUrl)) {
          newErrors.imageUrl = "Ungültige Bild-URL.";
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    // Sanitization
    const cleanData = {
        ...formData,
        title: stripHTML(formData.title),
        author: stripHTML(formData.author),
        description: stripHTML(formData.description),
    };

    updateMeta(cleanData);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-1">Einstellungen</h1>
            <p className="text-gray-400">Podcast Metadaten & SEO</p>
          </div>
          <button 
             onClick={handleSubmit}
             className="bg-accent text-black font-bold py-2 px-6 rounded-lg flex items-center gap-2 hover:bg-[#7ddba1] transition"
          >
              <Save size={18} /> {saved ? 'Gespeichert!' : 'Speichern'}
          </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left Column: General & SEO */}
        <div className="space-y-6">
            <div className="bg-card border border-gray-800 p-6 rounded-xl space-y-4">
                <h3 className="font-bold text-white border-b border-gray-800 pb-2 mb-4">Allgemeine Infos & Global SEO</h3>
                
                {/* Podcast Title */}
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Podcast Titel</label>
                    <input 
                        type="text" name="title" value={formData.title} onChange={handleChange}
                        className={`w-full bg-dark border rounded-lg p-3 text-white focus:outline-hidden ${errors.title ? 'border-red-500' : 'border-gray-700 focus:border-accent'}`}
                    />
                    {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Beschreibung (Meta Description)</label>
                    <textarea 
                        name="description" rows={4} value={formData.description} onChange={handleChange}
                        className="w-full bg-dark border border-gray-700 rounded-lg p-3 text-white focus:border-accent focus:outline-hidden"
                    />
                    <p className="text-xs text-gray-600 mt-1">Wird auch für den RSS-Feed verwendet.</p>
                </div>
                
                <div className="pt-2">
                    <label className="block text-sm font-medium text-gray-400 mb-1">Autor / Host</label>
                    <input 
                        type="text" name="author" value={formData.author} onChange={handleChange}
                        className="w-full bg-dark border border-gray-700 rounded-lg p-3 text-white focus:border-accent focus:outline-hidden"
                    />
                </div>

                {/* Site URL */}
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Webseite URL</label>
                    <div className="relative">
                        <Globe size={18} className="absolute left-3 top-3.5 text-gray-500" />
                        <input 
                            type="text" name="siteUrl" value={formData.siteUrl} onChange={handleChange}
                            className={`w-full bg-dark border rounded-lg p-3 pl-10 text-white focus:outline-hidden ${errors.siteUrl ? 'border-red-500' : 'border-gray-700 focus:border-accent'}`}
                        />
                    </div>
                    {errors.siteUrl && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertTriangle size={10}/>{errors.siteUrl}</p>}
                </div>

                 {/* Snippet Preview */}
                <div className="pt-4 mt-4 border-t border-gray-800">
                    <p className="text-xs text-gray-500 mb-2">Vorschau für Startseite</p>
                    <GoogleSnippetPreview 
                        title={formData.title} 
                        description={formData.description} 
                        url={formData.siteUrl || "https://example.com"} 
                    />
                </div>
            </div>
        </div>

        {/* Right Column: iTunes & Cover */}
        <div className="space-y-6">
             <div className="bg-card border border-gray-800 p-6 rounded-xl space-y-4">
                <h3 className="font-bold text-white border-b border-gray-800 pb-2 mb-4">iTunes & Plattformen</h3>
                <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Sprache</label>
                        <input 
                            type="text" name="language" value={formData.language} onChange={handleChange}
                            className="w-full bg-dark border border-gray-700 rounded-lg p-3 text-white focus:border-accent focus:outline-hidden"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Kategorie</label>
                        <input 
                            type="text" name="category" value={formData.category} onChange={handleChange}
                            className="w-full bg-dark border border-gray-700 rounded-lg p-3 text-white focus:border-accent focus:outline-hidden"
                        />
                    </div>
                </div>
                <div className="flex items-center gap-3 pt-2">
                     <input 
                        type="checkbox" id="explicit" name="explicit" checked={formData.explicit} onChange={handleChange}
                        className="w-5 h-5 rounded-sm border-gray-700 bg-dark text-accent focus:ring-accent"
                     />
                     <label htmlFor="explicit" className="text-gray-300">Explicit Content</label>
                </div>
             </div>

             <div className="bg-card border border-gray-800 p-6 rounded-xl">
                 <h3 className="font-bold text-white mb-4">Cover Bild</h3>
                 
                 {/* Drag & Drop Upload Area */}
                 <div 
                    className={`
                        relative group border-2 border-dashed rounded-xl overflow-hidden transition-all duration-300 mb-4 cursor-pointer
                        ${isDragging ? 'border-accent bg-accent/10' : 'border-gray-700 bg-[#0a0a0a] hover:border-gray-500'}
                        ${uploading ? 'pointer-events-none' : ''}
                        ${uploadSuccess ? 'border-green-500' : ''}
                    `}
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                 >
                     <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileSelect} 
                        accept="image/*" 
                        className="hidden" 
                     />

                     {uploading && (
                         <div className="absolute inset-0 bg-black/80 z-20 flex flex-col items-center justify-center backdrop-blur-xs">
                             <div className="animate-spin w-8 h-8 border-4 border-accent border-t-transparent rounded-full mb-2"></div>
                             <span className="text-xs text-accent font-mono">Uploading to upload/images/...</span>
                         </div>
                     )}

                     {uploadSuccess && (
                         <div className="absolute inset-0 bg-black/70 z-20 flex flex-col items-center justify-center backdrop-blur-xs animate-in fade-in duration-300">
                             <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mb-2 shadow-[0_0_20px_rgba(34,197,94,0.4)]">
                                 <Check size={24} className="text-black" />
                             </div>
                             <span className="text-sm text-green-400 font-bold">Erfolgreich hochgeladen!</span>
                         </div>
                     )}

                     <div className="aspect-square w-full relative">
                         {formData.imageUrl ? (
                             <img src={formData.imageUrl} alt="Cover" className="w-full h-full object-cover" />
                         ) : (
                             <div className="w-full h-full flex items-center justify-center">
                                 <ImageIcon size={48} className="text-gray-700" />
                             </div>
                         )}
                         
                         {/* Hover Overlay */}
                         <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center z-10">
                             <UploadCloud size={32} className="text-white mb-2" />
                             <span className="text-sm text-white font-medium">Bild ändern</span>
                             <span className="text-xs text-gray-400 mt-1">Drag & Drop oder Klicken</span>
                         </div>
                     </div>
                 </div>

                 {/* Simulated Path / URL Input */}
                 <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1 flex justify-between items-center">
                        Pfad / URL
                        {formData.imageUrl.startsWith('blob:') && (
                            <span className="text-[10px] bg-green-900/30 text-green-400 px-1.5 py-0.5 rounded-sm border border-green-900 flex items-center gap-1">
                                <CheckCircle size={10} /> upload/images/
                            </span>
                        )}
                    </label>
                    <div className="relative">
                        <input 
                           type="text" 
                           name="imageUrl" 
                           value={formData.imageUrl} 
                           onChange={handleChange}
                           className={`w-full bg-dark border rounded-lg p-3 text-xs text-gray-400 font-mono focus:outline-hidden ${errors.imageUrl ? 'border-red-500' : 'border-gray-700 focus:border-accent'}`}
                           placeholder="https://... oder upload/images/..."
                        />
                         {formData.imageUrl && (
                             <button 
                                onClick={(e) => { e.preventDefault(); setFormData(p => ({...p, imageUrl: ''}))}}
                                className="absolute right-2 top-2.5 p-1 hover:bg-gray-800 rounded-sm text-gray-500 hover:text-white"
                             >
                                 <X size={14} />
                             </button>
                         )}
                    </div>
                    {errors.imageUrl && <p className="text-red-500 text-xs mt-1">{errors.imageUrl}</p>}
                    <p className="text-xs text-gray-600 mt-2">
                        Uploads werden automatisch in <code className="text-accent bg-gray-900 px-1 rounded-sm">upload/images/</code> gespeichert.
                    </p>
                 </div>
             </div>
        </div>
      </div>
    </div>
  );
};