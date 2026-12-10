import { createElement, useMemo } from 'react';
import { pdfHtml } from './pdfHtml';

export default function PdfPane({ data }: { data: string }) {
  const source = useMemo(() => pdfHtml(data), [data]);
  return createElement('iframe', {
    title: 'Billete en PDF', srcDoc: source, sandbox: 'allow-scripts',
    style: { display: 'block', width: '100%', flex: 1, minHeight: 0, border: 0, background: '#f0f3f6' },
  });
}
