import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { usePodcast } from '../../contexts/PodcastContext';
import { Episode } from '../../types';
import { Save, ArrowLeft, UploadCloud, FileAudio, AlertTriangle, Sparkles, Image as ImageIcon, X, CheckCircle, Trash2 } from 'lucide-react';
import { sanitizeHTML, stripHTML, isValidURL, isValidSlug } from '../../utils/security';
import { GoogleSnippetPreview } from '../../components/admin/GoogleSnippetPreview';

export const EpisodeEditor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { episodes, addEpisode, updateEpisode, meta } = usePodcast();
  const isEditMode = !!id;

  // Form State
  const [formData, setFormData] = useState<Partial<Episode>>({
    title: '',
    description: '',
    content: '',
    slug: '',
    publishDate: new Date().toISOString().split('T')[0],
    duration: '00:00',
    season: 1,
    episodeNumber: Math.max(0, ...episodes.map(episode => episode.episodeNumber ?? 0)) + 1,
    audioUrl: '',
    image: 'https://picsum.photos/800/800?random=10',
    seoTitle: '',
    seoDescription: ''
  });

  // UI State für Validation & Upload
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [audioUploading, setAudioUploading] = useState(false);
  
  // Image Upload State
  const [imageUploading, setImageUploading] = useState(false);
  const [isImageDragging, setIsImageDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Laden der Daten im Edit-Mode
  useEffect(() => {
    if (isEditMode) {
      const episode = episodes.find(e => e.id === id);
      if (episode) {
        setFormData({
            ...episode,
            // Extract YYYY-MM-DD from ISO string safely
            publishDate: episode.publishDate?.split('T')[0] || '',
            seoTitle: episode.seoTitle || '',
            seoDescription: episode.seoDescription || ''
        });
      }
    }
  }, [isEditMode, id, episodes]);

  // Handler für Input-Änderungen
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Validierungsfehler entfernen, wenn Nutzer tippt
    if (errors[name]) {
        setErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[name];
            return newErrors;
        });
    }

    // Auto-Generate Slug (nur bei neuen Episoden)
    if (name === 'title' && !isEditMode) {
         const slug = stripHTML(value).toLowerCase()
            .replace(/[^\w\s-]/g, '') // Nur Buchstaben, Zahlen, Leerzeichen, Bindestriche
            .replace(/\s+/g, '-');    // Leerzeichen zu Bindestrichen
         setFormData(prev => ({ ...prev, slug }));
    }
  };

  const handleFileMockUpload = () => {
      setAudioUploading(true);
      // Simuliert einen Netzwerk-Upload
      setTimeout(() => {
          setFormData(prev => ({
              ...prev,
              audioUrl: 'https://files.freemusicarchive.org/storage-freemusicarchive-org/music/ccCommunity/Chad_Crouch/Arps/Chad_Crouch_-_Elips.mp3',
              duration: '38:05' 
          }));
          setErrors(prev => { const n = {...prev}; delete n['audioUrl']; return n; });
          setAudioUploading(false);
      }, 1500);
  };

  // --- IMAGE UPLOAD LOGIC ---
  const handleImageProcess = async (file: File) => {
      if (!file.type.startsWith('image/')) {
          setErrors(prev => ({ ...prev, image: 'Bitte nur Bilddateien hochladen (JPG, PNG).' }));
          return;
      }

      setImageUploading(true);
      setIsImageDragging(false);
      // Fehler zurücksetzen
      setErrors(prev => { const n = {...prev}; delete n['image']; return n; });

      setTimeout(() => {
          const objectUrl = URL.createObjectURL(file);
          // Hier simulieren wir den Pfad, der vom Server kommen würde: upload/images/[filename]
          setFormData(prev => ({ ...prev, image: objectUrl }));
          setImageUploading(false);
      }, 1000);
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsImageDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Check if we are actually leaving the container to prevent flickering
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsImageDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Ensure state is true while dragging over
    if (!isImageDragging) setIsImageDragging(true);
  };

  const handleImageDrop = (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsImageDragging(false);
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          handleImageProcess(e.dataTransfer.files[0]);
      }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          handleImageProcess(e.target.files[0]);
      }
  };
  
  const handleRemoveImage = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setFormData(prev => ({ ...prev, image: '' }));
      if (fileInputRef.current) {
          fileInputRef.current.value = '';
      }
  };
  // -------------------------

  const validateForm = (): boolean => {
      const newErrors: {[key: string]: string} = {};

      if (!formData.title || formData.title.trim().length < 3) {
          newErrors.title = 'Der Titel muss mindestens 3 Zeichen lang sein.';
      }

      if (!formData.slug || !isValidSlug(formData.slug)) {
          newErrors.slug = 'Der Slug darf nur Kleinbuchstaben, Zahlen und Bindestriche enthalten.';
      }

      if (!formData.audioUrl || !isValidURL(formData.audioUrl)) {
          newErrors.audioUrl = 'Eine gültige Audio-URL ist erforderlich.';
      }

      // Image validation: Allow blob (uploaded) or valid http URL
      if (formData.image && !formData.image.startsWith('blob:') && !isValidURL(formData.image)) {
           newErrors.image = 'Ungültige Bild-URL.';
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
        return;
    }

    // DATE HANDLING:
    // Wir nehmen das Datum vom Input (YYYY-MM-DD) und hängen eine feste Uhrzeit (10:00 UTC) an.
    const isoDate = formData.publishDate 
        ? `${formData.publishDate}T10:00:00Z` 
        : undefined;

    // BEREINIGUNG (Sanitization) vor dem Speichern
    const existingEpisode = isEditMode ? episodes.find(episode => episode.id === id) : undefined;
    const cleanData: Episode = {
        id: isEditMode ? id! : `guid-${Date.now()}`,
        title: stripHTML(formData.title!),
        description: stripHTML(formData.description || ''),
        content: sanitizeHTML(formData.content || ''), 
        slug: formData.slug!,
        publishDate: isoDate,
        duration: formData.duration || '00:00',
        audioUrl: formData.audioUrl!,
        audioSize: existingEpisode?.audioUrl === formData.audioUrl ? existingEpisode?.audioSize : undefined,
        image: formData.image,
        season: formData.season ? Number(formData.season) : undefined,
        episodeNumber: Number(formData.episodeNumber),
        seoTitle: stripHTML(formData.seoTitle || ''),
        seoDescription: stripHTML(formData.seoDescription || '')
    };

    if (isEditMode) {
        updateEpisode(id!, cleanData);
    } else {
        addEpisode(cleanData);
    }
    navigate('/admin/episodes');
  };

  // Helper for SEO Previews
  const previewTitle = formData.seoTitle || `${formData.title} | ${meta.title}`;
  const previewDesc = formData.seoDescription || formData.description || "Beschreibung der Episode...";
  const previewUrl = `${meta.siteUrl}/episode/${formData.slug}`;

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
              <button onClick={() => navigate('/admin/episodes')} className="p-2 bg-gray-800 rounded-full hover:bg-gray-700 transition">
                  <ArrowLeft size={20} className="text-gray-300" />
              </button>
              <h1 className="text-2xl md:text-3xl font-bold text-white">
                  {isEditMode ? 'Episode bearbeiten' : 'Neue Episode'}
              </h1>
          </div>
          <button 
             onClick={handleSubmit}
             className="bg-accent text-black font-bold py-2 px-6 rounded-lg flex items-center gap-2 hover:bg-[#7ddba1] transition"
          >
              <Save size={18} /> Speichern
          </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-8">
              <div className="bg-card border border-gray-800 p-6 rounded-xl space-y-4">
                  <h2 className="text-lg font-bold text-white mb-2">Inhalt</h2>
                  
                  {/* TITLE INPUT */}
                  <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">Titel <span className="text-red-500">*</span></label>
                      <input 
                        type="text" 
                        name="title" 
                        value={formData.title} 
                        onChange={handleChange}
                        className={`w-full bg-dark border rounded-lg p-3 text-white focus:outline-none transition ${errors.title ? 'border-red-500' : 'border-gray-700 focus:border-accent'}`}
                        placeholder="z.B. Die Zukunft der KI"
                      />
                      {errors.title && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertTriangle size={10}/> {errors.title}</p>}
                  </div>

                  {/* SLUG INPUT */}
                  <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">Slug (URL-Pfad) <span className="text-red-500">*</span></label>
                      <input 
                        type="text" 
                        name="slug" 
                        value={formData.slug} 
                        onChange={handleChange}
                        className={`w-full bg-dark border rounded-lg p-3 text-gray-400 font-mono text-sm focus:outline-none ${errors.slug ? 'border-red-500' : 'border-gray-700 focus:border-accent'}`}
                      />
                      {errors.slug && <p className="text-red-500 text-xs mt-1 flex items-center gap-1"><AlertTriangle size={10}/> {errors.slug}</p>}
                  </div>

                  {/* DESCRIPTION */}
                  <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">Kurzbeschreibung</label>
                      <textarea 
                        name="description" 
                        value={formData.description} 
                        onChange={handleChange}
                        rows={3}
                        className="w-full bg-dark border border-gray-700 rounded-lg p-3 text-white focus:border-accent focus:outline-none"
                        placeholder="Teaser text für die Liste..."
                      />
                  </div>

                  {/* CONTENT (HTML) */}
                  <div>
                      <label className="block text-sm font-medium text-gray-400 mb-1">Show Notes (HTML erlaubt)</label>
                      <textarea 
                        name="content" 
                        value={formData.content} 
                        onChange={handleChange}
                        rows={10}
                        className="w-full bg-dark border border-gray-700 rounded-lg p-3 text-white font-mono text-sm focus:border-accent focus:outline-none"
                        placeholder="<p>Hier kommen die Details...</p>"
                      />
                  </div>
              </div>

              {/* SEO SECTION */}
              <div className="bg-card border border-gray-800 p-6 rounded-xl space-y-4">
                  <div className="flex items-center gap-2 mb-4 border-b border-gray-800 pb-2">
                       <Sparkles size={18} className="text-accent"/>
                       <h2 className="text-lg font-bold text-white">SEO & Metadaten</h2>
                  </div>

                  {/* Snippet Preview */}
                  <div className="mb-6">
                      <p className="text-xs text-gray-500 mb-2">Vorschau in Suchergebnissen</p>
                      <GoogleSnippetPreview 
                          title={previewTitle} 
                          description={previewDesc} 
                          url={previewUrl} 
                      />
                  </div>

                  <div>
                      <div className="flex justify-between">
                         <label className="block text-sm font-medium text-gray-400 mb-1">SEO Titel</label>
                         <span className={`text-xs ${formData.seoTitle?.length! > 60 ? 'text-red-400' : 'text-gray-500'}`}>{formData.seoTitle?.length || 0}/60</span>
                      </div>
                      <input 
                        type="text" 
                        name="seoTitle" 
                        value={formData.seoTitle} 
                        onChange={handleChange}
                        className="w-full bg-dark border border-gray-700 rounded-lg p-3 text-white focus:border-accent focus:outline-none"
                        placeholder={formData.title}
                      />
                      <p className="text-xs text-gray-600 mt-1">Leer lassen, um den Standard-Titel zu verwenden.</p>
                  </div>

                  <div>
                      <div className="flex justify-between">
                         <label className="block text-sm font-medium text-gray-400 mb-1">Meta Beschreibung</label>
                         <span className={`text-xs ${formData.seoDescription?.length! > 160 ? 'text-red-400' : 'text-gray-500'}`}>{formData.seoDescription?.length || 0}/160</span>
                      </div>
                      <textarea 
                        name="seoDescription" 
                        value={formData.seoDescription} 
                        onChange={handleChange}
                        rows={2}
                        className="w-full bg-dark border border-gray-700 rounded-lg p-3 text-white focus:border-accent focus:outline-none"
                        placeholder={formData.description}
                      />
                      <p className="text-xs text-gray-600 mt-1">Leer lassen, um die Kurzbeschreibung zu verwenden.</p>
                  </div>
              </div>
          </div>

          {/* Sidebar Settings */}
          <div className="space-y-6">
              <div className="bg-card border border-gray-800 p-6 rounded-xl">
                  <h3 className="font-bold text-white mb-4">Veröffentlichung</h3>
                  <div className="space-y-4">
                       <div>
                          <label className="block text-sm font-medium text-gray-400 mb-1">Datum (optional)</label>
                          <input 
                            type="date" 
                            name="publishDate" 
                            value={formData.publishDate}
                            onChange={handleChange}
                            className={`w-full bg-dark border rounded-lg p-3 text-white focus:outline-none ${errors.publishDate ? 'border-red-500' : 'border-gray-700 focus:border-accent'}`}
                          />
                          {errors.publishDate && <p className="text-red-500 text-xs mt-1">{errors.publishDate}</p>}
                       </div>
                       <div className="grid grid-cols-2 gap-4">
                           <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Staffel</label>
                                <input 
                                    type="number" 
                                    name="season" 
                                    value={formData.season ?? ''}
                                    onChange={handleChange}
                                    min="1"
                                    className="w-full bg-dark border border-gray-700 rounded-lg p-3 text-white focus:border-accent focus:outline-none"
                                />
                           </div>
                           <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Nummer</label>
                                <input 
                                    type="number" 
                                    name="episodeNumber" 
                                    value={formData.episodeNumber}
                                    onChange={handleChange}
                                    min="1"
                                    className="w-full bg-dark border border-gray-700 rounded-lg p-3 text-white focus:border-accent focus:outline-none"
                                />
                           </div>
                       </div>
                  </div>
              </div>

              {/* COVER IMAGE UPLOAD */}
              <div className="bg-card border border-gray-800 p-6 rounded-xl">
                 <h3 className="font-bold text-white mb-4">Cover Bild</h3>
                 
                 {/* Drag & Drop Zone */}
                 <div 
                    className={`
                        relative group border-2 border-dashed rounded-xl overflow-hidden transition-all duration-300 mb-4 cursor-pointer
                        ${isImageDragging ? 'border-accent bg-accent/10 ring-2 ring-accent ring-opacity-50' : 'border-gray-700 bg-[#0a0a0a] hover:border-gray-500'}
                        ${imageUploading ? 'pointer-events-none' : ''}
                    `}
                    onDragEnter={handleDragEnter}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleImageDrop}
                    onClick={() => fileInputRef.current?.click()}
                 >
                     <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleImageSelect} 
                        accept="image/*" 
                        className="hidden" 
                     />

                     {imageUploading && (
                         <div className="absolute inset-0 bg-black/60 z-20 flex flex-col items-center justify-center backdrop-blur-sm">
                             <div className="animate-spin w-8 h-8 border-4 border-accent border-t-transparent rounded-full mb-2"></div>
                             <span className="text-xs text-accent font-mono">Wird hochgeladen...</span>
                         </div>
                     )}

                     {formData.image && (
                         <button 
                             type="button"
                             onClick={handleRemoveImage}
                             className="absolute top-2 right-2 z-30 p-2 bg-red-500/80 hover:bg-red-600 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-lg backdrop-blur-sm"
                             title="Bild entfernen"
                         >
                             <Trash2 size={16} />
                         </button>
                     )}

                     <div className="aspect-square w-full relative bg-gray-900">
                         {formData.image ? (
                             <img src={formData.image} alt="Cover" className="w-full h-full object-cover" />
                         ) : (
                             <div className={`w-full h-full flex items-center justify-center transition-colors ${isImageDragging ? 'text-accent' : 'text-gray-700'}`}>
                                 <ImageIcon size={48} />
                             </div>
                         )}
                         
                         {/* Hover Overlay */}
                         <div className={`absolute inset-0 bg-black/70 flex flex-col items-center justify-center z-10 transition-opacity duration-200 ${isImageDragging ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                             <UploadCloud size={32} className={`mb-2 ${isImageDragging ? 'text-accent animate-bounce' : 'text-white'}`} />
                             <span className={`text-sm font-medium ${isImageDragging ? 'text-accent' : 'text-white'}`}>
                                 {isImageDragging ? 'Hier loslassen' : 'Bild hochladen'}
                             </span>
                             <span className="text-xs text-gray-400 mt-1">
                                 {isImageDragging ? 'um das Bild zu ersetzen' : 'Klicken oder hier ablegen'}
                             </span>
                         </div>
                     </div>
                 </div>

                 {/* URL Input */}
                 <label className="block text-sm font-medium text-gray-400 mb-1 flex justify-between">
                     Pfad / URL
                     {formData.image && formData.image.startsWith('blob:') && (
                        <span className="text-xs text-green-400 flex items-center gap-1">
                            <CheckCircle size={10} /> upload/images/
                        </span>
                     )}
                 </label>
                 <div className="relative">
                    <input 
                        type="text" name="image" value={formData.image} onChange={handleChange}
                        className={`w-full bg-dark border rounded-lg p-3 text-xs text-gray-400 font-mono focus:outline-none ${errors.image ? 'border-red-500' : 'border-gray-700 focus:border-accent'}`}
                        placeholder="https://... oder upload/images/..."
                    />
                     {formData.image && (
                         <button 
                            type="button"
                            onClick={() => setFormData(p => ({...p, image: ''}))}
                            className="absolute right-2 top-2.5 p-1 hover:bg-gray-800 rounded text-gray-500 hover:text-white"
                         >
                             <X size={14} />
                         </button>
                     )}
                 </div>
                 {errors.image && <p className="text-red-500 text-xs mt-1">{errors.image}</p>}
                 <p className="text-xs text-gray-600 mt-2">
                    Dateien werden in <code className="text-accent bg-gray-900 px-1 rounded">upload/images/</code> gespeichert.
                 </p>
             </div>

              {/* AUDIO UPLOAD (Existing Logic) */}
              <div className={`bg-card border p-6 rounded-xl transition-colors ${errors.audioUrl ? 'border-red-500' : 'border-gray-800'}`}>
                  <h3 className={`font-bold mb-4 ${errors.audioUrl ? 'text-red-500' : 'text-white'}`}>Audio Datei <span className="text-red-500">*</span></h3>
                  
                  {formData.audioUrl ? (
                      <div className="bg-gray-900 rounded-lg p-4 border border-gray-700">
                          <div className="flex items-center gap-3 mb-2">
                              <div className="p-2 bg-accent/20 rounded text-accent">
                                  <FileAudio size={20} />
                              </div>
                              <div className="overflow-hidden">
                                  <div className="text-sm font-medium text-white truncate">audio_file.mp3</div>
                                  <div className="text-xs text-gray-500">{formData.duration}</div>
                              </div>
                          </div>
                          <button 
                            type="button"
                            onClick={() => setFormData(p => ({...p, audioUrl: ''}))}
                            className="text-xs text-red-400 hover:text-red-300 underline w-full text-center"
                          >
                              Entfernen
                          </button>
                      </div>
                  ) : (
                      <div 
                        onClick={handleFileMockUpload}
                        className="border-2 border-dashed border-gray-700 hover:border-accent rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-colors group"
                      >
                          {audioUploading ? (
                              <div className="animate-spin w-6 h-6 border-2 border-accent border-t-transparent rounded-full mb-2"></div>
                          ) : (
                              <UploadCloud size={32} className="text-gray-500 group-hover:text-accent mb-2 transition-colors" />
                          )}
                          <p className="text-sm text-gray-400 group-hover:text-white transition-colors">
                              {audioUploading ? 'Wird hochgeladen...' : 'MP3 hier ablegen'}
                          </p>
                      </div>
                  )}
                  {errors.audioUrl && <p className="text-red-500 text-xs mt-2 text-center">{errors.audioUrl}</p>}
              </div>
          </div>
      </div>
    </div>
  );
};