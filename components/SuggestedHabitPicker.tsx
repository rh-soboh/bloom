import { Plus } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { styles } from '../design/styles/suggestedHabitStyles';
import { colors } from '../design/theme';
import { suggestedHabits, type SuggestedHabit } from '../lib/suggestedHabits';

type Props = {
  disabled?: boolean;
  onSelect: (habit: SuggestedHabit) => void;
};

export function SuggestedHabitPicker({ disabled = false, onSelect }: Props) {
  return (
    <View style={styles.section}>
      <Text style={styles.title}>Automatic step tracking</Text>
      <Text style={styles.note}>
        Counts steps from this iPhone while Bloom is open. Apple Health sync is not connected yet.
      </Text>

      {suggestedHabits.filter((habit) => habit.method === 'steps').map((habit) => (
        <View key={habit.id} style={styles.card}>
          <View style={styles.details}>
            <Text style={styles.habitTitle}>{habit.title}</Text>
            <Text style={styles.description}>{habit.description}</Text>
            <Text style={styles.target}>{habit.target} {habit.unit} · {habit.source}</Text>
          </View>
          <Pressable
            accessibilityLabel={`Add ${habit.title}`}
            accessibilityRole="button"
            disabled={disabled}
            onPress={() => onSelect(habit)}
            style={styles.addButton}
          >
            <Plus color={colors.primary} size={18} />
          </Pressable>
        </View>
      ))}
    </View>
  );
}
