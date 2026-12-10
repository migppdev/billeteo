import type { DocumentPickerAsset } from 'expo-document-picker';
import type { Ticket } from './model';

type StoredTicket = Ticket & { pdf: Blob };
const db = new Promise<IDBDatabase>((resolve, reject) => {
  const request = indexedDB.open('billeteo', 1);
  request.onupgradeneeded = () => request.result.createObjectStore('tickets', { keyPath: 'id' });
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});
async function transact<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>) {
  const database = await db;
  return new Promise<T>((resolve, reject) => {
    const transaction = database.transaction('tickets', mode);
    const request = action(transaction.objectStore('tickets'));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(transaction.error || request.error);
  });
}
const stored = (id: string) => transact<StoredTicket | undefined>('readonly', store => store.get(id));
export async function loadTickets() {
  const results = await transact<StoredTicket[]>('readonly', store => store.getAll());
  return results.map(({ pdf, ...ticket }) => ticket);
}
export async function saveTicket(ticket: Ticket, asset?: DocumentPickerAsset) {
  const pdf = asset ? asset.file || await fetch(asset.uri).then(response => response.blob()) : (await stored(ticket.id))?.pdf;
  if (!pdf || !(await pdf.slice(0, 1024).text()).includes('%PDF-')) throw new Error('Elige un archivo PDF válido.');
  await transact('readwrite', store => store.put({ ...ticket, pdf }));
}
export async function deleteTicket(ticket: Ticket) {
  await transact('readwrite', store => store.delete(ticket.id));
}
async function pdfFor(ticket: Ticket) {
  const entry = await stored(ticket.id);
  if (!entry?.pdf) throw new Error('No se encuentra el PDF de este billete.');
  return entry.pdf;
}
export async function readPdf(ticket: Ticket) {
  const pdf = await pdfFor(ticket);
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(pdf);
  });
}
export async function exportPdf(ticket: Ticket) {
  const url = URL.createObjectURL(await pdfFor(ticket));
  const link = document.createElement('a');
  link.href = url;
  link.download = ticket.fileName;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
export async function examplesHidden() {
  return localStorage.getItem('billeteo.hideExamples') === '1';
}
export async function hideExamples() {
  localStorage.setItem('billeteo.hideExamples', '1');
}
