export type Transport = 'train' | 'bus' | 'other';
export type Ticket = {
  id: string;
  date: string;
  time: string;
  origin: string;
  destination: string;
  operator: string;
  transport: Transport;
  name: string;
  fileName: string;
  example?: true;
};
export type TicketFields = Omit<Ticket, 'id' | 'fileName' | 'example'>;

export const transportNames: Record<Transport, string> = {
  train: 'Tren', bus: 'Autobús', other: 'Otro',
};
const pad = (num: number) => String(num).padStart(2, '0');
export const dateKey = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export function parseDate(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}
export function addDays(date: Date, count: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + count, 12);
}
export const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);
export const monthLabel = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' });
export const dayLabel = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
export const fullDayLabel = new Intl.DateTimeFormat('es-ES', { dateStyle: 'full' });
export function calendarDays(month: Date) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1, 12);
  const offset = (first.getDay() + 6) % 7;
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0, 12);
  const length = Math.ceil((offset + last.getDate()) / 7) * 7;
  return Array.from({ length }, (_, index) => addDays(first, index - offset));
}
export function examples(today: Date): Ticket[] {
  const journeys = [
    { day: 0, time: '07:45', origin: 'Valencia', destination: 'Madrid', operator: 'Renfe', transport: 'train' },
    { day: 0, time: '18:30', origin: 'Madrid', destination: 'Valencia', operator: 'Alsa', transport: 'bus' },
    { day: 3, time: '09:15', origin: 'Valencia', destination: 'Alicante', operator: 'Renfe', transport: 'train' },
    { day: 7, time: '08:30', origin: 'Valencia', destination: 'Castellón', operator: 'Renfe', transport: 'train' },
  ] satisfies Array<Pick<Ticket, 'time' | 'origin' | 'destination' | 'operator' | 'transport'> & { day: number }>;
  return journeys.map(({ day, ...journey }, index) => ({
    ...journey, id: `example-${index}`, date: dateKey(addDays(today, day)), example: true, name: '', fileName: '',
  }));
}
export function byTravelDate(a: Ticket, b: Ticket) {
  return a.date.localeCompare(b.date) || (a.time || '99:99').localeCompare(b.time || '99:99');
}
export const ticketTitle = (ticket: Ticket) =>
  ticket.origin && ticket.destination ? `${ticket.origin} → ${ticket.destination}` : ticket.name;
