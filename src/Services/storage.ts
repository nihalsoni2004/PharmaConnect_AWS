import { getUrl, remove } from 'aws-amplify/storage';

// Resolve a downloadable URL for a public (guest) object key
export async function getPublicUrl(key: string): Promise<string> {
  try {
    const { url } = await getUrl({
      key,
      options: { accessLevel: 'guest', validateObjectExistence: true }
    });
    return url.toString();
  } catch {
    // Fallback to direct bucket URL if object is publicly readable
    const base = import.meta.env.VITE_STORAGE_URL?.replace(/\/$/, '') || '';
    return base ? `${base}/public/${key}` : key;
  }
}

// Delete a public (guest) object by key
export async function deletePublicFile(key: string): Promise<void> {
  await remove({ key, options: { accessLevel: 'guest' } });
}