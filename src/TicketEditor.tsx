import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import type { DocumentPickerAsset } from 'expo-document-picker';
import { ChevronDown, ChevronUp, FileText, Save } from 'lucide-react-native';
import DateField from './DateField';
import { transportNames, type Ticket, type TicketFields, type Transport } from './model';
import { Button, color, Copy } from './ui';

function Field({ label, value, onChange, placeholder, time = false }: {
  label: string; value: string; onChange: (value: string) => void; placeholder?: string; time?: boolean;
}) {
  return <View style={s.field}>
    <Copy weight="bold">{label}</Copy>
    <TextInput accessibilityLabel={label} value={value} onChangeText={onChange} placeholder={placeholder}
      placeholderTextColor="#687989" autoCorrect={false} style={s.input} maxLength={time ? 5 : 100}
      keyboardType={time ? 'numeric' : 'default'} />
  </View>;
}
export default function TicketEditor({ ticket, asset, date, onSave, onExpanded }: {
  ticket?: Ticket; asset?: DocumentPickerAsset; date: string;
  onSave: (fields: TicketFields) => Promise<void>;
  onExpanded: (expanded: boolean) => void;
}) {
  const [values, setValues] = useState<TicketFields>({
    date: ticket?.date || date, time: ticket?.time || '', name: ticket?.name || '',
    origin: ticket?.origin || '', destination: ticket?.destination || '',
    operator: ticket?.operator || '', transport: ticket?.transport || 'other',
  });
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof TicketFields>(key: K, value: TicketFields[K]) =>
    setValues(current => ({ ...current, [key]: value }));

  async function submit() {
    if (busy) return;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date)) {
      setError('Selecciona una fecha para este billete.');
      return;
    }
    if (values.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(values.time)) {
      setError('Escribe una hora válida, por ejemplo 07:45.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await onSave({
        ...values, name: values.name.trim() || (asset?.name || ticket?.fileName || '').replace(/\.pdf$/i, '').trim() || 'Billete',
        origin: values.origin.trim(),
        destination: values.destination.trim(), operator: values.operator.trim(),
      });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'No se pudo guardar el billete.');
      setBusy(false);
    }
  }

  return <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.body}>
      <View style={s.file}>
        <FileText size={22} color={color.dark} />
        <Copy weight="bold" numberOfLines={2} style={{ flex: 1 }}>{asset?.name || ticket?.fileName}</Copy>
      </View>
      <View style={s.field}>
        <Copy weight="bold">Fecha del viaje</Copy>
        <DateField value={values.date} onChange={value => set('date', value)} />
      </View>
      <Pressable onPress={() => { setExpanded(!expanded); onExpanded(!expanded); }} accessibilityRole="button"
        accessibilityState={{ expanded }} style={({ pressed }) => [s.toggle, pressed && { opacity: 0.65 }]}>
        <Copy weight="heavy">Más detalles</Copy>
        {expanded ? <ChevronUp size={19} color={color.dark} /> : <ChevronDown size={19} color={color.dark} />}
      </Pressable>
      {expanded && <View style={s.details}>
        <View style={s.field}>
          <Copy weight="bold">Transporte</Copy>
          <View style={s.options}>
            {(Object.keys(transportNames) as Transport[]).map(type => <Button key={type}
              label={transportNames[type]} kind={values.transport === type ? 'primary' : 'secondary'} compact
              onPress={() => set('transport', type)} />)}
          </View>
        </View>
        <Field label="Nombre del billete (opcional)" value={values.name} onChange={value => set('name', value)} placeholder="Por ejemplo, vuelta a casa" />
        <Field label="Origen (opcional)" value={values.origin} onChange={value => set('origin', value)} placeholder="Valencia" />
        <Field label="Destino (opcional)" value={values.destination} onChange={value => set('destination', value)} placeholder="Madrid" />
        <Field label="Hora de salida (opcional)" value={values.time} placeholder="07:45" time onChange={value => {
          const digits = value.replace(/\D/g, '').slice(0, 4);
          set('time', digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits);
        }} />
        <Field label="Compañía (opcional)" value={values.operator} onChange={value => set('operator', value)} placeholder="Renfe, Alsa…" />
      </View>}
      {!!error && <Copy accessibilityRole="alert" weight="bold" style={{ color: '#93272c' }}>{error}</Copy>}
      <Button label={busy ? 'Guardando…' : 'Guardar'} icon={Save} onPress={() => void submit()} disabled={busy} />
    </ScrollView>
  </KeyboardAvoidingView>;
}
const s = StyleSheet.create({
  body: { padding: 22, gap: 16 },
  field: { gap: 7 },
  toggle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48,
    borderWidth: 1, borderColor: color.line, borderRadius: 11, paddingHorizontal: 12, gap: 8 },
  details: { gap: 14 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  input: { borderWidth: 1, borderColor: color.line, borderRadius: 11, minHeight: 49, paddingHorizontal: 12,
    paddingVertical: 9, backgroundColor: color.white, color: color.ink, fontSize: 16, fontFamily: 'Manrope' },
  file: { flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: color.tint, padding: 12, borderRadius: 11 },
});
