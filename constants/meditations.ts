export type MeditationSession = {
  id: string;
  title: string;
  minutes: number;
  premium: boolean;
  color: string;
  videoUrl: string;
  fallbackVideoUrl: string;
  source: string;
  searchQuery: string;
};

export const MEDITATION_SESSIONS: MeditationSession[] = [
  {
    id: '1',
    title: 'Дыхание тишины',
    minutes: 5,
    premium: false,
    color: '#4AA57B',
    videoUrl: 'https://videos.pexels.com/video-files/855564/855564-hd_1920_1080_25fps.mp4',
    fallbackVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    source: 'Pexels (fallback: Google Sample Video)',
    searchQuery: 'calm ocean waves meditation background video 4k',
  },
  {
    id: '2',
    title: 'Утренний фокус',
    minutes: 7,
    premium: false,
    color: '#3A86FF',
    videoUrl: 'https://videos.pexels.com/video-files/3129957/3129957-uhd_2560_1440_24fps.mp4',
    fallbackVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    source: 'Pexels (fallback: Google Sample Video)',
    searchQuery: 'sunrise mountain meditation nature video',
  },
  {
    id: '3',
    title: 'Глубокий сон',
    minutes: 12,
    premium: true,
    color: '#845EC2',
    videoUrl: 'https://videos.pexels.com/video-files/3888252/3888252-hd_1920_1080_25fps.mp4',
    fallbackVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    source: 'Pexels (fallback: Google Sample Video)',
    searchQuery: 'night sky stars relaxing sleep meditation video',
  },
  {
    id: '4',
    title: 'Снятие стресса',
    minutes: 10,
    premium: true,
    color: '#C34A36',
    videoUrl: 'https://videos.pexels.com/video-files/3571264/3571264-hd_1920_1080_25fps.mp4',
    fallbackVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    source: 'Pexels (fallback: Google Sample Video)',
    searchQuery: 'forest river mindfulness meditation video',
  },
  {
    id: '5',
    title: 'Анти-выгорание',
    minutes: 15,
    premium: true,
    color: '#008F7A',
    videoUrl: 'https://videos.pexels.com/video-files/6394054/6394054-uhd_2560_1440_25fps.mp4',
    fallbackVideoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    source: 'Pexels (fallback: Google Sample Video)',
    searchQuery: 'waterfall peaceful meditation nature footage',
  },
];
