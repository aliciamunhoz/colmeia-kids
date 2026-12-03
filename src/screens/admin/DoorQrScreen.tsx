import { StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { AppText, Card, Screen } from '@/components';
import { useCurrentUser } from '@/context/AuthContext';
import { buildCheckInQr } from '@/data';
import { colors, radius, spacing } from '@/theme';
import { AdminHeader } from './AdminParts';

export function DoorQrScreen() {
  const { daycare } = useCurrentUser();
  const content = buildCheckInQr(daycare.id);

  return (
    <Screen header={<AdminHeader title="Door QR code" subtitle={`${daycare.name} · ${daycare.city}`} />}>
      <Card style={styles.card}>
        <View style={styles.qr} accessible accessibilityRole="image" accessibilityLabel={`Check-in QR code for ${daycare.name}, ${daycare.city}`}>
          <QRCode value={content} size={240} color={colors.primary} backgroundColor={colors.surface} />
        </View>
        <AppText variant="highlight" style={styles.center}>Check-in and check-out</AppText>
        <AppText color="textSecondary" style={styles.center}>
          Print this code and place it at the entrance. Parents scan it in the app to record when their child arrives and leaves.
        </AppText>
      </Card>

      <Card>
        <AppText variant="label" color="textSecondary">QR content</AppText>
        <View style={styles.code}>
          <AppText variant="small" selectable>{content}</AppText>
        </View>
        <AppText variant="caption" color="textSecondary">
          Each daycare has its own code. A code from another daycare is refused.
        </AppText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', gap: spacing.sm },
  qr: { padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  center: { textAlign: 'center' },
  code: { padding: spacing.sm, borderRadius: radius.sm, backgroundColor: colors.background },
});
