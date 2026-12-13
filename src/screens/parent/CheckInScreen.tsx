import { useEffect, useRef, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { useIsFocused } from '@react-navigation/native';

import { AppText, Button, Card, ChildSwitcher, Icon, IconTile, Screen, ScreenHeader } from '@/components';
import { useCurrentUser } from '@/context/AuthContext';
import { decideQrCheckIn, getAttendance, nowTime, useData } from '@/data';
import { colors, radius, spacing } from '@/theme';
import { firstName, useSelectedChild } from './SelectedChildContext';

type ScanResult = { ok: boolean; title: string; detail: string };

const errorMessages = {
  invalid: { title: 'Unknown QR code', detail: 'This is not the Colmeia Kids check-in code. Scan the code at the entrance.' },
  wrongDaycare: { title: 'Wrong daycare', detail: "This code belongs to another daycare. Scan the code at your child's daycare." },
  alreadyDone: { title: 'Already recorded', detail: 'Check-in and check-out have already been recorded today.' },
} as const;

export function CheckInScreen() {
  const { data, actions } = useData();
  const { user } = useCurrentUser();
  const { childrenList, child, room, selectChild } = useSelectedChild();
  const [permission, requestPermission] = useCameraPermissions();
  const focused = useIsFocused();
  const [result, setResult] = useState<ScanResult | null>(null);
  const processing = useRef(false);

  useEffect(() => {
    setResult(null);
    processing.current = false;
  }, [child.id]);

  const attendance = getAttendance(data, child.id);
  const relation = child.authorisedPickups.find((p) => p.name === user.name)?.relation.toLowerCase() ?? 'guardian';
  const byName = `${user.name} (${relation})`;

  const onScanned = ({ data: text }: BarcodeScanningResult) => {
    if (processing.current) return;
    processing.current = true;

    const decision = decideQrCheckIn(text, room?.daycareId, getAttendance(data, child.id));
    if (!decision.ok) {
      setResult({ ok: false, ...errorMessages[decision.reason] });
      return;
    }

    const time = nowTime();
    if (decision.action === 'checkIn') actions.checkIn(child.id, byName, 'qr', user.id);
    else actions.checkOut(child.id, byName, 'qr', user.id);

    const label = decision.action === 'checkIn' ? 'Check-in' : 'Check-out';
    setResult({
      ok: true,
      title: `${label} recorded at ${time} · ${firstName(user.name)}`,
      detail: decision.action === 'checkIn' ? `${firstName(child.name)} is now at the daycare.` : `${firstName(child.name)} has left the daycare.`,
    });
  };

  const scanAgain = () => {
    setResult(null);
    processing.current = false;
  };

  const today = attendance?.checkOut
    ? { icon: 'check' as const, tone: 'green' as const, title: 'Done for today', detail: `In ${attendance.checkIn?.time} · Out ${attendance.checkOut.time}` }
    : attendance?.checkIn
      ? { icon: 'logout' as const, tone: 'blue' as const, title: 'Next scan: check-out', detail: `Checked in at ${attendance.checkIn.time} by ${attendance.checkIn.byName}` }
      : { icon: 'login' as const, tone: 'honey' as const, title: 'Next scan: check-in', detail: `${firstName(child.name)} has not arrived yet today.` };

  return (
    <Screen header={<ScreenHeader title="Check-in / Check-out" subtitle="Scan the QR code at the daycare entrance" />}>
      <ChildSwitcher items={childrenList} selectedId={child.id} onSelect={selectChild} />

      <View style={styles.scanner}>
        {result ? (
          <View style={styles.message}>
            <IconTile icon={result.ok ? 'check' : 'alert'} tone={result.ok ? 'green' : 'red'} size={64} />
            <AppText variant="highlight" color="textOnPrimary" style={styles.center}>{result.title}</AppText>
            <AppText color="textOnPrimary" style={styles.center}>{result.detail}</AppText>
            <View style={styles.action}>
              <Button title="Scan again" icon="qr" variant="accent" onPress={scanAgain} />
            </View>
          </View>
        ) : !permission ? (
          <View style={styles.message}>
            <AppText color="textOnPrimary">Loading camera…</AppText>
          </View>
        ) : !permission.granted ? (
          <View style={styles.message}>
            <Icon name="camera" size={48} color={colors.accent} />
            <AppText variant="bodyStrong" color="textOnPrimary" style={styles.center}>Camera access is needed</AppText>
            <AppText color="textOnPrimary" style={styles.center}>
              {permission.canAskAgain
                ? 'Allow the camera to scan the QR code at the entrance.'
                : 'Camera access was denied. Turn it on in your phone settings.'}
            </AppText>
            <View style={styles.action}>
              <Button
                title={permission.canAskAgain ? 'Allow camera' : 'Open settings'}
                icon="camera"
                variant="accent"
                onPress={permission.canAskAgain ? requestPermission : () => Linking.openSettings()}
              />
            </View>
          </View>
        ) : !focused ? (
          <View style={styles.message} />
        ) : (
          <>
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={onScanned}
            />
            <View style={styles.overlay} pointerEvents="none">
              <View style={styles.frame} />
              <AppText variant="label" color="textOnPrimary" style={styles.hint}>Point the camera at the code</AppText>
            </View>
          </>
        )}
      </View>

      <Card>
        <View style={styles.cardRow}>
          <IconTile icon={today.icon} tone={today.tone} size={40} />
          <View style={styles.flex}>
            <AppText variant="bodyStrong">{today.title}</AppText>
            <AppText variant="small" color="textSecondary">{today.detail}</AppText>
          </View>
        </View>
        <AppText variant="caption" color="textSecondary">
          Only one check-in and one check-out per day. Each scan is recorded with the time and the guardian who made it.
        </AppText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  scanner: {
    height: 340,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.primary,
  },
  action: { alignSelf: 'center' },
  message: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.lg },
  overlay: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  frame: { width: 220, height: 220, borderWidth: 4, borderColor: colors.accent, borderRadius: radius.lg },
  hint: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: 'rgba(24, 35, 90, 0.6)' },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
