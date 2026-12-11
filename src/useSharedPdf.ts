import { useCallback, useEffect, useState } from 'react';
import { Linking, Platform } from 'react-native';
import { randomUUID } from 'expo-crypto';
import type { DocumentPickerAsset } from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { clearSharedPayloads, getResolvedSharedPayloadsAsync, getSharedPayloads } from 'expo-sharing';

const shareUrl = 'billeteo://expo-sharing';
const importError = 'No se pudo abrir el PDF compartido. Puedes volver a compartirlo o añadirlo desde Billeteo.';

export function discardSharedPdf(asset: DocumentPickerAsset) {
  try {
    const file = new File(asset.uri);
    if (file.exists) file.delete();
  } catch {
    // Android can already have removed the temporary file from the cache.
  }
}

export function useSharedPdf() {
  const [queue, setQueue] = useState<DocumentPickerAsset[]>([]);
  const [error, setError] = useState<Error>();
  const takeNext = useCallback(() => setQueue(current => current.slice(1)), []);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    let active = true;
    let receiving = false;
    let requested = false;

    async function receive() {
      requested = true;
      if (receiving) return;
      receiving = true;

      while (active && requested) {
        requested = false;
        try {
          const [raw, ...rest] = getSharedPayloads();
          if (!raw) continue;
          if (rest.length || raw.shareType !== 'file' || !raw.value.startsWith('content://')) {
            throw new Error(importError);
          }

          const [payload] = await getResolvedSharedPayloadsAsync();
          if (!active) break;
          if (payload && payload.value !== raw.value && requested) continue;
          if (!payload?.contentUri || payload.value !== raw.value || payload.contentType !== 'file') {
            throw new Error(importError);
          }

          const uri = payload.contentUri.replace(/^file:\/(?!\/)/, 'file:///');
          const source = new File(uri);
          if (!source.exists || source.size === 0) throw new Error(importError);

          // Keep the draft independent of Expo Sharing's cache before acknowledging the intent.
          const local = new File(Paths.cache, `billeteo-share-${randomUUID()}.pdf`);
          await source.move(local);
          const name = payload.originalName?.trim();
          const asset = {
            name: name && name !== 'unknown' ? name : 'Billete.pdf',
            uri: local.uri,
            lastModified: local.lastModified ?? Date.now(),
          };
          if (!active) {
            discardSharedPdf(asset);
            break;
          }
          setQueue(current => [...current, asset]);
          setError(undefined);
        } catch {
          if (active) setError(new Error(importError));
        } finally {
          if (active && !requested) {
            try { clearSharedPayloads(); } catch { /* Android will reclaim the cache. */ }
          }
        }
      }

      receiving = false;
    }

    // Expo emits this URL on a new Android intent even if Billeteo is already running.
    const subscription = Linking.addEventListener('url', ({ url }) => {
      if (url === shareUrl) void receive();
    });
    void receive();

    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return { pending: queue[0], takeNext, error };
}
