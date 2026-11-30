import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as LocalAuthentication from 'expo-local-authentication';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts, radius, spacing } from '../theme';

export default function LockScreen({ navigation }) {
  const [checking, setChecking] = useState(false);

  const unlock = useCallback(async () => {
    if (checking) return;
    setChecking(true);
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const enrolled = hasHardware && (await LocalAuthentication.isEnrolledAsync());
      if (!hasHardware || !enrolled) {
        // No biometrics on this device — don't lock the user out of a prototype.
        navigation.replace('Home');
        return;
      }
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock FinSight',
      });
      if (result.success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        navigation.replace('Home');
      }
    } catch {
      // Biometric API failure shouldn't strand the user in a prototype.
      navigation.replace('Home');
    } finally {
      setChecking(false);
    }
  }, [checking, navigation]);

  useEffect(() => {
    unlock();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.center}>
        <View style={styles.monogram}>
          <Text style={styles.monogramText}>VH</Text>
        </View>
        <Text style={styles.title}>FinSight</Text>
        <Text style={styles.caption}>VENDRA HOLDINGS</Text>
      </View>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.unlockBtn} activeOpacity={0.8} onPress={unlock}>
          {checking ? (
            <ActivityIndicator size="small" color={colors.card} />
          ) : (
            <>
              <Ionicons name="lock-closed-outline" size={16} color={colors.card} />
              <Text style={styles.unlockText}>Unlock</Text>
            </>
          )}
        </TouchableOpacity>
        <Text style={styles.hint}>Secured with biometrics</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  monogram: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.black,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  monogramText: {
    color: '#DCC9A6',
    fontSize: 26,
    fontWeight: '700',
    fontFamily: fonts.display,
    letterSpacing: 1,
  },
  title: { color: colors.text, fontSize: 32, fontWeight: '700', fontFamily: fonts.display },
  caption: {
    color: colors.faint,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 2.5,
    marginTop: spacing.sm,
  },
  footer: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, alignItems: 'center' },
  unlockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.black,
    borderRadius: radius.md,
    height: 52,
    alignSelf: 'stretch',
  },
  unlockText: { color: colors.card, fontSize: 17, fontWeight: '600' },
  hint: { color: colors.faint, fontSize: 12, marginTop: spacing.md },
});
