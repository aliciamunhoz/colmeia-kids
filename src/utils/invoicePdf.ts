import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { invoiceTemplate, type InvoiceDocument } from './invoiceTemplate';

function printHtmlOnWeb(html: string) {
  return new Promise<void>((resolve, reject) => {
    const frame = document.createElement('iframe');
    frame.style.position = 'fixed';
    frame.style.width = '0';
    frame.style.height = '0';
    frame.style.border = '0';
    document.body.appendChild(frame);
    const win = frame.contentWindow;
    if (!win) {
      frame.remove();
      reject(new Error('Could not open the print preview.'));
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
    setTimeout(() => {
      win.focus();
      win.print();
      setTimeout(() => frame.remove(), 1000);
      resolve();
    }, 250);
  });
}

export async function generateInvoicePdf(doc: InvoiceDocument) {
  const html = invoiceTemplate(doc);

  if (Platform.OS === 'web') {
    await printHtmlOnWeb(html);
    return null;
  }

  const { uri: printedUri } = await Print.printToFileAsync({ html });

  try {
    const uri = await copyToAppCache(printedUri, doc.invoice.number);
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: doc.invoice.number });
      return uri;
    }
  } catch {
    if (Platform.OS !== 'android') throw new Error('Could not share the PDF.');
  }

  await Print.printAsync({ html });
  return printedUri;
}

async function copyToAppCache(uri: string, name: string) {
  if (!FileSystem.cacheDirectory) return uri;
  const target = `${FileSystem.cacheDirectory}${name.replace(/[^\w-]+/g, '-')}.pdf`;
  await FileSystem.deleteAsync(target, { idempotent: true });
  await FileSystem.copyAsync({ from: uri, to: target });
  return target;
}
