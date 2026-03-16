import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MEDITATION_SESSIONS } from '@/constants/meditations';
import { useSubscription } from '@/context/subscription-context';

export default function MeditationsScreen() {
  const router = useRouter();
  const { isSubscribed } = useSubscription();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerCard}>
        <Text style={styles.kicker}>ZenPulse</Text>
        <Text style={styles.title}>Медитации</Text>
        <Text style={styles.subtitle}>
          {isSubscribed ? 'Premium активен - все сессии открыты' : 'Часть контента доступна после подписки'}
        </Text>
      </View>

      <FlatList
        data={MEDITATION_SESSIONS}
        contentContainerStyle={styles.listContent}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const isLocked = item.premium && !isSubscribed;

          return (
            <Pressable
              onPress={() => {
                if (isLocked) {
                  router.push('/paywall');
                  return;
                }

                router.push({
                  pathname: '/session/[id]',
                  params: { id: item.id },
                });
              }}
              style={({ pressed }) => [
                styles.card,
                { backgroundColor: item.color },
                isLocked && styles.lockedCard,
                pressed && styles.pressedCard,
              ]}>
              <View style={styles.cardRow}>
                <View>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardMeta}>{item.minutes} мин</Text>
                </View>
                <View style={styles.badge}>
                  {isLocked ? (
                    <>
                      <Ionicons name="lock-closed" size={14} color="#2C2F4E" />
                      <Text style={styles.badgeText}>Locked</Text>
                    </>
                  ) : (
                    <>
                      <Ionicons name="videocam" size={14} color="#2C2F4E" />
                      <Text style={styles.badgeText}>Watch</Text>
                    </>
                  )}
                </View>
              </View>
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F1221',
  },
  headerCard: {
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 22,
    padding: 20,
    backgroundColor: '#1D2140',
    borderWidth: 1,
    borderColor: '#2A2F59',
  },
  kicker: {
    color: '#F7C873',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    marginTop: 8,
  },
  subtitle: {
    color: '#AEB6D7',
    marginTop: 8,
    lineHeight: 20,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 12,
  },
  card: {
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  lockedCard: {
    opacity: 0.45,
  },
  pressedCard: {
    transform: [{ scale: 0.985 }],
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 16,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
  },
  cardMeta: {
    color: '#E8EEFF',
    fontSize: 14,
    marginTop: 6,
  },
  badge: {
    backgroundColor: '#FDE5B2',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  badgeText: {
    color: '#2C2F4E',
    fontWeight: '700',
    fontSize: 12,
  },
});
