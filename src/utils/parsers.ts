import { MP4Tags } from '../types/tags';

/**
 * Recursively flattens a JSON/XML extracted object into key paths
 */
export function flattenExtractedFields(obj: any, prefix = ''): Record<string, any> {
  const result: Record<string, any> = {};

  if (obj === null || obj === undefined) {
    return result;
  }

  if (Array.isArray(obj)) {
    if (obj.every(item => typeof item === 'string' || typeof item === 'number')) {
      result[prefix ? prefix : 'array'] = obj.join(', ');
    } else {
      obj.forEach((item, index) => {
        const newKey = prefix ? `${prefix}[${index}]` : `[${index}]`;
        Object.assign(result, flattenExtractedFields(item, newKey));
      });
    }
  } else if (typeof obj === 'object') {
    for (const key of Object.keys(obj)) {
      if (key.startsWith('#')) continue;
      
      const val = obj[key];
      const newKey = prefix ? `${prefix}.${key}` : key;
      
      if (typeof val === 'object' && val !== null) {
        Object.assign(result, flattenExtractedFields(val, newKey));
      } else {
        result[newKey] = val;
      }
    }
  } else {
    result[prefix] = obj;
  }

  return result;
}

/**
 * Converts XML document nodes into a plain JS object
 */
export function parseXMLToObject(xmlString: string): Record<string, any> {
  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlString.trim(), 'text/xml');

  const errorNode = doc.querySelector('parsererror');
  if (errorNode) {
    throw new Error('XML parsing error: ' + errorNode.textContent);
  }

  function nodeToObj(node: Node): any {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.nodeValue?.trim();
    }

    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as Element;
      const childNodes = Array.from(el.childNodes).filter(
        n => n.nodeType === Node.ELEMENT_NODE || (n.nodeType === Node.TEXT_NODE && n.nodeValue?.trim() !== '')
      );

      if (childNodes.length === 0) {
        return '';
      }

      if (childNodes.length === 1 && childNodes[0].nodeType === Node.TEXT_NODE) {
        return childNodes[0].nodeValue?.trim();
      }

      const obj: Record<string, any> = {};
      
      for (let i = 0; i < el.attributes.length; i++) {
        const attr = el.attributes[i];
        obj[`@_${attr.name}`] = attr.value;
      }

      for (const child of childNodes) {
        if (child.nodeType === Node.ELEMENT_NODE) {
          const childName = (child as Element).tagName;
          const childVal = nodeToObj(child);

          if (obj[childName] !== undefined) {
            if (!Array.isArray(obj[childName])) {
              obj[childName] = [obj[childName]];
            }
            obj[childName].push(childVal);
          } else {
            obj[childName] = childVal;
          }
        }
      }

      return obj;
    }

    return null;
  }

  const root = doc.documentElement;
  const result: Record<string, any> = {};
  result[root.tagName] = nodeToObj(root);
  return result;
}

/**
 * Attempts fuzzy automatic matching between source keys and standard MP4 tag names
 */
export function autoSuggestMapping(sourceKeys: string[]): Array<{ sourceKey: string; targetTag: keyof MP4Tags | '' }> {
  const mappings: Array<{ sourceKey: string; targetTag: keyof MP4Tags | '' }> = [];

  const dictionary: Record<string, keyof MP4Tags> = {
    // Title mappings
    'title': 'title',
    'name': 'title',
    'track': 'title',
    'tracktitle': 'title',
    
    // Artist mappings
    'artist': 'artist',
    'performer': 'artist',
    'lead': 'artist',
    'lead_performer': 'artist',
    'author': 'artist',
    
    // Album mappings
    'album': 'album',
    'compilation': 'album',
    'collection': 'album',
    'record': 'album',
    
    // Genre mappings
    'genre': 'genre',
    'style': 'genre',
    'category': 'genre',
    'type': 'genre',
    
    // Composer mappings
    'composer': 'composer',
    'wrt': 'composer',
    'writer': 'composer',
    'musicby': 'composer',
    
    // Conductor mappings
    'conductor': 'conductor',
    'maestro': 'conductor',
    'director': 'conductor',
    
    // Copyright mappings
    'copyright': 'copyright',
    'cpy': 'copyright',
    'rights': 'copyright',
    
    // Year mappings
    'year': 'year',
    'yr': 'year',
    'release_year': 'year',
    
    // Date mappings
    'date': 'date',
    'releasedate': 'date',
    'released': 'date',
    'publishdate': 'date',
    
    // ReleaseTime mappings
    'releasetime': 'releaseTime',
    'timestamp': 'releaseTime',
    'publishtime': 'releaseTime',
    'release_time': 'releaseTime',
    
    // WWW/URL mappings
    'www': 'www',
    'url': 'www',
    'website': 'www',
    'link': 'www',
    'homepage': 'www',
    
    // Description mappings
    'description': 'description',
    'desc': 'description',
    'longdesc': 'description',
    'long_description': 'description',
    'full_description': 'description',
    'summary': 'description',
    'plot': 'description',
    'synopsis': 'description',
    
    // Podcast Description mappings
    'podcastdesc': 'podcastDesc',
    'podcast_description': 'podcastDesc',
    'short_description': 'podcastDesc',
    'brief': 'podcastDesc',
    
    // Cover art mappings
    'poster': 'coverArtImage',
    'cover': 'coverArtImage',
    'artwork': 'coverArtImage',
    'cover_image_file': 'coverArtImage',
    'image': 'coverArtImage',
    'thumbnail': 'coverArtImage'
  };

  for (const k of sourceKeys) {
    const cleanK = k.toLowerCase().replace(/[^a-z0-9]/g, '');
    let matched: keyof MP4Tags | '' = '';
    
    for (const [dictKey, tagKey] of Object.entries(dictionary)) {
      if (cleanK.includes(dictKey) || cleanK === dictKey) {
        matched = tagKey;
        if (cleanK === dictKey) {
          break;
        }
      }
    }
    
    mappings.push({
      sourceKey: k,
      targetTag: matched
    });
  }

  return mappings;
}

/**
 * Applies extracted and mapped values onto existing tags
 */
export function applyMappedFieldsToTags(
  currentTags: MP4Tags,
  extractedFields: Record<string, any>,
  mappings: Array<{ sourceKey: string; targetTag: string }>
): MP4Tags {
  const updatedTags = { ...currentTags };
  const newCustomTags = [...(updatedTags.customTags || [])];

  for (const mapObj of mappings) {
    if (!mapObj.targetTag) continue;
    
    const rawVal = extractedFields[mapObj.sourceKey];
    if (rawVal === undefined || rawVal === null) continue;
    
    const strVal = String(rawVal).trim();

    if (mapObj.targetTag.startsWith('CUSTOM:')) {
      const customName = mapObj.targetTag.replace('CUSTOM:', '');
      const existingIdx = newCustomTags.findIndex(c => c.name === customName);
      if (existingIdx >= 0) {
        newCustomTags[existingIdx].value = strVal;
      } else {
        newCustomTags.push({ name: customName, value: strVal });
      }
    } else {
      const key = mapObj.targetTag as keyof MP4Tags;
      if (key === 'podcast' || key === 'gapless') {
        (updatedTags as any)[key] = strVal === 'true' || strVal === '1' || strVal.toLowerCase() === 'yes';
      } else if (key === 'hdVideo') {
        if (strVal.includes('1080') || strVal === '2') updatedTags.hdVideo = '2';
        else if (strVal.includes('720') || strVal === '1') updatedTags.hdVideo = '1';
        else updatedTags.hdVideo = '0';
      } else if (key === 'rating') {
        if (strVal.toLowerCase().includes('explicit')) updatedTags.rating = 'Explicit';
        else if (strVal.toLowerCase().includes('clean')) updatedTags.rating = 'Clean';
        else updatedTags.rating = 'None';
      } else if (key !== 'customTags') {
        (updatedTags as any)[key] = strVal;
      }
    }
  }

  updatedTags.customTags = newCustomTags;
  return updatedTags;
}
