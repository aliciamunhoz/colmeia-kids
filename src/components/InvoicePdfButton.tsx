import { useState } from 'react';
import { Alert, Platform } from 'react-native';

import { useCurrentUser } from '@/context/AuthContext';
import { getChild, getGuardians, getRoom, useData } from '@/data';
import type { Invoice } from '@/types/models';
import { generateInvoicePdf } from '@/utils/invoicePdf';
import { Button, type ButtonVariant } from './Button';

type InvoicePdfButtonProps = {
  invoice: Invoice;
  variant?: ButtonVariant;
  fullWidth?: boolean;
  title?: string;
};

const showError = (message: string) => {
  if (Platform.OS === 'web') window.alert(`Could not generate the PDF\n\n${message}`);
  else Alert.alert('Could not generate the PDF', message);
};

export function InvoicePdfButton({ invoice, variant = 'secondary', fullWidth, title = 'Generate PDF' }: InvoicePdfButtonProps) {
  const { data } = useData();
  const { daycare } = useCurrentUser();
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (loading) return;
    const child = getChild(data, invoice.childId);
    const room = child ? getRoom(data, child.roomId) : undefined;
    const invoiceDaycare = data.daycares.find((d) => d.id === room?.daycareId) ?? daycare;
    setLoading(true);
    try {
      await generateInvoicePdf({
        invoice,
        daycare: invoiceDaycare,
        child,
        room,
        guardian: child ? getGuardians(data, child)[0] : undefined,
      });
    } catch (error) {
      showError(error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      title={loading ? 'Generating PDF…' : title}
      icon="download"
      variant={variant}
      fullWidth={fullWidth}
      disabled={loading}
      onPress={generate}
    />
  );
}
