import { ArrowRight, BusFront, ChevronRight, Ticket as TicketIcon, TramFront } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { ticketTitle, transportNames, type Ticket } from './model';
import { color, Copy } from './ui';

export default function TicketCard({ ticket, onOpen }: { ticket: Ticket; onOpen: () => void }) {
  const isTrain = ticket.transport === 'train';
  const Icon = isTrain ? TramFront : ticket.transport === 'bus' ? BusFront : TicketIcon;
  const hasRoute = !!(ticket.origin && ticket.destination);
  const transport = ticket.transport === 'other' ? ticket.operator :
    [transportNames[ticket.transport], ticket.operator].filter(Boolean).join(' · ');
  return <Pressable onPress={onOpen} accessibilityRole="button"
    accessibilityLabel={`${ticket.example ? 'Billete de ejemplo: ' : 'Ver billete: '}${ticketTitle(ticket)}${ticket.time ? `, ${ticket.time}` : ''}`}
    style={({ pressed }) => [s.ticket, pressed && { backgroundColor: color.softer }]}>
    <View style={[s.icon, { backgroundColor: isTrain ? '#eaf2fe' : '#eff4e5' }]}>
      <Icon color={isTrain ? '#264e83' : '#46703b'} size={23} strokeWidth={2} />
    </View>
    <View style={s.info}>
      {!!transport && <Copy weight="bold" style={s.operator}>{transport}</Copy>}
      {hasRoute ? <View style={s.route}>
        <Copy weight="heavy" style={s.place}>{ticket.origin}</Copy>
        <ArrowRight size={15} strokeWidth={2.2} color={color.muted} />
        <Copy weight="heavy" style={s.place}>{ticket.destination}</Copy>
      </View> : <Copy weight="heavy" style={s.place}>{ticket.name}</Copy>}
    </View>
    <View style={s.stub}>
      {!!ticket.time && <Copy weight="heavy" style={s.time}>{ticket.time}</Copy>}
      <ChevronRight size={19} color={color.muted} />
    </View>
  </Pressable>;
}

const s = StyleSheet.create({
  ticket: { flexDirection: 'row', minHeight: 89, alignItems: 'center', borderWidth: 1,
    borderColor: color.line, borderRadius: 15, backgroundColor: color.white, padding: 11, gap: 10 },
  icon: { width: 43, height: 43, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, gap: 4, minWidth: 0 },
  operator: { fontSize: 12, color: color.muted },
  route: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 5 },
  place: { fontSize: 16, letterSpacing: -0.5, flexShrink: 1 },
  stub: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end',
    borderLeftWidth: 1, borderLeftColor: color.line, borderStyle: 'dashed', gap: 5, paddingLeft: 9, minHeight: 39 },
  time: { fontSize: 15, letterSpacing: -0.45, fontVariant: ['tabular-nums'] },
});
