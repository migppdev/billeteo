import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { calendarDays, capitalize, dateKey, fullDayLabel, monthLabel } from './model';
import { color, Copy, IconButton } from './ui';

const weekdays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
export default function Calendar({ month, selected, today, counts, onMonth, onDay, onToday }: {
  month: Date; selected: string; today: string; counts: Map<string, number>;
  onMonth: (month: Date) => void; onDay: (day: Date) => void; onToday: () => void;
}) {
  const dates = calendarDays(month);
  function moveMonth(amount: number) {
    onMonth(new Date(month.getFullYear(), month.getMonth() + amount, 1, 12));
  }
  return <View style={s.card}>
    <View style={s.cardHead}>
      <View style={s.row}>
        <View style={s.icon}><CalendarDays size={20} color={color.dark} /></View>
        <Copy weight="heavy" accessibilityRole="header" style={s.title}>Calendario</Copy>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Ir a hoy" onPress={onToday}
        style={({ pressed }) => [s.today, pressed && { opacity: 0.65 }]}>
        <Copy weight="heavy" style={{ color: color.dark, fontSize: 14 }}>Hoy</Copy>
      </Pressable>
    </View>
    <View style={s.month}>
      <Copy weight="heavy" style={{ flex: 1, fontSize: 19 }} accessibilityLiveRegion="polite">
        {capitalize(monthLabel.format(month))}
      </Copy>
      <IconButton icon={ChevronLeft} label="Mes anterior" onPress={() => moveMonth(-1)} />
      <IconButton icon={ChevronRight} label="Mes siguiente" onPress={() => moveMonth(1)} />
    </View>
    <View style={s.week}>
      {weekdays.map(day => <View key={day} style={s.cell}>
        <Copy weight="bold" style={s.weekday}>{day}</Copy>
      </View>)}
    </View>
    {Array.from({ length: dates.length / 7 }, (_, index) => <View key={index} style={s.week}>
      {dates.slice(index * 7, index * 7 + 7).map(date => {
        const key = dateKey(date);
        const active = selected === key;
        const hasTickets = counts.get(key) || 0;
        const inMonth = date.getMonth() === month.getMonth();
        const isToday = key === today;
        return <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: active }}
          accessibilityLabel={`${fullDayLabel.format(date)}${isToday ? ', hoy' : ''}${hasTickets ? `, ${hasTickets} ${hasTickets === 1 ? 'billete' : 'billetes'}` : ''}`}
          onPress={() => onDay(date)}
          style={({ pressed }) => [s.cell, s.day, pressed && { opacity: 0.7 }]}>
          <View style={[s.number, isToday && s.current, active && s.active]}>
            <Copy weight={active || hasTickets ? 'heavy' : 'bold'} style={{
              color: active ? color.white : inMonth ? color.ink : '#667788', fontSize: 16,
            }}>{date.getDate()}</Copy>
            <View style={[s.dot, { backgroundColor: hasTickets ? active ? color.green : '#538a3a' : 'transparent' }]} />
          </View>
        </Pressable>;
      })}
    </View>)}
    <View style={[s.row, s.legend]}>
      <View style={[s.dot, { backgroundColor: '#538a3a', marginTop: 0 }]} />
      <Copy weight="medium" style={{ color: color.muted, fontSize: 13 }}>Días con billetes</Copy>
    </View>
  </View>;
}

const s = StyleSheet.create({
  card: { backgroundColor: color.white, borderWidth: 1, borderColor: color.line, borderRadius: 20,
    paddingHorizontal: 20, paddingTop: 17, paddingBottom: 16 },
  cardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  icon: { width: 39, height: 39, backgroundColor: color.tint, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 23, letterSpacing: -0.75, flexShrink: 1 },
  today: { paddingHorizontal: 14, paddingVertical: 9, backgroundColor: '#eff5e9', borderRadius: 10,
    justifyContent: 'center', minHeight: 44 },
  month: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 20, marginBottom: 7 },
  week: { flexDirection: 'row', marginHorizontal: -5 },
  cell: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center' },
  weekday: { paddingVertical: 8, color: color.muted, fontSize: 13 },
  day: { minHeight: 45 },
  number: { minWidth: 34, height: 39, paddingHorizontal: 4, paddingTop: 3, borderRadius: 11, borderWidth: 1,
    borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  current: { borderColor: '#91a5b6' },
  active: { backgroundColor: color.dark, borderColor: color.dark },
  dot: { width: 5, height: 5, borderRadius: 3, marginTop: 2 },
  legend: { borderTopWidth: 1, borderTopColor: color.line, paddingTop: 13, marginTop: 13 },
});
