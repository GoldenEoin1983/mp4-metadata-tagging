import React, { useState } from 'react';
import { WorkingFile, WorkingImage, MP4Tags } from '../types/tags';
import { TAG_DEFINITIONS } from '../utils/tagOptions';
import { Edit3, Eye, Plus, Trash2, Layers, RefreshCw, Image as ImageIcon } from 'lucide-react';

interface ExhaustiveTagEditorProps {
  files: WorkingFile[];
  setFiles: React.Dispatch<React.SetStateAction<WorkingFile[]>>;
  selectedFileId: string;
  images: WorkingImage[];
}

export const ExhaustiveTagEditor: React.FC<ExhaustiveTagEditorProps> = ({
  files,
  setFiles,
  selectedFileId,
  images
}) => {
  const [activeTab, setActiveTab] = useState<'Required' | 'Extended' | 'Advanced' | 'Custom'>('Required');
  const [batchMode, setBatchMode] = useState(false);

  const currentFile = files.find(f => f.id === selectedFileId);

  if (!currentFile) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center mt-8 shadow-sm">
        <Edit3 className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <h3 className="font-semibold text-slate-700">Exhaustive Tag Editor Unavailable</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
          Please add and select an MP4 media file from the workspace above to activate the manual tag correction interface.
        </p>
      </div>
    );
  }

  const tags = currentFile.tags;

  const updateTag = <K extends keyof MP4Tags>(field: K, val: any) => {
    setFiles(prev => prev.map(f => {
      if (batchMode) {
        return {
          ...f,
          tags: {
            ...f.tags,
            [field]: val
          }
        };
      } else if (f.id === selectedFileId) {
        return {
          ...f,
          tags: {
            ...f.tags,
            [field]: val
          }
        };
      }
      return f;
    }));
  };

  // Array field handlers for Artist
  const addArtist = () => {
    const newArtists = [...(tags.artist || []), ''];
    updateTag('artist', newArtists);
  };

  const updateArtist = (idx: number, value: string) => {
    const newArtists = [...(tags.artist || [])];
    newArtists[idx] = value;
    updateTag('artist', newArtists);
  };

  const removeArtist = (idx: number) => {
    const newArtists = [...(tags.artist || [])];
    newArtists.splice(idx, 1);
    updateTag('artist', newArtists);
  };

  // Array field handlers for Genre
  const addGenre = () => {
    const newGenres = [...(tags.genre || []), ''];
    updateTag('genre', newGenres);
  };

  const updateGenre = (idx: number, value: string) => {
    const newGenres = [...(tags.genre || [])];
    newGenres[idx] = value;
    updateTag('genre', newGenres);
  };

  const removeGenre = (idx: number) => {
    const newGenres = [...(tags.genre || [])];
    newGenres.splice(idx, 1);
    updateTag('genre', newGenres);
  };

  // Custom tag handlers
  const addCustomTag = () => {
    const newTags = [...(tags.customTags || [])];
    newTags.push({ name: 'CUSTOM_ATOM_' + (newTags.length + 1), value: 'Value goes here' });
    updateTag('customTags', newTags);
  };

  const updateCustomTag = (idx: number, nameKey: string, valKey: string) => {
    const newTags = [...(tags.customTags || [])];
    newTags[idx] = { name: nameKey, value: valKey };
    updateTag('customTags', newTags);
  };

  const removeCustomTag = (idx: number) => {
    const newTags = [...(tags.customTags || [])];
    newTags.splice(idx, 1);
    updateTag('customTags', newTags);
  };

  const categories: Array<'Required' | 'Extended' | 'Advanced' | 'Custom'> = [
    'Required',
    'Extended',
    'Advanced',
    'Custom'
  ];

  const clearCurrentTags = () => {
    if (window.confirm('Are you sure you want to clear all tags for this file?')) {
      setFiles(prev => prev.map(f => {
        if (f.id === selectedFileId) {
          return {
            ...f,
            tags: {
              title: f.name.replace(/\.[^/.]+$/, ''),
              artist: [],
              album: '',
              albumArtist: '',
              composer: '',
              genre: [],
              year: '',
              date: '',
              releaseTime: '',
              www: '',
              description: '',
              podcastDesc: '',
              conductor: '',
              copyright: '',
              trackNumber: '',
              discNumber: '',
              comment: '',
              showName: '',
              episodeTitle: '',
              seasonNumber: '',
              episodeNumber: '',
              network: '',
              synopsis: '',
              cast: '',
              directors: '',
              producers: '',
              encoder: '',
              grouping: '',
              sortTitle: '',
              sortArtist: '',
              sortAlbum: '',
              bpm: '',
              rating: 'None',
              podcast: false,
              podcastUrl: '',
              hdVideo: '0',
              gapless: false,
              frontCoverImage: '',
              backCoverImage: '',
              coverArtImage: '',
              customTags: []
            }
          };
        }
        return f;
      }));
    }
  };

  // Pre-matched image previews
  const frontImg = images.find(img => img.name === tags.frontCoverImage || img.url === tags.frontCoverImage);
  const backImg = images.find(img => img.name === tags.backCoverImage || img.url === tags.backCoverImage);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mt-8">
      {/* Header Bar */}
      <div className="bg-slate-50 p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 text-[10px] font-bold rounded">
              EXHAUSTIVE INSPECTOR
            </span>
            <span className="text-xs text-slate-500 font-mono truncate max-w-xs block">
              File: {currentFile.name}
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-800 mt-1">Manual Input & Field Correction</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Support for multiple ARTIST &amp; GENRE values. Front and Back cover images.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto bg-white p-1.5 rounded-lg border border-slate-200">
          <label className="flex items-center gap-2 px-2 py-1 cursor-pointer">
            <input
              type="checkbox"
              checked={batchMode}
              onChange={(e) => setBatchMode(e.target.checked)}
              className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
            />
            <div className="text-left">
              <span className="text-xs font-semibold text-slate-700 block">Batch Correction Mode</span>
              <span className="text-[10px] text-slate-400 block">Edits apply to ALL {files.length} files</span>
            </div>
          </label>
          <button
            onClick={clearCurrentTags}
            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-slate-100 rounded transition-colors"
            title="Clear all fields"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Container */}
      <div className="grid grid-cols-1 lg:grid-cols-4 min-h-[450px]">
        
        {/* SIDEBAR TABS */}
        <div className="bg-slate-50/50 p-4 border-r border-slate-200 space-y-1">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-3 mb-2">
            Tag Categories
          </div>

          {categories.map((cat) => {
            const isActive = activeTab === cat;
            let filledCount = 0;
            if (cat === 'Custom') {
              filledCount = (tags.customTags || []).length;
            } else {
              const defs = TAG_DEFINITIONS.filter(t => t.category === cat);
              defs.forEach(d => {
                const v = tags[d.field];
                if (typeof v === 'boolean') {
                  if (v) filledCount++;
                } else if (Array.isArray(v)) {
                  // Check if it's a string array (artist/genre) not customTags
                  if (d.field === 'artist' || d.field === 'genre') {
                    if (v.length > 0 && v.some(item => typeof item === 'string' && item.trim() !== '')) filledCount++;
                  }
                } else if (v && String(v).trim() !== '' && v !== 'None' && v !== '0') {
                  filledCount++;
                }
              });
            }

            return (
              <button
                key={cat}
                onClick={() => setActiveTab(cat)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all text-left cursor-pointer ${
                  isActive
                    ? 'bg-white text-indigo-600 shadow-xs border border-slate-200/80 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span>{cat === 'Required' ? '★ Required Tags' : cat}</span>
                {filledCount > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                    isActive ? 'bg-indigo-50 text-indigo-600 font-bold' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {filledCount}
                  </span>
                )}
              </button>
            );
          })}

          {/* COVER ART WIDGET - FRONT AND BACK */}
          <div className="mt-8 pt-4 border-t border-slate-200">
            <div className="text-[11px] font-bold text-slate-700 mb-3 px-1">
              Cover Artwork Images
            </div>
            
            {/* Front Cover */}
            <div className="bg-white rounded-lg border border-slate-200 p-3 mb-3">
              <div className="flex items-center gap-1.5 mb-2">
                <ImageIcon className="w-3.5 h-3.5 text-indigo-600" />
                <span className="text-[10px] font-bold text-slate-700 uppercase">Front Cover</span>
              </div>
              
              {frontImg ? (
                <div className="mb-2">
                  <img
                    src={frontImg.url}
                    alt="Front Cover"
                    className="w-full h-24 object-cover rounded shadow-xs mb-1"
                  />
                  <span className="text-[9px] font-mono text-emerald-600 font-medium block truncate" title={frontImg.name}>
                    ✓ {frontImg.name}
                  </span>
                </div>
              ) : (
                <div className="bg-slate-50 h-20 rounded border border-dashed border-slate-200 flex items-center justify-center mb-2">
                  <span className="text-[10px] text-slate-400">No front cover</span>
                </div>
              )}

              <select
                value={tags.frontCoverImage || ''}
                onChange={(e) => updateTag('frontCoverImage', e.target.value)}
                className="w-full p-1.5 bg-slate-50 border border-slate-200 rounded text-[10px] focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">-- None --</option>
                {images.map(img => (
                  <option key={img.id} value={img.name}>{img.name}</option>
                ))}
              </select>
            </div>

            {/* Back Cover */}
            <div className="bg-white rounded-lg border border-slate-200 p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <ImageIcon className="w-3.5 h-3.5 text-purple-600" />
                <span className="text-[10px] font-bold text-slate-700 uppercase">Back Cover</span>
              </div>
              
              {backImg ? (
                <div className="mb-2">
                  <img
                    src={backImg.url}
                    alt="Back Cover"
                    className="w-full h-24 object-cover rounded shadow-xs mb-1"
                  />
                  <span className="text-[9px] font-mono text-emerald-600 font-medium block truncate" title={backImg.name}>
                    ✓ {backImg.name}
                  </span>
                </div>
              ) : (
                <div className="bg-slate-50 h-20 rounded border border-dashed border-slate-200 flex items-center justify-center mb-2">
                  <span className="text-[10px] text-slate-400">No back cover</span>
                </div>
              )}

              <select
                value={tags.backCoverImage || ''}
                onChange={(e) => updateTag('backCoverImage', e.target.value)}
                className="w-full p-1.5 bg-slate-50 border border-slate-200 rounded text-[10px] focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="">-- None --</option>
                {images.map(img => (
                  <option key={img.id} value={img.name}>{img.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* EDITOR FIELDS */}
        <div className="p-6 lg:col-span-3 bg-white overflow-y-auto max-h-[650px]">
          
          {/* REQUIRED TAGS WITH SPECIAL HANDLING FOR ARTIST AND GENRE */}
          {activeTab === 'Required' && (
            <div>
              <div className="pb-3 mb-6 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                  ★ Required Tags
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Your essential MP4 metadata fields. ARTIST and GENRE support multiple values.
                </p>
              </div>

              {/* ARTIST - Multiple Values */}
              <div className="mb-6 p-4 rounded-lg bg-amber-50/50 border border-amber-200">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                      <span>ARTIST</span>
                      <span className="font-mono text-[9px] bg-slate-200/80 text-slate-600 px-1 py-0.2 rounded">©ART</span>
                      <span className="text-[9px] text-amber-600 font-bold">MULTIPLE</span>
                    </label>
                    <p className="text-[10px] text-slate-500 mt-0.5">Add multiple artists/performers for this content.</p>
                  </div>
                  <button
                    onClick={addArtist}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-medium rounded transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    Add Artist
                  </button>
                </div>
                
                <div className="space-y-2">
                  {(tags.artist || []).length === 0 ? (
                    <div className="text-center py-4 bg-white rounded border border-dashed border-slate-200">
                      <span className="text-[11px] text-slate-400">No artists added</span>
                      <button onClick={addArtist} className="block mx-auto mt-1 text-[10px] text-indigo-600 hover:underline">Click to add first artist</button>
                    </div>
                  ) : (
                    tags.artist.map((artist, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-slate-400 w-6 text-center">#{idx + 1}</span>
                        <input
                          type="text"
                          value={artist}
                          onChange={(e) => updateArtist(idx, e.target.value)}
                          placeholder={`Artist ${idx + 1} (e.g., Berlin Philharmonic)`}
                          className="flex-1 p-2 bg-white border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <button
                          onClick={() => removeArtist(idx)}
                          className="p-1.5 text-slate-400 hover:text-red-500 rounded hover:bg-slate-100"
                          title="Remove artist"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* GENRE - Multiple Values */}
              <div className="mb-6 p-4 rounded-lg bg-amber-50/50 border border-amber-200">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <label className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                      <span>GENRE</span>
                      <span className="font-mono text-[9px] bg-slate-200/80 text-slate-600 px-1 py-0.2 rounded">©gen</span>
                      <span className="text-[9px] text-amber-600 font-bold">MULTIPLE</span>
                    </label>
                    <p className="text-[10px] text-slate-500 mt-0.5">Add multiple genres/categories for this content.</p>
                  </div>
                  <button
                    onClick={addGenre}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-medium rounded transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    Add Genre
                  </button>
                </div>
                
                <div className="space-y-2">
                  {(tags.genre || []).length === 0 ? (
                    <div className="text-center py-4 bg-white rounded border border-dashed border-slate-200">
                      <span className="text-[11px] text-slate-400">No genres added</span>
                      <button onClick={addGenre} className="block mx-auto mt-1 text-[10px] text-indigo-600 hover:underline">Click to add first genre</button>
                    </div>
                  ) : (
                    tags.genre.map((genre, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-slate-400 w-6 text-center">#{idx + 1}</span>
                        <input
                          type="text"
                          value={genre}
                          onChange={(e) => updateGenre(idx, e.target.value)}
                          placeholder={`Genre ${idx + 1} (e.g., Classical, Rock)`}
                          className="flex-1 p-2 bg-white border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <button
                          onClick={() => removeGenre(idx)}
                          className="p-1.5 text-slate-400 hover:text-red-500 rounded hover:bg-slate-100"
                          title="Remove genre"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Other Required Tags (Single Value) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {TAG_DEFINITIONS.filter(t => t.category === 'Required' && t.type !== 'array').map((def) => {
                  const currentValue = tags[def.field];

                  return (
                    <div key={def.field} className="space-y-1 p-3 rounded-lg bg-amber-50/50 border border-amber-200 hover:border-amber-300 transition-colors">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                          <span>{def.label}</span>
                          <span className="font-mono text-[9px] bg-slate-200/80 text-slate-600 px-1 py-0.2 rounded">{def.atom}</span>
                        </label>
                      </div>

                      {def.type === 'text' && (
                        <input
                          type="text"
                          value={String(currentValue || '')}
                          onChange={(e) => updateTag(def.field, e.target.value)}
                          placeholder={def.placeholder}
                          className="w-full p-2 bg-white border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      )}

                      {def.type === 'textarea' && (
                        <textarea
                          value={String(currentValue || '')}
                          onChange={(e) => updateTag(def.field, e.target.value)}
                          placeholder={def.placeholder}
                          rows={3}
                          className="w-full p-2 bg-white border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                        />
                      )}

                      <p className="text-[10px] text-slate-500 leading-snug pt-0.5">{def.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* EXTENDED AND ADVANCED TAGS */}
          {(activeTab === 'Extended' || activeTab === 'Advanced') && (
            <div>
              <div className="pb-3 mb-6 border-b border-slate-100">
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                  {activeTab} Tags
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Additional MP4 metadata fields for extended functionality.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {TAG_DEFINITIONS.filter(t => t.category === activeTab).map((def) => {
                  const currentValue = tags[def.field];

                  return (
                    <div key={def.field} className="space-y-1 p-3 rounded-lg bg-slate-50/50 border border-slate-100 hover:border-slate-200 transition-colors">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                          <span>{def.label}</span>
                          <span className="font-mono text-[9px] bg-slate-200/80 text-slate-600 px-1 py-0.2 rounded">{def.atom}</span>
                        </label>
                      </div>

                      {def.type === 'text' && (
                        <input
                          type="text"
                          value={String(currentValue || '')}
                          onChange={(e) => updateTag(def.field, e.target.value)}
                          placeholder={def.placeholder}
                          className="w-full p-2 bg-white border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      )}

                      {def.type === 'number' && (
                        <input
                          type="number"
                          value={String(currentValue || '')}
                          onChange={(e) => updateTag(def.field, e.target.value)}
                          placeholder={def.placeholder}
                          className="w-full p-2 bg-white border border-slate-300 rounded-md text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      )}

                      {def.type === 'select' && (
                        <select
                          value={String(currentValue || '')}
                          onChange={(e) => updateTag(def.field, e.target.value)}
                          className="w-full p-2 bg-white border border-slate-300 rounded-md text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          {def.field === 'rating' ? (
                            <>
                              <option value="None">None</option>
                              <option value="Clean">Clean</option>
                              <option value="Explicit">Explicit</option>
                            </>
                          ) : (
                            <>
                              <option value="0">0 (Standard Definition)</option>
                              <option value="1">1 (720p HD)</option>
                              <option value="2">2 (1080p Full HD)</option>
                            </>
                          )}
                        </select>
                      )}

                      {def.type === 'boolean' && (
                        <div className="pt-1">
                          <label className="inline-flex items-center gap-2 cursor-pointer bg-white px-3 py-1.5 rounded border border-slate-200 hover:bg-slate-50 transition-colors">
                            <input
                              type="checkbox"
                              checked={!!currentValue}
                              onChange={(e) => updateTag(def.field, e.target.checked)}
                              className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                            />
                            <span className="text-xs font-medium text-slate-700">
                              {!!currentValue ? 'Enabled' : 'Disabled'}
                            </span>
                          </label>
                        </div>
                      )}

                      <p className="text-[10px] text-slate-500 leading-snug pt-0.5">{def.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* CUSTOM USER ATOMS */}
          {activeTab === 'Custom' && (
            <div>
              <div className="pb-3 mb-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                    Custom Ad-Hoc Atoms
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Define advanced key-value pairs for custom reverse-DNS namespace.
                  </p>
                </div>

                <button
                  onClick={addCustomTag}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs font-medium transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Custom Tag
                </button>
              </div>

              {(!tags.customTags || tags.customTags.length === 0) ? (
                <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-lg">
                  <Layers className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs font-medium text-slate-600">No custom atoms specified</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {tags.customTags.map((ct, idx) => (
                    <div key={idx} className="flex flex-col sm:flex-row items-start sm:items-center gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
                      <span className="text-xs font-mono font-bold text-slate-400 shrink-0 w-6 text-center">#{idx + 1}</span>
                      
                      <div className="flex-1 w-full space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">Atom Name:</label>
                        <input
                          type="text"
                          value={ct.name}
                          onChange={(e) => updateCustomTag(idx, e.target.value, ct.value)}
                          placeholder="e.g. COMPILER_INFO"
                          className="w-full p-2 bg-white border border-slate-300 rounded text-xs font-mono text-slate-800 focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>

                      <div className="flex-1 w-full space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 block uppercase tracking-wider">Value:</label>
                        <input
                          type="text"
                          value={ct.value}
                          onChange={(e) => updateCustomTag(idx, ct.name, e.target.value)}
                          placeholder="Value string..."
                          className="w-full p-2 bg-white border border-slate-300 rounded text-xs text-slate-800 focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>

                      <button
                        onClick={() => removeCustomTag(idx)}
                        className="self-end sm:self-center p-2 text-slate-400 hover:text-red-500 rounded hover:bg-slate-200/50 mt-4 sm:mt-0"
                        title="Delete pair"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* LIVE INSPECTOR PREVIEW */}
          <div className="mt-8 pt-6 border-t border-slate-200 bg-slate-50/80 p-4 rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-indigo-600" />
                Live Injected Atoms Payload Map
              </span>
            </div>

            <div className="bg-slate-900 rounded-lg p-3 overflow-x-auto text-xs font-mono text-emerald-400 space-y-1">
              {/* Show artist array */}
              {tags.artist && tags.artist.length > 0 && tags.artist.some(a => a.trim()) && (
                <div className="flex gap-2">
                  <span className="text-slate-500 w-32 shrink-0 truncate">[©ART]</span>
                  <span className="text-indigo-300 font-semibold w-28 shrink-0 truncate">artist:</span>
                  <span className="text-white">[{tags.artist.filter(a => a.trim()).map(a => `"${a}"`).join(', ')}]</span>
                </div>
              )}
              
              {/* Show genre array */}
              {tags.genre && tags.genre.length > 0 && tags.genre.some(g => g.trim()) && (
                <div className="flex gap-2">
                  <span className="text-slate-500 w-32 shrink-0 truncate">[©gen]</span>
                  <span className="text-indigo-300 font-semibold w-28 shrink-0 truncate">genre:</span>
                  <span className="text-white">[{tags.genre.filter(g => g.trim()).map(g => `"${g}"`).join(', ')}]</span>
                </div>
              )}

              {/* Show front cover */}
              {tags.frontCoverImage && (
                <div className="flex gap-2 text-purple-400">
                  <span className="text-slate-500 w-32 shrink-0">[covr]</span>
                  <span className="text-purple-300 font-semibold w-28 shrink-0 truncate">front:</span>
                  <span className="text-white truncate">{tags.frontCoverImage}</span>
                </div>
              )}

              {/* Show back cover */}
              {tags.backCoverImage && (
                <div className="flex gap-2 text-purple-400">
                  <span className="text-slate-500 w-32 shrink-0">[covr]</span>
                  <span className="text-purple-300 font-semibold w-28 shrink-0 truncate">back:</span>
                  <span className="text-white truncate">{tags.backCoverImage}</span>
                </div>
              )}

              {/* Other tags */}
              {Object.entries(tags)
                .filter(([k]) => !['customTags', 'artist', 'genre', 'frontCoverImage', 'backCoverImage', 'coverArtImage'].includes(k))
                .map(([k, v]) => {
                if (v === '' || v === undefined || v === 'None' || v === '0' || v === false) return null;
                const def = TAG_DEFINITIONS.find(t => t.field === k);
                const atomStr = def?.atom || k;
                return (
                  <div key={k} className="flex gap-2">
                    <span className="text-slate-500 w-32 shrink-0 truncate">[{atomStr}]</span>
                    <span className="text-indigo-300 font-semibold w-28 shrink-0 truncate">{k}:</span>
                    <span className="text-white truncate">{String(v)}</span>
                  </div>
                );
              })}

              {tags.customTags && tags.customTags.map((ct, i) => (
                <div key={i} className="flex gap-2 text-amber-300">
                  <span className="text-slate-500 w-32 shrink-0">[----]</span>
                  <span className="text-amber-400 font-semibold w-28 shrink-0 truncate">{ct.name}:</span>
                  <span className="text-white truncate">{ct.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
