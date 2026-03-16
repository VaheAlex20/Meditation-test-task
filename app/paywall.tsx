import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSubscription } from '@/context/subscription-context';

export default function PaywallScreen() {
  const router = useRouter();
  const { selectedPlan, setSelectedPlan, activateSubscription } = useSubscription();

  const handleTryFree = () => {
    activateSubscription();
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.brand}>ZenPulse Premium</Text>
        <Text style={styles.title}>Спокойствие, сфокусированность и глубокий сон</Text>
        <Text style={styles.subtitle}>Откройте полную библиотеку практик и персональные AI-настрои.</Text>

        <View style={styles.benefitsBox}>
          {[
            '100+ аудио-медитаций и антистресс-сессий',
            'Ежедневные AI-аффирмации под ваше настроение',
            'Персональные треки для сна без ограничений',
          ].map((benefit) => (
            <View key={benefit} style={styles.benefitRow}>
              <Ionicons name="checkmark-circle" size={20} color="#F7C873" />
              <Text style={styles.benefitText}>{benefit}</Text>
            </View>
          ))}
        </View>

        <View style={styles.pricingRow}>
          <Pressable
            onPress={() => setSelectedPlan('monthly')}
            style={[styles.planCard, selectedPlan === 'monthly' && styles.planCardActive]}>
            <Text style={styles.planTitle}>Месячный</Text>
            <Text style={styles.planPrice}>$9.99</Text>
            <Text style={styles.planPeriod}>в месяц</Text>
          </Pressable>

          <Pressable
            onPress={() => setSelectedPlan('yearly')}
            style={[styles.planCard, styles.bestValueCard, selectedPlan === 'yearly' && styles.planCardActive]}>
            <View style={styles.bestValueBadge}>
              <Text style={styles.bestValueText}>Выгодно</Text>
            </View>
            <Text style={styles.planTitle}>Годовой</Text>
            <Text style={styles.planPrice}>$49.99</Text>
            <Text style={styles.planPeriod}>$4.16 / месяц</Text>
          </Pressable>
        </View>

        <Pressable onPress={handleTryFree} style={styles.tryButton}>
          <Text style={styles.tryButtonText}>Попробовать бесплатно</Text>
        </Pressable>

        <Text style={styles.disclaimer}>Покупка имитируется для тестового задания. Реального списания нет.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#090B18',
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 20,
  },
  brand: {
    color: '#F7C873',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    fontWeight: '800',
    fontSize: 12,
    marginBottom: 10,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 31,
    fontWeight: '900',
    lineHeight: 38,
  },
  subtitle: {
    color: '#AEB6D7',
    marginTop: 10,
    fontSize: 15,
    lineHeight: 22,
  },
  benefitsBox: {
    marginTop: 18,
    borderRadius: 18,
    backgroundColor: '#151936',
    borderWidth: 1,
    borderColor: '#242B58',
    padding: 16,
    gap: 12,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  benefitText: {
    flex: 1,
    color: '#ECF1FF',
    lineHeight: 20,
  },
  pricingRow: {
    marginTop: 18,
    flexDirection: 'row',
    gap: 10,
  },
  planCard: {
    flex: 1,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#31375E',
    backgroundColor: '#13172F',
  },
  planCardActive: {
    borderColor: '#F7C873',
    backgroundColor: '#1D2346',
  },
  bestValueCard: {
    overflow: 'hidden',
  },
  bestValueBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F7C873',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginBottom: 8,
  },
  bestValueText: {
    color: '#2A2E4E',
    fontWeight: '800',
    fontSize: 11,
  },
  planTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  planPrice: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '900',
    marginTop: 8,
  },
  planPeriod: {
    color: '#9EA8CC',
    marginTop: 4,
    fontSize: 12,
  },
  tryButton: {
    marginTop: 20,
    backgroundColor: '#F7C873',
    borderRadius: 16,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tryButtonText: {
    color: '#1C203B',
    fontSize: 17,
    fontWeight: '900',
  },
  disclaimer: {
    color: '#7D86AD',
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 14,
    paddingHorizontal: 12,
  },
});
