import { MP4Tags } from '../types/tags';

/**
 * Sanitizes a string for safe use in file and folder names across Windows/macOS/Linux.
 */
export function sanitizeFileName(name: string): string {
  if (!name) return '';
  return name
    .replace(/[<>:"/\\|?*]+/g, '_')
    .replace(/[\s\t\n\r]+/g, ' ')
    .trim();
}

/**
 * Parses placeholder template and replaces with actual MP4 tag metadata.
 * Supports:
 * <metadata.TITLE>, <md.TITLE>, <TITLE>, {TITLE}
 * <metadata.YEAR>, <md.YEAR>, <YEAR>, {YEAR}
 * <metadata.ARTIST>, <md.ARTIST>, <ARTIST[0]>, <metadata.ARTIST[1-4]>
 * <metadata.GENRE>, <metadata.ALBUM>, <metadata.DATE>, <metadata.RELEASETIME>
 * 
 * Also supports a character cap, dropping low priority fields if they don't fit, and final truncation.
 */
export function applyRenamingTemplate(
  template: string,
  tags: MP4Tags,
  originalName: string,
  originalExtension?: string,
  charCap?: number,
  lowPriorityFields: string[] = []
): string {
  if (!template || !template.trim()) {
    return originalName;
  }

  const getArrayVal = (arr: string[] | undefined, modifier?: string): string => {
    if (!arr || arr.length === 0) return '';
    const clean = arr.filter(a => Boolean(a && a.trim()));
    if (clean.length === 0) return '';

    if (!modifier) {
      return clean.join(', ');
    }

    const matchSingle = modifier.match(/^\[(\d+)\]$/);
    if (matchSingle) {
      const idx = parseInt(matchSingle[1], 10);
      const actualIdx = idx === 0 ? 0 : idx - 1;
      return clean[actualIdx] || clean[0] || '';
    }

    const matchRange = modifier.match(/^\[(\d+)-(\d+)\]$/);
    if (matchRange) {
      const start = parseInt(matchRange[1], 10);
      const end = parseInt(matchRange[2], 10);
      const actualStart = Math.max(0, start === 0 ? 0 : start - 1);
      const actualEnd = Math.max(1, end);
      return clean.slice(actualStart, actualEnd).join(', ');
    }

    return clean.join(', ');
  };

  // Helper to evaluate a template given a set of active fields
  const evaluate = (activeTemplate: string, droppedFields: Set<string>): string => {
    const regex = /(?:<|\{)(?:metadata\.|md\.)?([A-Z0-9_]+)(\[[0-9-]+\])?(?:>|\})/gi;
    return activeTemplate.replace(regex, (fullMatch, fieldName, modifier) => {
      const key = fieldName.toLowerCase();
      
      // If this field has been dropped to fit the cap, return empty
      if (droppedFields.has(key)) {
        return '';
      }

      if (key === 'title') return sanitizeFileName(tags.title) || 'Untitled';
      if (key === 'year') return sanitizeFileName(tags.year || (tags.date ? tags.date.substring(0, 4) : ''));
      if (key === 'date') return sanitizeFileName(tags.date || tags.year || '');
      if (key === 'releasetime') return sanitizeFileName(tags.releaseTime || '');
      if (key === 'album') return sanitizeFileName(tags.album || 'Single');
      if (key === 'artist') return sanitizeFileName(getArrayVal(tags.artist, modifier)) || 'Unknown Artist';
      if (key === 'genre') return sanitizeFileName(getArrayVal(tags.genre, modifier)) || 'Genre';
      if (key === 'composer') return sanitizeFileName(tags.composer || '');
      if (key === 'conductor') return sanitizeFileName(tags.conductor || '');
      if (key === 'copyright') return sanitizeFileName(tags.copyright || '');
      if (key === 'www' || key === 'url') return sanitizeFileName(tags.www || '');
      if (key === 'comment') return sanitizeFileName(tags.comment || '');
      if (key === 'tracknumber' || key === 'track') return sanitizeFileName(tags.trackNumber || '');
      if (key === 'discnumber' || key === 'disc') return sanitizeFileName(tags.discNumber || '');

      return fullMatch;
    });
  };

  // 1. Initial full evaluation
  let currentResult = evaluate(template, new Set());
  
  // Clean up duplicate spaces or dangling delimiters like " - ()" or " - " or " ()"
  const cleanFormat = (str: string): string => {
    return str
      .replace(/\s+/g, ' ')
      .replace(/\s*-\s*-\s*/g, ' - ')
      .replace(/\(\s*\)/g, '')
      .replace(/\[\s*\]/g, '')
      .replace(/\{\s*\}/g, '')
      .replace(/^\s*-\s*/, '')
      .replace(/\s*-\s*$/, '')
      .trim();
  };

  currentResult = cleanFormat(currentResult);

  // 2. If length exceeds cap and we have low priority fields to drop, drop them sequentially
  if (charCap && charCap > 0 && currentResult.length > charCap) {
    const dropped = new Set<string>();
    
    for (const field of lowPriorityFields) {
      dropped.add(field.toLowerCase());
      const tempResult = cleanFormat(evaluate(template, dropped));
      if (tempResult.length <= charCap) {
        currentResult = tempResult;
        break;
      }
      currentResult = tempResult;
    }
  }

  // 3. If it still exceeds the cap, do a hard truncation
  if (charCap && charCap > 0 && currentResult.length > charCap) {
    currentResult = currentResult.substring(0, charCap).trim();
  }

  // 4. Attach original extension if it's a file name
  if (originalExtension) {
    const cleanExt = originalExtension.startsWith('.') ? originalExtension : `.${originalExtension}`;
    if (!currentResult.toLowerCase().endsWith(cleanExt.toLowerCase())) {
      // Ensure total length with extension fits the cap if possible
      if (charCap && charCap > 0 && currentResult.length + cleanExt.length > charCap) {
        const allowedLength = Math.max(1, charCap - cleanExt.length);
        currentResult = currentResult.substring(0, allowedLength).trim() + cleanExt;
      } else {
        currentResult += cleanExt;
      }
    }
  }

  return sanitizeFileName(currentResult) || originalName;
}

export const DEMO_RENAMING_TEMPLATES = [
  { label: 'Movie Title & Year', folderTemplate: '<metadata.TITLE> (<md.YEAR>)', fileTemplate: '<metadata.TITLE> (<md.YEAR>)' },
  { label: 'Artist & Title & Year', folderTemplate: '<metadata.ARTIST[1]> - <metadata.TITLE> (<md.YEAR>)', fileTemplate: '<metadata.ARTIST[1]> - <metadata.TITLE> (<md.YEAR>)' },
  { label: 'Multiple Artists & Title', folderTemplate: '<metadata.ARTIST[1-4]> - <metadata.TITLE>', fileTemplate: '<metadata.ARTIST[1-4]> - <metadata.TITLE>' },
  { label: 'Album Folder / Track Title', folderTemplate: '<metadata.ALBUM> (<md.YEAR>)', fileTemplate: '<metadata.TITLE>' },
  { label: 'Podcast Series & Date', folderTemplate: '<metadata.GENRE[1]> - <metadata.TITLE>', fileTemplate: '<metadata.TITLE> - <md.DATE>' }
];
