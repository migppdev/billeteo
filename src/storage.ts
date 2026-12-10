import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { isAvailableAsync, shareAsync } from 'expo-sharing';
import type { DocumentPickerAsset } from 'expo-document-picker';
import type { Ticket } from './model';

const prefix = 'billeteo.ticket.';
const examplesKey = 'billeteo.hideExamples';
const folder = () => new Directory(Paths.document, 'tickets');
const pdfFile = (id: string) => new File(folder(), `${id}.pdf`);

export async function loadTickets() {
  const keys = (await AsyncStorage.getAllKeys()).filter(key => key.startsWith(prefix));
  const records = keys.length ? await AsyncStorage.multiGet(keys) : [];
  return records.flatMap(([, data]) => data ? [JSON.parse(data) as Ticket] : []);
}
export async function saveTicket(ticket: Ticket, source?: DocumentPickerAsset) {
  if (!source) {
    await AsyncStorage.setItem(prefix + ticket.id, JSON.stringify(ticket));
    return;
  }
  folder().create({ idempotent: true, intermediates: true });
  const selectedFile = new File(source.uri);
  const target = pdfFile(ticket.id);
  const handle = selectedFile.open();
  try {
    const header = await handle.readBytes(Math.min(1024, selectedFile.size));
    if (!Array.from(header, byte => String.fromCharCode(byte)).join('').includes('%PDF-')) {
      throw new Error('Elige un archivo PDF válido.');
    }
  } finally {
    handle.close();
  }
  try {
    await selectedFile.copy(target);
    await AsyncStorage.setItem(prefix + ticket.id, JSON.stringify(ticket));
  } catch (error) {
    if (target.exists) target.delete();
    throw error;
  }
}
export async function deleteTicket(ticket: Ticket) {
  await AsyncStorage.removeItem(prefix + ticket.id);
  const file = pdfFile(ticket.id);
  if (file.exists) {
    try { file.delete(); } catch { /* The ticket has already been removed from the wallet. */ }
  }
}
export const readPdf = (ticket: Ticket) => pdfFile(ticket.id).base64();
export async function exportPdf(ticket: Ticket) {
  if (!(await isAvailableAsync())) throw new Error('La opción de compartir no está disponible en este dispositivo.');
  await shareAsync(pdfFile(ticket.id).uri, {
    mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Compartir billete',
  });
}
export async function examplesHidden() {
  return (await AsyncStorage.getItem(examplesKey)) === '1';
}
export async function hideExamples() {
  await AsyncStorage.setItem(examplesKey, '1');
}
