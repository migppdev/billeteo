import '@expo/metro-runtime';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Image, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { useFonts, Manrope_400Regular, Manrope_600SemiBold, Manrope_700Bold, Manrope_800ExtraBold } from '@expo-google-fonts/manrope';
import { getDocumentAsync, type DocumentPickerAsset } from 'expo-document-picker';
import { randomUUID } from 'expo-crypto';
import { CalendarDays, Download, FileText, LockKeyhole, PencilLine, Plus, Search, Share2, Ticket, Trash2, X } from 'lucide-react-native';
import Calendar from './src/Calendar';
import PdfPane from './src/PdfPane';
import TicketCard from './src/TicketCard';
import TicketEditor from './src/TicketEditor';
import { byTravelDate, capitalize, dateKey, dayLabel, examples, parseDate, ticketTitle, type Ticket as TravelTicket, type TicketFields } from './src/model';
import { deleteTicket, examplesHidden, exportPdf, hideExamples, loadTickets, readPdf, saveTicket } from './src/storage';
import { Button, color, Copy, IconButton, Pill } from './src/ui';

type Tab = 'calendar' | 'wallet';
type Sheet = { type: 'edit'; asset?: DocumentPickerAsset; ticket?: TravelTicket }
  | { type: 'detail' | 'delete'; ticket: TravelTicket };

function PdfContent({ ticket }: { ticket: TravelTicket }) {
  const [pdf, setPdf] = useState('');
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    readPdf(ticket).then(data => { if (active) setPdf(data); }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [ticket]);
  return pdf ? <PdfPane data={pdf} /> : <View style={s.pdfStatus}><Copy accessibilityRole={failed ? 'alert' : 'text'}>
    {failed ? 'No se pudo leer el PDF guardado.' : 'Abriendo billete…'}
  </Copy></View>;
}

function Navigation({ tab, onChange, wide }: { tab: Tab; onChange: (tab: Tab) => void; wide: boolean }) {
  return <View style={[s.nav, !wide && s.navMobile]} accessibilityRole="tablist">
    {([
      { id: 'calendar', label: 'Calendario', Icon: CalendarDays },
      { id: 'wallet', label: 'Mis billetes', Icon: Ticket },
    ] as const).map(({ id, label, Icon }) => {
      const active = tab === id;
      return <Pressable key={id} onPress={() => onChange(id)} accessibilityRole="tab" accessibilityState={{ selected: active }}
        style={({ pressed }) => [s.navItem, !wide && s.navItemMobile, active && s.navActive, pressed && { opacity: 0.7 }]}>
        <Icon size={19} color={active ? color.dark : color.muted} strokeWidth={2} />
        <Copy weight={active ? 'heavy' : 'bold'} style={{ color: active ? color.dark : color.muted, fontSize: 14 }}>{label}</Copy>
      </Pressable>;
    })}
  </View>;
}

function Empty({ title, description, onAdd }: { title: string; description: string; onAdd?: () => void }) {
  return <View style={s.empty}>
    <View style={s.emptyIcon}><Ticket size={26} color={color.dark} /></View>
    <Copy accessibilityRole="header" weight="heavy" style={{ fontSize: 19, textAlign: 'center' }}>{title}</Copy>
    <Copy style={{ color: color.muted, textAlign: 'center' }}>{description}</Copy>
    {onAdd && <Button label="Añadir PDF" icon={Plus} kind="secondary" compact onPress={onAdd} style={{ marginTop: 6 }} />}
  </View>;
}

function Wallet() {
  const { width } = useWindowDimensions();
  const wide = width >= 850;
  const [ready] = useFonts({ Manrope: Manrope_400Regular, ManropeMedium: Manrope_600SemiBold,
    ManropeBold: Manrope_700Bold, ManropeHeavy: Manrope_800ExtraBold });
  const [today, setToday] = useState(() => dateKey(new Date()));
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(() => parseDate(today));
  const [tab, setTab] = useState<Tab>('calendar');
  const [tickets, setTickets] = useState<TravelTicket[]>([]);
  const [demo, setDemo] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [editorExpanded, setEditorExpanded] = useState(false);
  const [message, setMessage] = useState('');
  const [sheetMessage, setSheetMessage] = useState('');
  const [query, setQuery] = useState('');
  const [deleting, setDeleting] = useState(false);
  const picking = useRef(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const boardY = useRef(0);
  const agendaY = useRef(0);

  useEffect(() => {
    if (Platform.OS === 'web') {
      document.documentElement.lang = 'es';
      document.querySelector('meta[name="viewport"]')?.setAttribute('content', 'width=device-width, initial-scale=1, viewport-fit=cover');
    }
    Promise.all([loadTickets(), examplesHidden()]).then(([saved, hidden]) => {
      setTickets(saved);
      setDemo(!hidden && saved.length === 0);
    }).catch(() => setMessage('No se pudo abrir la cartera de este dispositivo.'))
      .finally(() => setLoaded(true));
    const refresh = () => setToday(dateKey(new Date()));
    const subscription = AppState.addEventListener('change', state => { if (state === 'active') refresh(); });
    const timer = setInterval(refresh, 60_000);
    return () => { subscription.remove(); clearInterval(timer); };
  }, []);

  const available = useMemo(() => [...tickets, ...(demo ? examples(parseDate(today)) : [])].sort(byTravelDate), [tickets, demo, today]);
  const counts = useMemo(() => {
    const result = new Map<string, number>();
    for (const ticket of available) result.set(ticket.date, (result.get(ticket.date) || 0) + 1);
    return result;
  }, [available]);
  const departures = available.filter(ticket => ticket.date === selected);
  const normalize = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const matching = available.filter(ticket =>
    normalize([ticket.origin, ticket.destination, ticket.name, ticket.operator, ticket.fileName].join(' ')).includes(normalize(query.trim())));
  const groups = new Map<string, TravelTicket[]>();
  for (const ticket of matching) {
    const group = groups.get(ticket.date) || [];
    group.push(ticket);
    groups.set(ticket.date, group);
  }

  function show(next: Sheet | null) {
    setSheetMessage('');
    setEditorExpanded(false);
    setSheet(next);
  }
  function changeTab(next: Tab) {
    setTab(next);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }
  function selectDay(day: Date, scrollToTickets = false) {
    setSelected(dateKey(day));
    setMonth(day);
    if (!wide && scrollToTickets) {
      requestAnimationFrame(() => scroll.current?.scrollTo({ y: boardY.current + agendaY.current, animated: true }));
    }
  }
  async function pick() {
    if (picking.current) return;
    picking.current = true;
    setMessage('');
    try {
      const result = await getDocumentAsync({ type: 'application/pdf', multiple: false, copyToCacheDirectory: true });
      if (result.canceled) return;
      const asset = result.assets[0];
      show({ type: 'edit', asset });
    } catch {
      setMessage('No se pudo seleccionar el archivo. Vuelve a intentarlo.');
    } finally {
      picking.current = false;
    }
  }
  async function persist(fields: TicketFields) {
    if (sheet?.type !== 'edit') return;
    const updated = {
      ...fields, id: sheet.ticket?.id || randomUUID(), fileName: sheet.asset?.name || sheet.ticket?.fileName || 'billete.pdf',
    };
    await saveTicket(updated, sheet.asset);
    setTickets(current => [...current.filter(t => t.id !== updated.id), updated]);
    if (demo) {
      setDemo(false);
      void hideExamples().catch(() => {});
    }
    show(null);
    changeTab('calendar');
    selectDay(parseDate(updated.date), true);
    setMessage('Billete guardado.');
  }
  async function discardExamples() {
    try {
      await hideExamples();
      setDemo(false);
      setMessage('');
    } catch {
      setMessage('No se pudo guardar este cambio.');
    }
  }
  async function discard(ticket: TravelTicket) {
    if (deleting) return;
    setDeleting(true);
    try {
      await deleteTicket(ticket);
      setTickets(current => current.filter(t => t.id !== ticket.id));
      show(null);
      setMessage('Billete eliminado.');
    } catch {
      setSheetMessage('No se pudo eliminar el billete. Vuelve a intentarlo.');
    } finally {
      setDeleting(false);
    }
  }
  async function share(ticket: TravelTicket) {
    setSheetMessage('');
    try { await exportPdf(ticket); } catch { setSheetMessage('No se pudo compartir o descargar el archivo.'); }
  }

  if (!ready) return <View style={[s.app, s.pdfStatus]}><Copy>Cargando Billeteo…</Copy></View>;

  return <SafeAreaView style={s.app} edges={['top', 'left', 'right', 'bottom']}>
    <StatusBar style="dark" />
    <View style={s.header}>
      <View style={[s.headerInner, !wide && { paddingHorizontal: 15 }]}>
        <Pressable onPress={() => changeTab('calendar')} accessibilityRole="button" accessibilityLabel="Billeteo, ir al calendario"
          style={({ pressed }) => [s.brand, pressed && { opacity: 0.7 }]}>
          <View style={s.brandIcon}><Ticket size={23} color={color.dark} strokeWidth={2.25} /></View>
          <Copy weight="heavy" style={s.wordmark}>Billeteo</Copy>
        </Pressable>
        {wide && <Navigation tab={tab} onChange={changeTab} wide />}
        <Button label={wide ? 'Añadir billete' : 'Añadir PDF'} icon={Plus} onPress={() => void pick()} compact={!wide} />
      </View>
    </View>

    <ScrollView ref={scroll} contentContainerStyle={[s.content, !wide && s.contentMobile]} keyboardShouldPersistTaps="handled">
      {!!message && <View style={s.message}><Copy accessibilityRole="alert" weight="bold" style={{ flex: 1 }}>{message}</Copy>
        <IconButton icon={X} label="Cerrar aviso" onPress={() => setMessage('')} /></View>}

      {tab === 'calendar' ? <>
        <View style={[s.hero, !wide && s.heroMobile]}>
          <Image source={require('./assets/tren.webp')} style={[s.heroImage, !wide && { width: '100%' }]} resizeMode="cover" accessible={false} />
          <LinearGradient colors={wide ? ['#102744', '#102744', '#102744B8', '#10274400'] : ['#102744', '#102744F2', '#10274465']}
            locations={wide ? [0, 0.36, 0.63, 1] : [0, 0.43, 1]} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
          <View style={s.heroText}>
            <View style={s.heroDate}><CalendarDays size={16} color={color.green} />
              <Copy weight="bold" style={{ color: '#e5f7c7', fontSize: 13 }}>{capitalize(dayLabel.format(parseDate(today)))}</Copy></View>
            <Copy weight="heavy" accessibilityRole="header" style={[s.heroTitle, !wide && s.heroTitleMobile]}>Tus billetes,{'\n'}siempre a mano.</Copy>
            <Copy weight="medium" style={[s.heroBody, !wide && { fontSize: 14, maxWidth: 250 }]}>Organiza y encuentra tus viajes en un solo lugar.</Copy>
          </View>
        </View>

        <View style={[s.board, wide && s.boardWide]} onLayout={event => { boardY.current = event.nativeEvent.layout.y; }}>
          <View style={wide && { flex: 0.94, minWidth: 0 }}>
            <Calendar {...{ month, selected, today, counts }} onMonth={setMonth}
              onDay={day => selectDay(day, true)} onToday={() => selectDay(parseDate(today))} />
          </View>
          <View style={[s.agenda, wide && { flex: 1.15, minWidth: 0 }]} onLayout={event => { agendaY.current = event.nativeEvent.layout.y; }}>
            <View style={s.agendaHead}>
              <View style={s.agendaHeading}>
                <View style={s.smallIcon}><Ticket size={20} color={color.dark} /></View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Copy accessibilityRole="header" weight="heavy" style={s.heading}>Billetes del día</Copy>
                  <Copy weight="medium" style={s.subheading}>{capitalize(dayLabel.format(parseDate(selected)))}</Copy>
                </View>
              </View>
              <Pill green={departures.length > 0}>{departures.length} {departures.length === 1 ? 'billete' : 'billetes'}</Pill>
            </View>
            {!loaded ? <Copy style={s.subheading}>Cargando billetes…</Copy> : departures.length ?
              departures.map(ticket => <TicketCard key={ticket.id} ticket={ticket} onOpen={() => show({ type: 'detail', ticket })} />) :
              <Empty title="Sin billetes para este día" description="Puedes añadir un PDF a esta fecha." onAdd={() => void pick()} />}
            {demo && <View style={s.exampleNote}>
              <Copy style={{ flex: 1, color: color.muted, fontSize: 13 }}>Estás viendo billetes de ejemplo.</Copy>
              <Pressable onPress={() => void discardExamples()} accessibilityRole="button" style={s.textButton}>
                <Copy weight="heavy" style={{ color: color.dark, fontSize: 13 }}>Quitar ejemplos</Copy>
              </Pressable>
            </View>}
          </View>
        </View>
      </> : <View style={s.wallet}>
        <View style={s.walletTitle}>
          <View style={s.smallIcon}><Ticket size={21} color={color.dark} /></View>
          <Copy accessibilityRole="header" weight="heavy" style={s.heading}>Mis billetes</Copy>
          <Pill green>{available.length} {available.length === 1 ? 'billete' : 'billetes'}</Pill>
        </View>
        {available.length > 0 && <View style={s.search}><Search size={20} color={color.muted} />
          <TextInput value={query} onChangeText={setQuery} accessibilityLabel="Buscar billetes"
            placeholder="Buscar por ciudad, compañía o nombre" placeholderTextColor={color.muted} style={s.searchInput} />
          {!!query && <IconButton icon={X} label="Limpiar búsqueda" onPress={() => setQuery('')} />}
        </View>}
        {Array.from(groups.entries()).map(([date, items]) => <View key={date} style={s.walletGroup}>
          <Copy weight="heavy" accessibilityRole="header" style={{ fontSize: 17 }}>{capitalize(dayLabel.format(parseDate(date)))}</Copy>
          {items.map(ticket => <TicketCard key={ticket.id} ticket={ticket} onOpen={() => show({ type: 'detail', ticket })} />)}
        </View>)}
        {loaded && !matching.length && <Empty title={query ? 'Sin resultados' : 'Aún no tienes billetes'}
          description={query ? 'Prueba con otra búsqueda.' : 'Añade un PDF para encontrarlo cuando lo necesites.'}
          onAdd={query ? undefined : () => void pick()} />}
        {demo && <View style={s.exampleNote}><Copy style={{ color: color.muted }}>Billetes de ejemplo</Copy>
          <Button label="Quitar ejemplos" kind="secondary" compact onPress={() => void discardExamples()} /></View>}
      </View>}

      <View style={s.footer}><LockKeyhole size={15} color={color.muted} />
        <Copy weight="medium" style={s.footerText}>Tus billetes se guardan en este dispositivo.</Copy></View>
    </ScrollView>

    {!wide && <View style={s.bottom}><Navigation tab={tab} onChange={changeTab} wide={false} /></View>}

    <Modal visible={!!sheet} animationType="fade" transparent onRequestClose={() => show(null)}>
      <SafeAreaView style={[s.overlay, wide && s.overlayWide]}>
        {sheet && <View accessibilityViewIsModal style={[s.sheet, wide && s.sheetWide,
          wide && sheet.type === 'edit' && !editorExpanded && s.sheetShort,
          wide && (sheet.type === 'delete' || (sheet.type === 'detail' && sheet.ticket.example)) && s.sheetShort]}>
          <View style={s.sheetHead}>
            <Copy accessibilityRole="header" weight="heavy" style={[s.heading, { flex: 1 }]}>{sheet.type === 'edit' ?
              sheet.ticket ? 'Editar billete' : 'Añadir billete' : sheet.type === 'delete' ? 'Eliminar billete' : 'Tu billete'}</Copy>
            <IconButton icon={X} label="Cerrar" onPress={() => show(null)} />
          </View>
          {sheet.type === 'edit' && <TicketEditor key={sheet.ticket?.id || sheet.asset?.uri}
            ticket={sheet.ticket} asset={sheet.asset} date={selected} onSave={persist} onExpanded={setEditorExpanded} />}
          {sheet.type === 'detail' && <>
            <View style={s.detail}>
              <Copy weight="heavy" style={{ fontSize: 23 }}>{ticketTitle(sheet.ticket)}</Copy>
              <Copy style={{ color: color.muted }}>{capitalize(dayLabel.format(parseDate(sheet.ticket.date)))}
                {sheet.ticket.time ? ` · ${sheet.ticket.time}` : ''}</Copy>
              {!!sheet.ticket.fileName && <Copy weight="bold" numberOfLines={1} style={{ fontSize: 13, color: color.muted }}>{sheet.ticket.fileName}</Copy>}
            </View>
            {sheet.ticket.example ? <Empty title="Billete de ejemplo" description="Añade un PDF para ver aquí el billete original." onAdd={() => {
              show(null);
              void pick();
            }} /> : <>
              <PdfContent key={sheet.ticket.id} ticket={sheet.ticket} />
              {!!sheetMessage && <Copy accessibilityRole="alert" style={s.sheetError}>{sheetMessage}</Copy>}
              <View style={s.actions}>
                <Button label={Platform.OS === 'web' ? 'Descargar PDF' : 'Compartir PDF'} icon={Platform.OS === 'web' ? Download : Share2}
                  compact onPress={() => void share(sheet.ticket)} />
                <Button label="Editar" icon={PencilLine} kind="secondary" compact onPress={() => show({ type: 'edit', ticket: sheet.ticket })} />
                <Button label="Eliminar" icon={Trash2} kind="secondary" compact onPress={() => show({ type: 'delete', ticket: sheet.ticket })} />
              </View>
            </>}
          </>}
          {sheet.type === 'delete' && <View style={s.delete}>
            <Copy>Se eliminará «{ticketTitle(sheet.ticket)}» de este dispositivo.</Copy>
            {!!sheetMessage && <Copy accessibilityRole="alert" style={{ color: '#93272c' }}>{sheetMessage}</Copy>}
            <View style={s.actions}>
              <Button label="Cancelar" kind="secondary" onPress={() => show({ type: 'detail', ticket: sheet.ticket })} />
              <Button label="Eliminar billete" icon={Trash2} kind="danger" disabled={deleting} onPress={() => void discard(sheet.ticket)} />
            </View>
          </View>}
        </View>}
      </SafeAreaView>
    </Modal>
  </SafeAreaView>;
}

export default function App() {
  return <SafeAreaProvider><Wallet /></SafeAreaProvider>;
}

const s = StyleSheet.create({
  app: { flex: 1, backgroundColor: color.bg },
  header: { backgroundColor: color.white, borderBottomWidth: 1, borderBottomColor: color.line },
  headerInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: 8, maxWidth: 1216, width: '100%', alignSelf: 'center', minHeight: 73, paddingHorizontal: 32, paddingVertical: 10 },
  brand: { flexDirection: 'row', alignItems: 'center', minHeight: 48, gap: 8, flexShrink: 1 },
  brandIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: color.green, alignItems: 'center', justifyContent: 'center' },
  wordmark: { fontSize: 24, letterSpacing: -1.05, color: color.dark, flexShrink: 1 },
  nav: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  navItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 45,
    borderRadius: 10, paddingHorizontal: 15, paddingVertical: 7 },
  navActive: { backgroundColor: '#edf2f7' },
  navMobile: { alignSelf: 'center', width: '100%', justifyContent: 'center', maxWidth: 560, paddingHorizontal: 14 },
  navItemMobile: { flex: 1, paddingHorizontal: 5 },
  bottom: { borderTopWidth: 1, borderTopColor: color.line, backgroundColor: color.white, paddingVertical: 7 },
  content: { alignSelf: 'center', width: '100%', maxWidth: 1216, paddingHorizontal: 32, paddingTop: 32, paddingBottom: 8, gap: 25 },
  contentMobile: { paddingTop: 16, paddingHorizontal: 15, paddingBottom: 9, gap: 16 },
  hero: { position: 'relative', minHeight: 265, overflow: 'hidden', borderRadius: 23, justifyContent: 'center',
    backgroundColor: color.dark },
  heroMobile: { minHeight: 203, borderRadius: 17 },
  heroImage: { position: 'absolute', top: 0, right: 0, bottom: 0, width: '65%', height: '100%' },
  heroText: { paddingHorizontal: '4.4%', paddingVertical: 23, gap: 8, alignItems: 'flex-start' },
  heroDate: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: '#FFFFFF1A',
    borderWidth: 1, borderColor: '#FFFFFF28', paddingVertical: 6, paddingHorizontal: 9, borderRadius: 9 },
  heroTitle: { color: color.white, fontSize: 53, lineHeight: 58, letterSpacing: -2.35 },
  heroTitleMobile: { fontSize: 36, lineHeight: 39, letterSpacing: -1.5 },
  heroBody: { color: '#edf3fa', fontSize: 17, maxWidth: 410 },
  board: { gap: 16 },
  boardWide: { flexDirection: 'row', alignItems: 'flex-start', gap: 24 },
  agenda: { padding: 18, borderRadius: 20, borderWidth: 1, borderColor: color.line, backgroundColor: color.white, gap: 11 },
  agendaHead: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingBottom: 3 },
  agendaHeading: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  smallIcon: { width: 39, height: 39, backgroundColor: color.tint, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  heading: { fontSize: 23, letterSpacing: -0.75 },
  subheading: { fontSize: 14, color: color.muted, marginTop: 2 },
  exampleNote: { minHeight: 38, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: 8, paddingTop: 4, paddingHorizontal: 2 },
  textButton: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 2, flexShrink: 1 },
  empty: { alignItems: 'center', borderWidth: 1, borderColor: color.line, borderRadius: 14, borderStyle: 'dashed',
    gap: 7, padding: 19, backgroundColor: color.softer },
  emptyIcon: { width: 46, height: 46, backgroundColor: color.tint, alignItems: 'center', justifyContent: 'center', borderRadius: 13 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 42, gap: 8, paddingBottom: 6 },
  footerText: { fontSize: 13, color: color.muted, textAlign: 'center', flexShrink: 1 },
  wallet: { gap: 17, width: '100%', maxWidth: 760, alignSelf: 'center', borderRadius: 20, padding: 19, backgroundColor: color.white,
    borderWidth: 1, borderColor: color.line },
  walletTitle: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10 },
  walletGroup: { gap: 8 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 11,
    borderWidth: 1, borderColor: color.line, borderRadius: 11 },
  searchInput: { minHeight: 48, fontSize: 16, fontFamily: 'Manrope', paddingVertical: 8, flex: 1, minWidth: 0, color: color.ink },
  message: { flexDirection: 'row', alignItems: 'center', minHeight: 49, gap: 8,
    backgroundColor: '#edf5e6', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 3 },
  overlay: { flex: 1, backgroundColor: '#102744A0', alignItems: 'center', justifyContent: 'center' },
  overlayWide: { padding: 23 },
  sheet: { flex: 1, width: '100%', backgroundColor: color.white, overflow: 'hidden' },
  sheetWide: { maxWidth: 640, maxHeight: 780, borderRadius: 20 },
  sheetShort: { maxHeight: 407 },
  sheetHead: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 18, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: color.line },
  detail: { paddingHorizontal: 18, paddingVertical: 11, gap: 4 },
  pdfStatus: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 14 },
  actions: { paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', flexWrap: 'wrap', gap: 7,
    borderTopWidth: 1, borderTopColor: color.line },
  sheetError: { padding: 11, color: '#93272c' },
  delete: { padding: 19, gap: 16 },
});
