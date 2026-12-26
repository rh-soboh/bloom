import { StyleSheet, View } from 'react-native';

import { colors } from '../design/theme';

export function SoftBackdrop() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.orb, styles.sageOrb]} />
      <View style={[styles.orb, styles.lavenderOrb]} />
      <View style={[styles.orb, styles.lowerOrb]} />
    </View>
  );
}

const styles = StyleSheet.create({
  orb: { borderRadius: 999, position: 'absolute' },
  sageOrb: { backgroundColor: colors.greenSoft, height: 260, opacity: 0.72, right: -170, top: -150, width: 340 },
  lavenderOrb: { backgroundColor: colors.lavender, height: 190, left: -150, opacity: 0.52, top: 210, width: 250 },
  lowerOrb: { backgroundColor: colors.greenSoft, bottom: 60, height: 220, opacity: 0.34, right: -170, width: 280 },
});
