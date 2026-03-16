import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ResizeMode, Video, type AVPlaybackStatus } from 'expo-av';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MEDITATION_SESSIONS } from '@/constants/meditations';

function formatTime(ms: number) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export default function SessionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: string }>();
  const session = MEDITATION_SESSIONS.find((item) => item.id === params.id);
  const videoRef = useRef<Video | null>(null);

  const [activeVideoUrl, setActiveVideoUrl] = useState(session?.videoUrl ?? '');
  const [usedFallback, setUsedFallback] = useState(false);
  const [aspectRatio, setAspectRatio] = useState(16 / 9);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [positionMillis, setPositionMillis] = useState(0);
  const [durationMillis] = useState((session?.minutes ?? 0) * 60 * 1000);
  const [clipDurationMillis, setClipDurationMillis] = useState(0);
  const [loopOffsetMillis, setLoopOffsetMillis] = useState(0);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [rate, setRate] = useState(1);
  const [isInAppFullscreen, setIsInAppFullscreen] = useState(false);

  if (!session) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Stack.Screen options={{ title: 'Session', headerShown: true, headerStyle: { backgroundColor: '#0F1221' }, headerTintColor: '#fff' }} />
        <View style={styles.container}>
          <Text style={styles.errorText}>Сессия не найдена.</Text>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>Назад</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const handleReadyForDisplay = (event: unknown) => {
    const maybeEvent = event as {
      naturalSize?: { width?: number; height?: number };
      status?: { naturalSize?: { width?: number; height?: number } };
    };

    const naturalSize = maybeEvent?.naturalSize ?? maybeEvent?.status?.naturalSize;
    const naturalWidth = naturalSize?.width ?? 0;
    const naturalHeight = naturalSize?.height ?? 0;

    if (naturalWidth > 0 && naturalHeight > 0) {
      setAspectRatio(naturalWidth / naturalHeight);
    }

    setIsLoading(false);
  };

  const onPlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (!status.isLoaded) {
      return;
    }

    setIsPlaying(status.isPlaying);
    const clipDuration = status.durationMillis ?? 0;
    if (clipDuration > 0) {
      setClipDurationMillis(clipDuration);
    }

    let nextLoopOffset = loopOffsetMillis;
    if (status.didJustFinish && clipDuration > 0) {
      nextLoopOffset = loopOffsetMillis + clipDuration;
      setLoopOffsetMillis(nextLoopOffset);
    }

    const virtualPosition = Math.min(nextLoopOffset + (status.positionMillis ?? 0), durationMillis);
    if (!isScrubbing) {
      setPositionMillis(virtualPosition);
    }

    if (virtualPosition >= durationMillis && status.isPlaying) {
      void videoRef.current?.pauseAsync();
      setIsPlaying(false);
    }
  };

  const togglePlayPause = async () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      await videoRef.current.pauseAsync();
    } else {
      await videoRef.current.playAsync();
    }
  };

  const seekBy = async (deltaMs: number) => {
    if (!videoRef.current) return;
    const nextVirtual = Math.max(0, Math.min(positionMillis + deltaMs, durationMillis));
    if (clipDurationMillis > 0) {
      const nextLoopOffset = Math.floor(nextVirtual / clipDurationMillis) * clipDurationMillis;
      const nextClipPosition = nextVirtual % clipDurationMillis;
      setLoopOffsetMillis(nextLoopOffset);
      await videoRef.current.setPositionAsync(nextClipPosition);
    }
    setPositionMillis(nextVirtual);
  };

  const changeSpeed = async () => {
    if (!videoRef.current) return;
    const next = rate === 1 ? 1.25 : rate === 1.25 ? 1.5 : rate === 1.5 ? 2 : 1;
    setRate(next);
    await videoRef.current.setRateAsync(next, true);
  };

  const openFullscreen = async () => {
    if (Platform.OS === 'web') {
      setIsInAppFullscreen(true);
      return;
    }

    try {
      await videoRef.current?.presentFullscreenPlayer();
    } catch {
      setIsInAppFullscreen(true);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Stack.Screen
        options={{
          title: session.title,
          headerShown: true,
          headerStyle: { backgroundColor: '#0F1221' },
          headerTintColor: '#fff',
        }}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.videoWrap, { aspectRatio, maxHeight: 240 }]}>
          <Video
            ref={videoRef}
            source={{ uri: activeVideoUrl }}
            style={styles.video}
            useNativeControls={false}
            resizeMode={ResizeMode.CONTAIN}
            shouldPlay
            isLooping
            rate={rate}
            onLoadStart={() => {
              setIsLoading(true);
              setLoadError(null);
            }}
            onReadyForDisplay={handleReadyForDisplay}
            onPlaybackStatusUpdate={onPlaybackStatusUpdate}
            onError={() => {
              if (!usedFallback) {
                setUsedFallback(true);
                setActiveVideoUrl(session.fallbackVideoUrl);
                return;
              }
              setIsLoading(false);
              setLoadError('Не удалось загрузить видео даже после fallback.');
            }}
          />

          {isLoading ? (
            <View style={styles.overlayCenter}>
              <ActivityIndicator size="large" color="#F7C873" />
              <Text style={styles.overlayText}>Загрузка видео...</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.controlsCard}>
          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={durationMillis > 0 ? durationMillis : 1}
            value={positionMillis}
            minimumTrackTintColor="#F7C873"
            maximumTrackTintColor="#394172"
            thumbTintColor="#F7C873"
            onSlidingStart={() => setIsScrubbing(true)}
            onValueChange={(value) => setPositionMillis(value)}
            onSlidingComplete={async (value) => {
              setIsScrubbing(false);
              if (clipDurationMillis > 0) {
                const nextLoopOffset = Math.floor(value / clipDurationMillis) * clipDurationMillis;
                const nextClipPosition = value % clipDurationMillis;
                setLoopOffsetMillis(nextLoopOffset);
                await videoRef.current?.setPositionAsync(nextClipPosition);
              }
              setPositionMillis(value);
            }}
          />

          <View style={styles.timeRow}>
            <Text style={styles.timeText}>{formatTime(positionMillis)}</Text>
            <Text style={styles.timeText}>{formatTime(durationMillis)}</Text>
          </View>

          <View style={styles.youtubeRow}>
            <Pressable onPress={() => seekBy(-10_000)} style={styles.iconBtn}>
              <Ionicons name="play-back" size={22} color="#EAF0FF" />
            </Pressable>
            <Pressable onPress={togglePlayPause} style={styles.playCircleBtn}>
              <Ionicons name={isPlaying ? 'pause' : 'play'} size={24} color="#1C203B" />
            </Pressable>
            <Pressable onPress={() => seekBy(10_000)} style={styles.iconBtn}>
              <Ionicons name="play-forward" size={22} color="#EAF0FF" />
            </Pressable>
            <Pressable onPress={changeSpeed} style={styles.pillBtn}>
              <Text style={styles.pillText}>{rate}x</Text>
            </Pressable>
            <Pressable onPress={openFullscreen} style={styles.iconBtn}>
              <Ionicons name="expand" size={21} color="#EAF0FF" />
            </Pressable>
          </View>
        </View>

        {loadError ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorCardText}>{loadError}</Text>
            <Pressable onPress={() => Linking.openURL(activeVideoUrl)} style={styles.openLinkBtn}>
              <Text style={styles.openLinkText}>Открыть в браузере</Text>
            </Pressable>
          </View>
        ) : null}

        <Text style={styles.meta}>{session.minutes} минут • источник: {session.source}</Text>
        <Text style={styles.text}>Наденьте наушники, сделайте глубокий вдох и сфокусируйтесь на дыхании.</Text>

        <View style={styles.queryCard}>
          <Text style={styles.queryTitle}>Запрос для подбора видео</Text>
          <Text style={styles.queryText}>{session.searchQuery}</Text>
        </View>
      </ScrollView>

      <Modal visible={isInAppFullscreen} animationType="fade" onRequestClose={() => setIsInAppFullscreen(false)}>
        <SafeAreaView style={styles.fullscreenRoot}>
          <Pressable onPress={() => setIsInAppFullscreen(false)} style={styles.closeFullscreenBtn}>
            <Text style={styles.closeFullscreenText}>Закрыть</Text>
          </Pressable>
          <View style={styles.fullscreenVideoWrap}>
            <Video
              source={{ uri: activeVideoUrl }}
              style={styles.video}
              useNativeControls
              resizeMode={ResizeMode.CONTAIN}
              shouldPlay
              isLooping
              rate={rate}
            />
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F1221',
  },
  scrollContent: {
    padding: 16,
    gap: 12,
    paddingBottom: 28,
  },
  container: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  videoWrap: {
    width: '100%',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#2A2F59',
    backgroundColor: '#0A0D1A',
    justifyContent: 'center',
  },
  fullscreenRoot: {
    flex: 1,
    backgroundColor: '#000',
  },
  fullscreenVideoWrap: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#000',
  },
  closeFullscreenBtn: {
    alignSelf: 'flex-end',
    marginTop: 8,
    marginRight: 12,
    backgroundColor: '#1C203B',
    borderWidth: 1,
    borderColor: '#3C4478',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    zIndex: 2,
  },
  closeFullscreenText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
  video: {
    width: '100%',
    height: '100%',
  },
  overlayCenter: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(10, 13, 26, 0.55)',
    gap: 10,
  },
  overlayText: {
    color: '#D6DCF5',
    fontSize: 13,
  },
  controlsCard: {
    backgroundColor: '#151936',
    borderWidth: 1,
    borderColor: '#2B315C',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 10,
    gap: 4,
  },
  slider: {
    width: '100%',
    height: 26,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -2,
  },
  timeText: {
    color: '#B4BDE0',
    fontSize: 12,
    fontWeight: '700',
  },
  youtubeRow: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E2449',
    borderWidth: 1,
    borderColor: '#3A4173',
  },
  playCircleBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7C873',
    borderWidth: 1,
    borderColor: '#F7C873',
  },
  pillBtn: {
    minWidth: 56,
    paddingHorizontal: 10,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E2449',
    borderWidth: 1,
    borderColor: '#3A4173',
  },
  pillText: {
    color: '#EAF0FF',
    fontWeight: '700',
    fontSize: 13,
  },
  meta: {
    color: '#AEB6D7',
    fontSize: 13,
  },
  text: {
    color: '#F2F6FF',
    fontSize: 16,
    lineHeight: 24,
  },
  queryCard: {
    marginTop: 8,
    backgroundColor: '#161A33',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#292E52',
    padding: 12,
  },
  queryTitle: {
    color: '#F7C873',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  queryText: {
    color: '#B8C0E0',
    fontSize: 13,
    lineHeight: 19,
  },
  errorText: {
    color: '#fff',
    fontSize: 18,
  },
  backButton: {
    marginTop: 12,
    backgroundColor: '#F7C873',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignSelf: 'flex-start',
  },
  backButtonText: {
    color: '#1C203B',
    fontWeight: '800',
  },
  errorCard: {
    backgroundColor: '#2B1730',
    borderWidth: 1,
    borderColor: '#5E2B68',
    borderRadius: 14,
    padding: 12,
    gap: 10,
  },
  errorCardText: {
    color: '#F8DFFB',
    lineHeight: 20,
  },
  openLinkBtn: {
    backgroundColor: '#F7C873',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  openLinkText: {
    color: '#1C203B',
    fontWeight: '800',
  },
});
