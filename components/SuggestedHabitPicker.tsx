import { Plus } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { styles } from '../design/styles/suggestedHabitStyles';
import { colors } from '../design/theme';
import { defaultHabits, suggestedHabits, type DefaultHabit, type SuggestedHabit } from '../lib/suggestedHabits';

type Props = {
  disabled?: boolean;
  onSelect: (habit: SuggestedHabit | DefaultHabit) => void;
};

export function SuggestedHabitPicker({ disabled = false, onSelect }: Props) {
  return (
    <View style={styles.suggestions}>
      <View style={styles.section}>
        <Text style={styles.title}>Default habits</Text>
        <Text style={styles.note}>Quick starters with a simple manual check-in. They work on any device.</Text>
        {defaultHabits.map((habit) => (
          <View key={habit.id} style={styles.card}>
            <View style={styles.details}>
              <Text style={styles.habitTitle}>{habit.title}</Text>
              <Text style={styles.description}>{habit.description}</Text>
              <Text style={styles.target}>Manual check-in</Text>
            </View>
            <Pressable accessibilityLabel={`Add ${habit.title}`} accessibilityRole="button" disabled={disabled} onPress={() => onSelect(habit)} style={styles.addButton}>
              <Plus color={colors.primary} size={18} />
            </Pressable>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.title}>Device-tracked</Text>
        <Text style={styles.note}>iPhone can provide today’s count. Android counts while Bloom is open. Health sync is not connected.</Text>
        {suggestedHabits.filter((habit) => habit.method === 'steps').map((habit) => (
          <View key={habit.id} style={styles.card}>
            <View style={styles.details}>
              <Text style={styles.habitTitle}>{habit.title}</Text>
              <Text style={styles.description}>{habit.description}</Text>
              <Text style={styles.target}>{habit.target} {habit.unit}</Text>
            </View>
            <Pressable accessibilityLabel={`Add ${habit.title}`} accessibilityRole="button" disabled={disabled} onPress={() => onSelect(habit)} style={styles.addButton}>
              <Plus color={colors.primary} size={18} />
            </Pressable>
          </View>
        ))}
      </View>
    </View>
  );
}
