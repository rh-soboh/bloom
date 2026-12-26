import { StyleSheet, View, type ViewStyle } from 'react-native';

import { colors } from '../design/theme';

type Variant = 'today' | 'routines' | 'progress';

function SkeletonBlock({ style }: { style?: ViewStyle }) {
  return <View importantForAccessibility="no-hide-descendants" style={[styles.block, style]} />;
}

export function ScreenSkeleton({ variant }: { variant: Variant }) {
  const label = variant === 'today' ? 'Loading today' : variant === 'routines' ? 'Loading routines' : 'Loading progress';
  const cards = variant === 'today' ? 2 : variant === 'routines' ? 3 : 3;

  return (
    <View accessibilityLabel={label} accessibilityRole="progressbar" style={styles.container}>
      {variant === 'today' ? (
        <>
          <SkeletonBlock style={styles.title} />
          <SkeletonBlock style={styles.subtitle} />
        </>
      ) : variant === 'routines' ? (
        <>
          <SkeletonBlock style={styles.title} />
          <SkeletonBlock style={styles.subtitle} />
        </>
      ) : null}

      {variant !== 'routines' && (
        <View style={styles.summary}>
          <SkeletonBlock style={styles.summaryCircle} />
          <View style={styles.summaryText}>
            <SkeletonBlock style={styles.summaryTitle} />
            <SkeletonBlock style={styles.summaryBody} />
          </View>
        </View>
      )}

      {Array.from({ length: cards }, (_, index) => (
        <View key={index} style={styles.card}>
          <View style={styles.cardHeading}>
            <SkeletonBlock style={styles.icon} />
            <View style={styles.cardTitleGroup}>
              <SkeletonBlock style={styles.cardTitle} />
              <SkeletonBlock style={styles.cardSubtitle} />
            </View>
            <SkeletonBlock style={styles.trailing} />
          </View>
          {variant !== 'progress' && <SkeletonBlock style={styles.progressBar} />}
          {variant === 'today' && (
            <>
              <SkeletonBlock style={styles.habitRow} />
              <SkeletonBlock style={styles.habitRow} />
            </>
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 14, paddingTop: 8 } satisfies ViewStyle,
  block: { backgroundColor: '#E7EAF1', borderCurve: 'continuous', borderRadius: 100 } satisfies ViewStyle,
  title: { height: 30, width: '68%' } satisfies ViewStyle,
  subtitle: { height: 14, marginBottom: 8, marginTop: -4, width: '44%' } satisfies ViewStyle,
  summary: { alignItems: 'center', backgroundColor: colors.greenSoft, borderColor: '#D7E3D8', borderCurve: 'continuous', borderRadius: 28, borderWidth: 1, flexDirection: 'row', gap: 16, minHeight: 116, padding: 18 } satisfies ViewStyle,
  summaryCircle: { height: 76, width: 76 },
  summaryText: { flex: 1, gap: 9 },
  summaryTitle: { height: 18, width: '64%' },
  summaryBody: { height: 14, width: '90%' },
  card: { backgroundColor: colors.white, borderColor: colors.border, borderCurve: 'continuous', borderRadius: 26, borderWidth: 1, gap: 13, marginBottom: 3, padding: 17 },
  cardHeading: { alignItems: 'center', flexDirection: 'row', gap: 11 },
  icon: { borderRadius: 15, height: 42, width: 42 },
  cardTitleGroup: { flex: 1, gap: 7 },
  cardTitle: { height: 15, width: '72%' },
  cardSubtitle: { height: 12, width: '53%' },
  trailing: { borderRadius: 10, height: 28, width: 28 },
  progressBar: { height: 7, marginTop: 1, width: '100%' },
  habitRow: { borderRadius: 18, height: 51, width: '100%' },
});
