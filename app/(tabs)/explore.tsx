import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Mood = '😊' | '😌' | '😔';

const moodPromptMap: Record<Mood, string> = {
  '😊': 'energetic and grateful',
  '😌': 'calm and balanced',
  '😔': 'tired and emotionally heavy',
};

const mockAffirmations: Record<Mood, string[]> = {
  '😊': [
    'Сегодня я направляю свою энергию в созидание и мягко держу фокус на важном.',
    'Я благодарен за этот день и позволяю себе расти шаг за шагом.',
  ],
  '😌': [
    'Я дышу глубже, отпускаю суету и возвращаюсь в устойчивое спокойствие.',
    'Мой темп достаточно хорош: тишина внутри помогает мне принимать ясные решения.',
  ],
  '😔': [
    'Я могу замедлиться, дать себе поддержку и прожить этот момент с заботой о себе.',
    'Даже в сложный день я остаюсь бережным к себе и нахожу опору в дыхании.',
  ],
};

function getPromptForMood(mood: Mood) {
  return `You are a meditation coach. Write one short, warm affirmation in Russian. Mood: ${moodPromptMap[mood]}. Keep it under 24 words.`;
}

async function generateMockText(mood: Mood) {
  const choices = mockAffirmations[mood];
  await new Promise((resolve) => setTimeout(resolve, 800));
  return choices[Math.floor(Math.random() * choices.length)];
}

export default function VibeScreen() {
  const [selectedMood, setSelectedMood] = useState<Mood>('😌');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState('Выберите настроение и получите AI-настрой дня.');

  const promptPreview = useMemo(() => getPromptForMood(selectedMood), [selectedMood]);

  const handleGenerate = async () => {
    setIsLoading(true);
    const generated = await generateMockText(selectedMood);
    setResult(generated);
    setIsLoading(false);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>AI Настрой дня</Text>
        <Text style={styles.subtitle}>Выбери настроение и сгенерируй короткую аффирмацию.</Text>

        <View style={styles.moodRow}>
          {(['😊', '😌', '😔'] as Mood[]).map((mood) => {
            const active = mood === selectedMood;
            return (
              <Pressable
                key={mood}
                onPress={() => setSelectedMood(mood)}
                style={[styles.moodButton, active && styles.moodButtonActive]}>
                <Text style={styles.moodLabel}>{mood}</Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable onPress={handleGenerate} style={styles.generateBtn}>
          <Text style={styles.generateText}>Сгенерировать</Text>
        </Pressable>

        <View style={styles.resultCard}>
          {isLoading ? <ActivityIndicator color="#F7C873" /> : <Text style={styles.resultText}>{result}</Text>}
        </View>

        <View style={styles.promptCard}>
          <Text style={styles.promptTitle}>LLM Prompt (preview)</Text>
          <Text style={styles.promptText}>{promptPreview}</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0F1221',
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
    gap: 14,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: '800',
  },
  subtitle: {
    color: '#ACB4D4',
    lineHeight: 20,
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 8,
  },
  moodButton: {
    flex: 1,
    backgroundColor: '#1A1E38',
    borderWidth: 1,
    borderColor: '#2A2F59',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    height: 64,
  },
  moodButtonActive: {
    borderColor: '#F7C873',
    backgroundColor: '#22284B',
  },
  moodLabel: {
    fontSize: 30,
  },
  generateBtn: {
    marginTop: 4,
    backgroundColor: '#F7C873',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
  },
  generateText: {
    color: '#1C203B',
    fontWeight: '800',
    fontSize: 16,
  },
  resultCard: {
    minHeight: 110,
    backgroundColor: '#1A1E38',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2A2F59',
    padding: 16,
    justifyContent: 'center',
  },
  resultText: {
    color: '#F7FAFF',
    lineHeight: 24,
    fontSize: 17,
    fontWeight: '600',
  },
  promptCard: {
    backgroundColor: '#121529',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#272C50',
  },
  promptTitle: {
    color: '#F7C873',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  promptText: {
    color: '#9EA8CC',
    fontSize: 13,
    lineHeight: 19,
  },
});
