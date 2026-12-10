import { ArrowRight, BusFront, CalendarDays, ChevronRight, Clock3, Plus, Ticket as TicketIcon, TramFront } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { capitalize, dayLabel, parseDate, ticketTitle, transportNames, type Ticket } from './model';
import { Button, color, Copy } from './ui';

export default function FeaturedTicket({ ticket, today, wide, loaded, onOpen, onAdd }: {
  ticket?: Ticket; today: string; wide: boolean; loaded: boolean; onOpen: (ticket: Ticket) => void; onAdd: () => void;
}) {
  if (!ticket) {
    return <View style={[s.empty, !wide && s.emptyMobile]}>
      <View style={s.emptyIcon}><TicketIcon color={color.dark} size={26} /></View>
      <Copy weight="heavy" accessibilityRole="header" style={[s.emptyTitle, { flex: 1 }]}>
        {loaded ? 'Sin billetes próximos' : 'Cargando billetes…'}
      </Copy>
      {loaded && <Button label="Añadir PDF" icon={Plus} onPress={onAdd} compact />}
    </View>;
  }

  const label = ticket.date === today ? 'Billete de hoy' : 'Próximo billete';
  const Icon = ticket.transport === 'train' ? TramFront : ticket.transport === 'bus' ? BusFront : TicketIcon;
  const hasRoute = !!(ticket.origin && ticket.destination);
  const transport = ticket.transport === 'other' ? ticket.operator :
    [transportNames[ticket.transport], ticket.operator].filter(Boolean).join(' · ');
  return <Pressable onPress={() => onOpen(ticket)} accessibilityRole="button"
    accessibilityLabel={`${label}: ${ticketTitle(ticket)}${ticket.time ? `, ${ticket.time}` : ''}${ticket.example ? ', ejemplo' : ''}. Ver billete`}
    style={({ pressed }) => [s.feature, !wide && s.mobile, pressed && { opacity: 0.88 }]}>
    <View style={s.content}>
      <View style={s.badges}>
        <Copy weight="heavy" style={s.label}>{label}</Copy>
        {ticket.example && <Copy weight="bold" style={s.example}>Ejemplo</Copy>}
      </View>
      <View style={s.journey}>
        <View style={s.transport}><Icon color={color.dark} size={wide ? 30 : 23} strokeWidth={2} /></View>
        <View style={s.journeyInfo}>
          {!!transport && <Copy weight="bold" style={s.meta}>{transport}</Copy>}
          {hasRoute ? <View style={s.route}>
            <Copy weight="heavy" style={[s.title, !wide && s.titleMobile]}>{ticket.origin}</Copy>
            <ArrowRight size={wide ? 25 : 19} color={color.green} strokeWidth={2} />
            <Copy weight="heavy" style={[s.title, !wide && s.titleMobile]}>{ticket.destination}</Copy>
          </View> : <Copy weight="heavy" style={[s.title, !wide && s.titleMobile]}>{ticketTitle(ticket)}</Copy>}
        </View>
      </View>
      <View style={s.details}>
        <CalendarDays size={16} color={color.green} />
        <Copy weight="medium" style={s.date}>{capitalize(dayLabel.format(parseDate(ticket.date)))}</Copy>
        {!wide && !!ticket.time && <>
          <Clock3 size={15} color={color.green} />
          <Copy weight="bold" style={s.date}>{ticket.time}</Copy>
        </>}
      </View>
    </View>
    <View style={wide ? s.stub : s.mobileAction}>
      {wide && !!ticket.time && <>
        <Copy weight="bold" style={s.meta}>Salida</Copy>
        <Copy weight="heavy" style={s.time}>{ticket.time}</Copy>
      </>}
      <View style={s.open}>
        <Copy weight="heavy" style={{ color: color.dark, fontSize: 15 }}>Ver billete</Copy>
        <ChevronRight size={18} color={color.dark} strokeWidth={2.25} />
      </View>
    </View>
  </Pressable>;
}

const s = StyleSheet.create({
  feature: { borderRadius: 22, overflow: 'hidden', backgroundColor: color.dark, flexDirection: 'row', alignItems: 'stretch' },
  mobile: { borderRadius: 17, flexDirection: 'column' },
  content: { flex: 1, minWidth: 0, paddingVertical: 20, paddingHorizontal: '4%', gap: 13 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  label: { color: '#e5f7c7', fontSize: 14, paddingVertical: 5, paddingHorizontal: 10,
    borderRadius: 8, overflow: 'hidden', backgroundColor: '#ffffff18' },
  example: { color: '#e6edf7', fontSize: 12, paddingVertical: 5, paddingHorizontal: 9, borderRadius: 8,
    borderWidth: 1, borderColor: '#ffffff45' },
  journey: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  journeyInfo: { flex: 1, minWidth: 0, gap: 1 },
  transport: { width: 52, height: 52, borderRadius: 13, backgroundColor: color.green, alignItems: 'center', justifyContent: 'center' },
  route: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  title: { color: color.white, fontSize: 43, letterSpacing: -1.5, flexShrink: 1 },
  titleMobile: { fontSize: 26, letterSpacing: -0.75 },
  meta: { color: '#d8e4f2', fontSize: 14 },
  details: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 7 },
  date: { color: color.white, fontSize: 15, flexShrink: 1 },
  stub: { backgroundColor: '#1e3958', borderLeftWidth: 1, borderLeftColor: '#879ab0', borderStyle: 'dashed',
    alignItems: 'flex-start', alignSelf: 'stretch', justifyContent: 'center', minWidth: 204, padding: 21, gap: 4 },
  time: { color: color.white, fontSize: 31, fontVariant: ['tabular-nums'], marginBottom: 8 },
  mobileAction: { paddingHorizontal: '4%', paddingBottom: 17 },
  open: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', justifyContent: 'center', gap: 7,
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, minHeight: 44, backgroundColor: color.green },
  empty: { backgroundColor: color.white, borderWidth: 1, borderColor: color.line, borderRadius: 18,
    flexDirection: 'row', padding: 18, alignItems: 'center', flexWrap: 'wrap', gap: 9 },
  emptyMobile: { padding: 12 },
  emptyIcon: { width: 38, height: 38, backgroundColor: color.tint, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 20, minWidth: 100 },
});
