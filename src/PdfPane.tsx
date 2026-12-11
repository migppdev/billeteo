import { useMemo } from 'react';
import { WebView } from 'react-native-webview';
import { pdfHtml } from './pdfHtml';

export default function PdfPane({ data }: { data: string }) {
  const source = useMemo(() => ({ html: pdfHtml(data) }), [data]);
  return <WebView source={source} style={{ backgroundColor: '#f0f3f6', flex: 1 }}
    originWhitelist={['*']} javaScriptEnabled
    setBuiltInZoomControls={false} nestedScrollEnabled
    allowFileAccess={false} setSupportMultipleWindows={false}
    onShouldStartLoadWithRequest={request => request.url === 'about:blank' || request.url.startsWith('data:text/html')}
    accessibilityLabel="Visor del billete en PDF" />;
}
