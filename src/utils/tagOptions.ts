import { MP4Tags } from '../types/tags';

export interface TagDefinition {
  field: keyof MP4Tags;
  label: string;
  atom: string;
  placeholder: string;
  description: string;
  category: 'Required' | 'Extended' | 'Advanced';
  type: 'text' | 'number' | 'select' | 'boolean' | 'textarea' | 'array';
}

export const TAG_DEFINITIONS: TagDefinition[] = [
  // REQUIRED TAGS (User Specified)
  { field: 'title', label: 'TITLE', atom: '©nam', placeholder: 'e.g., Symphony No. 5 in C Minor', description: 'The title of the track, video, or media content.', category: 'Required', type: 'text' },
  { field: 'artist', label: 'ARTIST', atom: '©ART', placeholder: 'e.g., Ludwig van Beethoven', description: 'Primary artist(s) or performer(s). Multiple values supported.', category: 'Required', type: 'array' },
  { field: 'album', label: 'ALBUM', atom: '©alb', placeholder: 'e.g., Greatest Classical Works', description: 'Album or collection name this content belongs to.', category: 'Required', type: 'text' },
  { field: 'genre', label: 'GENRE', atom: '©gen', placeholder: 'e.g., Classical, Rock, Podcast', description: 'Genre(s) or category classification. Multiple values supported.', category: 'Required', type: 'array' },
  { field: 'composer', label: 'COMPOSER', atom: '©wrt', placeholder: 'e.g., Beethoven', description: 'Composer or writer of the work.', category: 'Required', type: 'text' },
  { field: 'conductor', label: 'CONDUCTOR', atom: '----:com.apple.iTunes:CONDUCTOR', placeholder: 'e.g., Herbert von Karajan', description: 'Conductor or musical director.', category: 'Required', type: 'text' },
  { field: 'copyright', label: 'COPYRIGHT', atom: '©cpy', placeholder: 'e.g., © 2024 Record Label Inc.', description: 'Copyright ownership notice.', category: 'Required', type: 'text' },
  { field: 'year', label: 'YEAR', atom: '©day', placeholder: 'e.g., 2024', description: 'Year of release or creation.', category: 'Required', type: 'text' },
  { field: 'date', label: 'DATE', atom: '©day', placeholder: 'e.g., 2024-03-15', description: 'Full release date (ISO format preferred).', category: 'Required', type: 'text' },
  { field: 'releaseTime', label: 'RELEASETIME', atom: '----:com.apple.iTunes:RELEASETIME', placeholder: 'e.g., 2024-03-15T00:00:00Z', description: 'Exact release timestamp with timezone.', category: 'Required', type: 'text' },
  { field: 'www', label: 'WWW', atom: '©url', placeholder: 'e.g., https://www.example.com', description: 'Website URL associated with the content.', category: 'Required', type: 'text' },
  { field: 'description', label: 'DESCRIPTION', atom: 'ldesc', placeholder: 'e.g., A masterful orchestral composition featuring...', description: 'Detailed long description of the content.', category: 'Required', type: 'textarea' },
  { field: 'podcastDesc', label: 'PODCASTDESC', atom: 'desc', placeholder: 'e.g., In this episode we explore...', description: 'Short podcast or episode description.', category: 'Required', type: 'textarea' },

  // EXTENDED TAGS
  { field: 'albumArtist', label: 'Album Artist', atom: 'aART', placeholder: 'e.g., Various Artists', description: 'Overall artist for the entire album/collection.', category: 'Extended', type: 'text' },
  { field: 'trackNumber', label: 'Track Number', atom: 'trkn', placeholder: 'e.g., 1/12', description: 'Track order and optional total (x/y format).', category: 'Extended', type: 'text' },
  { field: 'discNumber', label: 'Disc Number', atom: 'disk', placeholder: 'e.g., 1/2', description: 'Disc number and optional total.', category: 'Extended', type: 'text' },
  { field: 'comment', label: 'Comment', atom: '©cmt', placeholder: 'e.g., Remastered 2024 edition', description: 'Additional comments or notes.', category: 'Extended', type: 'text' },
  { field: 'showName', label: 'TV Show Name', atom: 'tvsh', placeholder: 'e.g., Music Legends', description: 'Television series name if applicable.', category: 'Extended', type: 'text' },
  { field: 'episodeTitle', label: 'Episode Title', atom: 'tven', placeholder: 'e.g., The Beethoven Episode', description: 'Specific episode title.', category: 'Extended', type: 'text' },
  { field: 'seasonNumber', label: 'Season', atom: 'tvsn', placeholder: 'e.g., 1', description: 'Season number for series content.', category: 'Extended', type: 'text' },
  { field: 'episodeNumber', label: 'Episode', atom: 'tves', placeholder: 'e.g., 5', description: 'Episode number within season.', category: 'Extended', type: 'text' },
  { field: 'network', label: 'Network', atom: 'tvnn', placeholder: 'e.g., PBS', description: 'Broadcasting network or platform.', category: 'Extended', type: 'text' },
  { field: 'synopsis', label: 'Synopsis', atom: 'desc', placeholder: 'e.g., A brief summary...', description: 'Short summary for display.', category: 'Extended', type: 'text' },
  { field: 'cast', label: 'Cast', atom: 'cast', placeholder: 'e.g., Actor 1, Actor 2', description: 'Cast members (comma separated).', category: 'Extended', type: 'text' },
  { field: 'directors', label: 'Directors', atom: '©dir', placeholder: 'e.g., Director Name', description: 'Video or film directors.', category: 'Extended', type: 'text' },
  { field: 'producers', label: 'Producers', atom: '©prd', placeholder: 'e.g., Producer Name', description: 'Producers of the content.', category: 'Extended', type: 'text' },
  { field: 'encoder', label: 'Encoder', atom: '©too', placeholder: 'e.g., HandBrake 1.6.1', description: 'Software used to encode the file.', category: 'Extended', type: 'text' },
  { field: 'grouping', label: 'Grouping', atom: '©grp', placeholder: 'e.g., Classical Favorites', description: 'Custom grouping classification.', category: 'Extended', type: 'text' },

  // ADVANCED TAGS
  { field: 'sortTitle', label: 'Sort Title', atom: 'sonm', placeholder: 'e.g., Symphony No 05', description: 'Custom sort order for title.', category: 'Advanced', type: 'text' },
  { field: 'sortArtist', label: 'Sort Artist', atom: 'soar', placeholder: 'e.g., Beethoven, Ludwig van', description: 'Custom sort order for artist.', category: 'Advanced', type: 'text' },
  { field: 'sortAlbum', label: 'Sort Album', atom: 'soal', placeholder: 'e.g., Greatest Classical Works', description: 'Custom sort order for album.', category: 'Advanced', type: 'text' },
  { field: 'bpm', label: 'BPM', atom: 'tmpo', placeholder: 'e.g., 120', description: 'Beats per minute.', category: 'Advanced', type: 'number' },
  { field: 'rating', label: 'Rating', atom: 'rtng', placeholder: 'None', description: 'Content advisory rating.', category: 'Advanced', type: 'select' },
  { field: 'podcast', label: 'Is Podcast', atom: 'pcst', placeholder: 'false', description: 'Mark as podcast episode.', category: 'Advanced', type: 'boolean' },
  { field: 'podcastUrl', label: 'Podcast URL', atom: 'purl', placeholder: 'https://feeds.example.com/podcast', description: 'Podcast feed URL.', category: 'Advanced', type: 'text' },
  { field: 'hdVideo', label: 'HD Video', atom: 'hdvd', placeholder: '0', description: 'Video quality flag.', category: 'Advanced', type: 'select' },
  { field: 'gapless', label: 'Gapless', atom: 'pgap', placeholder: 'false', description: 'Enable gapless playback.', category: 'Advanced', type: 'boolean' }
];

export const createEmptyMP4Tags = (): MP4Tags => ({
  // Required
  title: '',
  artist: [],
  album: '',
  genre: [],
  composer: '',
  conductor: '',
  copyright: '',
  year: '',
  date: '',
  releaseTime: '',
  www: '',
  description: '',
  podcastDesc: '',
  // Extended
  albumArtist: '',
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
  encoder: 'MP4 MetaMaster Pro',
  grouping: '',
  // Advanced
  sortTitle: '',
  sortArtist: '',
  sortAlbum: '',
  bpm: '',
  rating: 'None',
  podcast: false,
  podcastUrl: '',
  hdVideo: '0',
  gapless: false,
  // Cover Art (Front and Back)
  frontCoverImage: '',
  backCoverImage: '',
  coverArtImage: '',
  customTags: []
});

export const DEMO_MP4_FILES = [
  {
    id: 'demo-mp4-1',
    name: 'Beethoven_Symphony_No5.mp4',
    size: 14580210,
    type: 'video/mp4',
    tags: {
      ...createEmptyMP4Tags(),
      title: 'Symphony No. 5 in C Minor, Op. 67',
      artist: ['Berlin Philharmonic', 'Herbert von Karajan'],
      album: 'Greatest Classical Masterpieces',
      genre: ['Classical', 'Orchestral', 'Symphony'],
      composer: 'Ludwig van Beethoven',
      conductor: 'Herbert von Karajan',
      copyright: '© 2024 Deutsche Grammophon',
      year: '2024',
      date: '2024-03-15',
      releaseTime: '2024-03-15T00:00:00Z',
      www: 'https://www.dg.com/beethoven-symphony-5',
      description: 'Beethoven\'s Symphony No. 5 in C Minor, Op. 67, is one of the most famous and frequently performed symphonies. Written between 1804 and 1808.',
      podcastDesc: 'Experience the iconic opening four-note motif that has captivated audiences for over two centuries.',
      frontCoverImage: 'beethoven_front.jpg',
      backCoverImage: 'beethoven_back.jpg'
    },
    status: 'idle' as const,
    progress: 0
  },
  {
    id: 'demo-mp4-2',
    name: 'Podcast_Episode_42.mp4',
    size: 89400200,
    type: 'video/mp4',
    tags: {
      ...createEmptyMP4Tags(),
      title: 'The Future of Music Production',
      artist: ['Music Tech Podcast', 'Host Name'],
      album: 'Season 3',
      genre: ['Podcast', 'Educational', 'Technology'],
      composer: 'Studio Team',
      conductor: '',
      copyright: '© 2024 Music Tech Media',
      year: '2024',
      date: '2024-06-01',
      releaseTime: '2024-06-01T09:00:00Z',
      www: 'https://www.musictechpodcast.com',
      description: 'In this comprehensive episode, we explore the cutting-edge technologies shaping the future of music production.',
      podcastDesc: 'Join us as we dive deep into the revolutionary changes happening in music studios worldwide.',
      podcast: true,
      podcastUrl: 'https://feeds.musictechpodcast.com/rss',
      frontCoverImage: 'podcast_front.png',
      backCoverImage: 'podcast_back.png'
    },
    status: 'idle' as const,
    progress: 0
  }
];

export const DEMO_IMAGES = [
  {
    id: 'img-1',
    name: 'beethoven_front.jpg',
    url: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=400&auto=format&fit=crop&q=80',
    width: 600,
    height: 600
  },
  {
    id: 'img-2',
    name: 'beethoven_back.jpg',
    url: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=400&auto=format&fit=crop&q=80',
    width: 600,
    height: 600
  },
  {
    id: 'img-3',
    name: 'podcast_front.png',
    url: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=400&auto=format&fit=crop&q=80',
    width: 800,
    height: 800
  },
  {
    id: 'img-4',
    name: 'podcast_back.png',
    url: 'https://images.unsplash.com/photo-1589903308904-1010c2294adc?w=400&auto=format&fit=crop&q=80',
    width: 800,
    height: 800
  },
  {
    id: 'img-5',
    name: 'generic_music.jpg',
    url: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&auto=format&fit=crop&q=80',
    width: 500,
    height: 500
  }
];

export const DEMO_JSON_SOURCE = `{
  "media_file": "Beethoven_Symphony_No5.mp4",
  "metadata": {
    "TITLE": "Symphony No. 5 in C Minor",
    "ARTIST": ["Vienna Philharmonic Orchestra", "Leonard Bernstein"],
    "ALBUM": "Classical Essentials 2024",
    "GENRE": ["Classical", "Orchestral", "Symphonic"],
    "COMPOSER": "Ludwig van Beethoven",
    "CONDUCTOR": "Leonard Bernstein",
    "COPYRIGHT": "© 2024 Sony Classical",
    "YEAR": "2024",
    "DATE": "2024-04-01",
    "RELEASETIME": "2024-04-01T00:00:00Z",
    "WWW": "https://www.sonyclassical.com/beethoven",
    "DESCRIPTION": "A legendary performance of Beethoven's Fifth Symphony.",
    "PODCASTDESC": "Experience one of classical music's most powerful compositions.",
    "FRONT_COVER": "beethoven_front.jpg",
    "BACK_COVER": "beethoven_back.jpg"
  }
}`;

export const DEMO_XML_SOURCE = `<?xml version="1.0" encoding="UTF-8"?>
<media>
  <filename>Podcast_Episode_42.mp4</filename>
  <TITLE>The Art of Sound Design</TITLE>
  <ARTIST>Creative Audio Network</ARTIST>
  <ARTIST>Guest Speaker</ARTIST>
  <ALBUM>Sound Design Mastery - Season 2</ALBUM>
  <GENRE>Educational</GENRE>
  <GENRE>Podcast</GENRE>
  <GENRE>Technology</GENRE>
  <COMPOSER>Production Team</COMPOSER>
  <COPYRIGHT>© 2024 Creative Audio Network</COPYRIGHT>
  <YEAR>2024</YEAR>
  <DATE>2024-05-15</DATE>
  <RELEASETIME>2024-05-15T10:00:00-05:00</RELEASETIME>
  <WWW>https://www.creativeaudionetwork.com</WWW>
  <DESCRIPTION>Join us for an in-depth exploration of sound design techniques.</DESCRIPTION>
  <PODCASTDESC>Learn professional sound design secrets from industry veterans.</PODCASTDESC>
  <FRONT_COVER>podcast_front.png</FRONT_COVER>
  <BACK_COVER>podcast_back.png</BACK_COVER>
</media>`;
