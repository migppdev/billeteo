import { useState } from 'react';
import { Platform, View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { CalendarDays } from 'lucide-react-native';
import { dateKey, parseDate } from './model';
import { Button } from './ui';

export default function DateField({ value, onChange }: { value: string; onChange: (date: string) => void }) {
  const [open, setOpen] = useState(false);
  return <View style={{ gap: 8 }}>
    <Button label={new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium' }).format(parseDate(value))}
      icon={CalendarDays} kind="secondary" onPress={() => setOpen(current => !current)}
      style={{ alignSelf: 'flex-start' }} />
    {open && <DateTimePicker value={parseDate(value)} display={Platform.OS === 'ios' ? 'inline' : 'default'}
      onChange={(event, chosen) => {
        if (Platform.OS === 'android') setOpen(false);
        if (event.type === 'set' && chosen) {
          onChange(dateKey(chosen));
          setOpen(false);
        }
      }} />}
  </View>;
}
