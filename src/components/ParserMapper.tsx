import React, { useState, useEffect, startTransition } from 'react';
import { WorkingFile } from '../types/tags';
import { TAG_DEFINITIONS } from '../utils/tagOptions';
import { autoSuggestMapping, applyMappedFieldsToTags } from '../utils/parsers';
import { Sparkles, ArrowRight, Check, AlertCircle } from 'lucide-react';

interface ParserMapperProps {
  extractedFields: Record<string, any>;
  files: WorkingFile[];
  setFiles: React.Dispatch<React.SetStateAction<WorkingFile[]>>;
  selectedFileId: string;
}

export const ParserMapper: React.FC<ParserMapperProps> = ({
  extractedFields,
  files,
  setFiles,
  selectedFileId
}) => {
  const [mappings, setMappings] = useState<Array<{ sourceKey: string; targetTag: string }>>([]);
  const [customAtomNames, setCustomAtomNames] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'unused'>('all');

  const keys = Object.keys(extractedFields);

  useEffect(() => {
    if (keys.length === 0) {
      setMappings([]);
      return;
    }

    const suggested = autoSuggestMapping(keys);
    setMappings(suggested.map(s => ({
      sourceKey: s.sourceKey,
      targetTag: s.targetTag || ''
    })));
  }, [extractedFields]);

  const handleTargetChange = (sourceKey: string, newTarget: string) => {
    setMappings(prev => prev.map(m => m.sourceKey === sourceKey ? { ...m, targetTag: newTarget } : m));
  };

  const handleCustomAtomChange = (sourceKey: string, name: string) => {
    setCustomAtomNames(prev => ({ ...prev, [sourceKey]: name }));
    if (name.trim()) {
      handleTargetChange(sourceKey, 'CUSTOM:' + name.trim());
    } else {
      handleTargetChange(sourceKey, '');
    }
  };

  const triggerFuzzyMatch = () => {
    startTransition(() => {
      const suggested = autoSuggestMapping(keys);
      setMappings(suggested.map(s => ({
        sourceKey: s.sourceKey,
        targetTag: s.targetTag || ''
      })));
      setSuccessMessage('Auto-suggested field correlations based on semantic heuristics!');
      setTimeout(() => setSuccessMessage(''), 4000);
    });
  };

  const applyToSelected = () => {
    if (!selectedFileId) {
      alert('Please select an MP4 file in the workspace first!');
      return;
    }

    setFiles(prev => prev.map(f => {
      if (f.id === selectedFileId) {
        return {
          ...f,
          tags: applyMappedFieldsToTags(f.tags, extractedFields, mappings)
        };
      }
      return f;
    }));

    const selectedName = files.find(f => f.id === selectedFileId)?.name || 'file';
    setSuccessMessage(`Successfully populated parsed fields into ${selectedName}! Scroll down to review/correct.`);
    setTimeout(() => setSuccessMessage(''), 5000);
  };

  const applyToAll = () => {
    if (files.length === 0) {
      alert('No MP4 files available to apply tags to.');
      return;
    }

    setFiles(prev => prev.map(f => ({
      ...f,
      tags: applyMappedFieldsToTags(f.tags, extractedFields, mappings)
    })));

    setSuccessMessage(`Successfully batch populated extracted fields across all ${files.length} MP4 files!`);
    setTimeout(() => setSuccessMessage(''), 5000);
  };

  if (keys.length === 0) {
    return null;
  }

  const activeMatchesCount = mappings.filter(m => m.targetTag !== '').length;
  const unusedMatchesCount = keys.length - activeMatchesCount;

  // Filter keys according to the selected view mode
  const filteredKeys = keys.filter(key => {
    if (filterMode === 'all') return true;
    const map = mappings.find(m => m.sourceKey === key);
    return !map || map.targetTag === '';
  });

  return (
    <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-xl shadow-md p-6 mt-8">
      
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 mb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs uppercase tracking-wider">
            <Sparkles className="w-4 h-4 animate-pulse" />
            <span>Intelligent Metadata Parsing Engine</span>
          </div>
          <h2 className="text-xl font-bold text-white mt-1">Extracted Source Field Correlation</h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Map any parsed JSON/XML key onto your required MP4 tag fields. Unused keys are highlighted in red.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Unused Field Filter Toggle */}
          <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800 mr-2">
            <button
              onClick={() => setFilterMode('all')}
              className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                filterMode === 'all'
                  ? 'bg-slate-800 text-white shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All Fields ({keys.length})
            </button>
            <button
              onClick={() => setFilterMode('unused')}
              className={`px-3 py-1 rounded text-xs font-medium transition-all flex items-center gap-1.5 ${
                filterMode === 'unused'
                  ? 'bg-red-950/40 text-red-400 border border-red-900/60 shadow-xs'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Unused Fields ({unusedMatchesCount})</span>
            </button>
          </div>

          <button
            onClick={triggerFuzzyMatch}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 rounded-lg text-xs font-medium transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Auto Suggest Correlation
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-200 px-4 py-2.5 rounded-lg mb-4 text-xs flex items-center gap-2 animate-fade-in">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Warnings & Stats Banner */}
      {unusedMatchesCount > 0 && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-200 px-4 py-3 rounded-lg mb-4 text-xs flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">⚠️ Unmapped Fields Warning:</span> {unusedMatchesCount} fields from your uploaded JSON/XML file are not being used in any MP4 tag. 
            They are highlighted below in <span className="text-red-400 font-bold underline decoration-wavy">red/orange warning labels</span>. Map them to standard or custom tags to ensure all information is successfully written.
          </div>
        </div>
      )}

      {/* Grid Table of extracted items */}
      <div className="bg-slate-950/50 rounded-lg border border-slate-800 overflow-hidden max-h-96 overflow-y-auto mb-4">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="bg-slate-900/90 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800 sticky top-0 backdrop-blur-xs">
            <tr>
              <th className="p-3 font-medium">JSON / XML Key Path</th>
              <th className="p-3 font-medium">Extracted Value Preview</th>
              <th className="p-3 font-medium text-center w-8"></th>
              <th className="p-3 font-medium">Target MP4 Tag Destination</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-mono">
            {filteredKeys.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-slate-500 italic">
                  No fields match the active filter criteria.
                </td>
              </tr>
            ) : (
              filteredKeys.map((key) => {
                const val = extractedFields[key];
                const strVal = String(val);
                const isLong = strVal.length > 70;
                const currentMap = mappings.find(m => m.sourceKey === key);
                const targetVal = currentMap?.targetTag || '';
                const isCustom = targetVal.startsWith('CUSTOM:');
                const isUnused = targetVal === '';
                
                return (
                  <tr 
                    key={key} 
                    className={`transition-colors group ${
                      isUnused 
                        ? 'bg-red-500/5 hover:bg-red-500/10 border-l-4 border-red-500/60' 
                        : 'hover:bg-slate-800/30'
                    }`}
                  >
                    {/* Key */}
                    <td className={`p-3 font-semibold align-top max-w-[200px] truncate ${
                      isUnused ? 'text-red-400 font-bold' : 'text-indigo-300'
                    }`} title={key}>
                      <div className="flex items-center gap-1.5">
                        {isUnused && <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />}
                        <span>{key}</span>
                      </div>
                    </td>

                    {/* Value */}
                    <td className="p-3 text-slate-300 align-top max-w-[300px]">
                      <div className="max-h-16 overflow-y-auto pr-1 whitespace-pre-wrap font-sans text-[11px] leading-relaxed">
                        {isLong ? strVal.substring(0, 140) + '...' : strVal}
                      </div>
                      <span className="text-[9px] text-slate-500 block mt-1">
                        Type: {Array.isArray(val) ? 'Array' : typeof val}
                      </span>
                    </td>

                    {/* Arrow indicator */}
                    <td className="p-3 text-center align-top text-slate-600 group-hover:text-emerald-400 transition-colors">
                      <ArrowRight className="w-3.5 h-3.5 mx-auto mt-1" />
                    </td>

                    {/* Target Mapper Dropdown */}
                    <td className="p-3 align-top font-sans">
                      <div className="space-y-2 max-w-md">
                        <div className="relative">
                          <select
                            value={isCustom ? 'CUSTOM_OPTION' : targetVal}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val === 'CUSTOM_OPTION') {
                                const currentCust = customAtomNames[key] || key.replace(/[^a-zA-Z0-9]/g, '');
                                handleTargetChange(key, 'CUSTOM:' + currentCust);
                              } else {
                                handleTargetChange(key, val);
                              }
                            }}
                            className={`w-full p-2 bg-slate-900 border rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-colors ${
                              targetVal 
                                ? 'border-emerald-500/50 text-emerald-300 bg-emerald-950/20 font-medium' 
                                : 'border-red-900/50 text-red-400 bg-red-950/20'
                            }`}
                          >
                            <option value="">⚠️ [UNUSED] -- Map to Tag --</option>
                            
                            <optgroup label="★ Required Tags">
                              {TAG_DEFINITIONS.filter(t => t.category === 'Required').map(t => (
                                <option key={t.field} value={t.field}>
                                  {t.label} ({t.atom})
                                </option>
                              ))}
                            </optgroup>

                            <optgroup label="Extended Tags">
                              {TAG_DEFINITIONS.filter(t => t.category === 'Extended').map(t => (
                                <option key={t.field} value={t.field}>
                                  {t.label} ({t.atom})
                                </option>
                              ))}
                            </optgroup>

                            <optgroup label="Advanced Tags">
                              {TAG_DEFINITIONS.filter(t => t.category === 'Advanced').map(t => (
                                <option key={t.field} value={t.field}>
                                  {t.label} ({t.atom})
                                </option>
                              ))}
                            </optgroup>

                            <optgroup label="Custom Key Override">
                              <option value="CUSTOM_OPTION">Create Custom iTunes Named Atom...</option>
                            </optgroup>
                          </select>
                        </div>

                        {/* If custom option selected, show text box */}
                        {isCustom && (
                          <div className="flex items-center gap-2 pt-1 animate-fade-in">
                            <span className="text-[10px] text-slate-400 shrink-0 font-mono">Atom Name:</span>
                            <input
                              type="text"
                              value={targetVal.replace('CUSTOM:', '')}
                              onChange={(e) => handleCustomAtomChange(key, e.target.value)}
                              placeholder="e.g. USER_DEFINED_INFO"
                              className="flex-1 bg-slate-950 border border-indigo-500/50 text-indigo-300 px-2 py-1 rounded text-xs font-mono focus:outline-none"
                            />
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Action panel */}
      <div className="bg-slate-950/80 p-4 rounded-lg border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            Found <b>{keys.length}</b> total keys. <b>{activeMatchesCount}</b> currently assigned, <b>{unusedMatchesCount}</b> unused source fields.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
          <button
            onClick={applyToSelected}
            className="flex-1 sm:flex-none px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            Apply to Selected File
          </button>

          <button
            onClick={applyToAll}
            className="flex-1 sm:flex-none px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            Batch Apply to All Files
          </button>
        </div>
      </div>
    </div>
  );
};
