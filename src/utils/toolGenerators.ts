import { WorkingFile } from '../types/tags';

function escapeStr(str: string): string {
  if (!str) return '';
  return '"' + str.replace(/"/g, '\\"') + '"';
}

function escapeArr(arr: string[]): string {
  if (!arr || arr.length === 0) return '';
  return escapeStr(arr.join(', '));
}

export function generateAtomicParsleyCommand(file: WorkingFile): string {
  const t = file.tags;
  const parts: string[] = [`AtomicParsley "${file.name}"`];

  // Required tags
  if (t.title) parts.push(`--title ${escapeStr(t.title)}`);
  
  // Multiple artists - each gets its own flag
  if (t.artist && t.artist.length > 0) {
    t.artist.forEach(a => {
      if (a.trim()) parts.push(`--artist ${escapeStr(a.trim())}`);
    });
  }
  
  if (t.album) parts.push(`--album ${escapeStr(t.album)}`);
  
  // Multiple genres - each gets its own flag
  if (t.genre && t.genre.length > 0) {
    t.genre.forEach(g => {
      if (g.trim()) parts.push(`--genre ${escapeStr(g.trim())}`);
    });
  }
  
  if (t.composer) parts.push(`--composer ${escapeStr(t.composer)}`);
  if (t.copyright) parts.push(`--copyright ${escapeStr(t.copyright)}`);
  if (t.year) parts.push(`--year ${escapeStr(t.year)}`);
  if (t.date) parts.push(`--year ${escapeStr(t.date)}`);
  if (t.www) parts.push(`--rDNSatom ${escapeStr(t.www)} name=URL domain=com.apple.iTunes`);
  if (t.description) parts.push(`--longdesc ${escapeStr(t.description)}`);
  if (t.podcastDesc) parts.push(`--description ${escapeStr(t.podcastDesc)}`);
  if (t.releaseTime) parts.push(`--rDNSatom ${escapeStr(t.releaseTime)} name=RELEASETIME domain=com.apple.iTunes`);
  if (t.conductor) parts.push(`--rDNSatom ${escapeStr(t.conductor)} name=CONDUCTOR domain=com.apple.iTunes`);
  
  // Extended tags
  if (t.albumArtist) parts.push(`--albumArtist ${escapeStr(t.albumArtist)}`);
  if (t.trackNumber) parts.push(`--tracknum ${escapeStr(t.trackNumber)}`);
  if (t.discNumber) parts.push(`--disk ${escapeStr(t.discNumber)}`);
  if (t.comment) parts.push(`--comment ${escapeStr(t.comment)}`);
  if (t.showName) parts.push(`--TVShowName ${escapeStr(t.showName)}`);
  if (t.episodeTitle) parts.push(`--TVEpisode ${escapeStr(t.episodeTitle)}`);
  if (t.seasonNumber) parts.push(`--TVSeasonNum ${escapeStr(t.seasonNumber)}`);
  if (t.episodeNumber) parts.push(`--TVEpisodeNum ${escapeStr(t.episodeNumber)}`);
  if (t.network) parts.push(`--TVNetwork ${escapeStr(t.network)}`);
  if (t.synopsis) parts.push(`--description ${escapeStr(t.synopsis)}`);
  if (t.cast) parts.push(`--cast ${escapeStr(t.cast)}`);
  if (t.directors) parts.push(`--directors ${escapeStr(t.directors)}`);
  if (t.producers) parts.push(`--producers ${escapeStr(t.producers)}`);
  if (t.encoder) parts.push(`--encodingTool ${escapeStr(t.encoder)}`);
  if (t.grouping) parts.push(`--grouping ${escapeStr(t.grouping)}`);

  // Advanced tags
  if (t.sortTitle) parts.push(`--sortOrder name ${escapeStr(t.sortTitle)}`);
  if (t.sortArtist) parts.push(`--sortOrder artist ${escapeStr(t.sortArtist)}`);
  if (t.sortAlbum) parts.push(`--sortOrder album ${escapeStr(t.sortAlbum)}`);
  if (t.bpm) parts.push(`--bpm ${escapeStr(t.bpm)}`);
  if (t.rating !== 'None') parts.push(`--advisory ${escapeStr(t.rating.toLowerCase())}`);
  if (t.podcast) parts.push(`--podcastFlag true`);
  if (t.podcastUrl) parts.push(`--podcastURL ${escapeStr(t.podcastUrl)}`);
  if (t.gapless) parts.push(`--gapless true`);
  if (t.hdVideo !== '0') parts.push(`--hdvideo ${t.hdVideo}`);

  // Cover Art - Front and Back
  if (t.frontCoverImage) {
    parts.push(`--artwork ${escapeStr(t.frontCoverImage)}`);
  }
  if (t.backCoverImage) {
    parts.push(`--artwork ${escapeStr(t.backCoverImage)}`);
  }
  // Legacy fallback
  if (!t.frontCoverImage && !t.backCoverImage && t.coverArtImage) {
    parts.push(`--artwork ${escapeStr(t.coverArtImage)}`);
  }

  // Custom atoms
  if (t.customTags && t.customTags.length > 0) {
    t.customTags.forEach(ct => {
      if (ct.name && ct.value) {
        parts.push(`--rDNSatom ${escapeStr(ct.value)} name=${escapeStr(ct.name)} domain=com.apple.iTunes`);
      }
    });
  }

  parts.push('--overWrite');
  return parts.join(' ');
}

export function generateFFmpegCommand(file: WorkingFile): string {
  const t = file.tags;
  const parts: string[] = [`ffmpeg -y -i "${file.name}"`];

  // Front cover as primary artwork
  if (t.frontCoverImage) {
    parts.push(`-i "${t.frontCoverImage}" -map 0 -map 1 -c copy -disposition:v:1 attached_pic`);
  } else if (t.coverArtImage) {
    parts.push(`-i "${t.coverArtImage}" -map 0 -map 1 -c copy -disposition:v:1 attached_pic`);
  } else {
    parts.push(`-c copy`);
  }

  // Required tags
  if (t.title) parts.push(`-metadata title=${escapeStr(t.title)}`);
  
  // Multiple artists
  if (t.artist && t.artist.length > 0) {
    parts.push(`-metadata artist=${escapeArr(t.artist)}`);
  }
  
  if (t.album) parts.push(`-metadata album=${escapeStr(t.album)}`);
  
  // Multiple genres
  if (t.genre && t.genre.length > 0) {
    parts.push(`-metadata genre=${escapeArr(t.genre)}`);
  }
  
  if (t.composer) parts.push(`-metadata composer=${escapeStr(t.composer)}`);
  if (t.copyright) parts.push(`-metadata copyright=${escapeStr(t.copyright)}`);
  if (t.year) parts.push(`-metadata date=${escapeStr(t.year)}`);
  if (t.date) parts.push(`-metadata creation_time=${escapeStr(t.date)}`);
  if (t.www) parts.push(`-metadata purl=${escapeStr(t.www)}`);
  if (t.description) parts.push(`-metadata description=${escapeStr(t.description)}`);
  if (t.podcastDesc) parts.push(`-metadata synopsis=${escapeStr(t.podcastDesc)}`);
  if (t.releaseTime) parts.push(`-metadata RELEASETIME=${escapeStr(t.releaseTime)}`);
  if (t.conductor) parts.push(`-metadata CONDUCTOR=${escapeStr(t.conductor)}`);

  // Extended tags
  if (t.albumArtist) parts.push(`-metadata album_artist=${escapeStr(t.albumArtist)}`);
  if (t.trackNumber) parts.push(`-metadata track=${escapeStr(t.trackNumber)}`);
  if (t.discNumber) parts.push(`-metadata disc=${escapeStr(t.discNumber)}`);
  if (t.comment) parts.push(`-metadata comment=${escapeStr(t.comment)}`);
  if (t.showName) parts.push(`-metadata show=${escapeStr(t.showName)}`);
  if (t.encoder) parts.push(`-metadata encoder=${escapeStr(t.encoder)}`);

  // Back cover note
  if (t.backCoverImage) {
    parts.push(`-metadata BACK_COVER=${escapeStr(t.backCoverImage)}`);
  }

  // Custom tags
  if (t.customTags && t.customTags.length > 0) {
    t.customTags.forEach(ct => {
      if (ct.name && ct.value) {
        parts.push(`-metadata ${ct.name}=${escapeStr(ct.value)}`);
      }
    });
  }

  const extIdx = file.name.lastIndexOf('.');
  const base = extIdx > 0 ? file.name.substring(0, extIdx) : file.name;
  const ext = extIdx > 0 ? file.name.substring(extIdx) : '.mp4';
  
  parts.push(`"${base}_tagged${ext}"`);
  return parts.join(' ');
}

export function generateExifToolCommand(file: WorkingFile): string {
  const t = file.tags;
  const parts: string[] = [`exiftool`];

  if (t.title) parts.push(`-Title=${escapeStr(t.title)}`);
  
  // Multiple artists
  if (t.artist && t.artist.length > 0) {
    parts.push(`-Artist=${escapeArr(t.artist)}`);
  }
  
  if (t.album) parts.push(`-Album=${escapeStr(t.album)}`);
  
  // Multiple genres
  if (t.genre && t.genre.length > 0) {
    parts.push(`-Genre=${escapeArr(t.genre)}`);
  }
  
  if (t.composer) parts.push(`-Composer=${escapeStr(t.composer)}`);
  if (t.copyright) parts.push(`-Copyright=${escapeStr(t.copyright)}`);
  if (t.year) parts.push(`-Year=${escapeStr(t.year)}`);
  if (t.date) parts.push(`-CreateDate=${escapeStr(t.date)}`);
  if (t.www) parts.push(`-URL=${escapeStr(t.www)}`);
  if (t.description) parts.push(`-Description=${escapeStr(t.description)}`);
  if (t.comment) parts.push(`-Comment=${escapeStr(t.comment)}`);
  if (t.trackNumber) parts.push(`-TrackNumber=${escapeStr(t.trackNumber)}`);

  // Front cover
  if (t.frontCoverImage) {
    parts.push(`-CoverArt<="${t.frontCoverImage}"`);
  } else if (t.coverArtImage) {
    parts.push(`-CoverArt<="${t.coverArtImage}"`);
  }

  parts.push(`"${file.name}"`);
  return parts.join(' ');
}

export function generateMP4BoxCommand(file: WorkingFile): string {
  const t = file.tags;
  const parts: string[] = [`MP4Box`];
  const tags: string[] = [];

  if (t.title) tags.push(`title=${t.title.replace(/:/g, '-')}`);
  
  // Multiple artists
  if (t.artist && t.artist.length > 0) {
    tags.push(`artist=${t.artist.join(', ').replace(/:/g, '-')}`);
  }
  
  if (t.album) tags.push(`album=${t.album.replace(/:/g, '-')}`);
  
  // Multiple genres
  if (t.genre && t.genre.length > 0) {
    tags.push(`genre=${t.genre.join(', ').replace(/:/g, '-')}`);
  }
  
  if (t.year) tags.push(`year=${t.year.replace(/:/g, '-')}`);
  if (t.comment) tags.push(`comment=${t.comment.replace(/:/g, '-')}`);

  if (tags.length > 0) {
    parts.push(`-itags "${tags.join(':')}"`);
  }

  // Front cover
  if (t.frontCoverImage) {
    parts.push(`-add-image "${t.frontCoverImage}"`);
  } else if (t.coverArtImage) {
    parts.push(`-add-image "${t.coverArtImage}"`);
  }

  parts.push(`"${file.name}"`);
  return parts.join(' ');
}

export function generateBatchScript(files: WorkingFile[], tool: 'atomicparsley' | 'ffmpeg' | 'exiftool' | 'mp4box'): string {
  const lines: string[] = [
    '#!/usr/bin/env bash',
    '# MP4 MetaMaster Pro - Batch Tagging Script',
    '# Generated: ' + new Date().toISOString(),
    '# Tool: ' + tool.toUpperCase(),
    '# Make sure the required command line tool is installed in your PATH.',
    '',
    'set -e  # Exit on error',
    ''
  ];

  files.forEach((f, idx) => {
    lines.push(`# File ${idx + 1} of ${files.length}: ${f.name}`);
    if (tool === 'atomicparsley') lines.push(generateAtomicParsleyCommand(f));
    else if (tool === 'ffmpeg') lines.push(generateFFmpegCommand(f));
    else if (tool === 'exiftool') lines.push(generateExifToolCommand(f));
    else if (tool === 'mp4box') lines.push(generateMP4BoxCommand(f));
    lines.push(`echo "✓ Processed: ${f.name}"`);
    lines.push('');
  });

  lines.push('echo "═══════════════════════════════════════════════════"');
  lines.push('echo "  Batch processing finished successfully!"');
  lines.push('echo "  Files processed: ' + files.length + '"');
  lines.push('echo "═══════════════════════════════════════════════════"');
  return lines.join('\n');
}
