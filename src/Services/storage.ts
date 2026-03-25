import { getUrl, remove, uploadData } from 'aws-amplify/storage';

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

// Upload PDF document to S3
export async function uploadDocument(file: File, folder: string = 'documents'): Promise<string> {
  try {
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(7);
    const fileName = `${timestamp}-${randomStr}-${file.name}`;
    const key = `${folder}/${fileName}`;

    const result = await uploadData({
      key,
      data: file,
      options: {
        accessLevel: 'guest',
        contentType: file.type || 'application/pdf'
      }
    }).result;

    return result.key;
  } catch (error) {
    console.error('Error uploading document:', error);
    throw new Error('Failed to upload document');
  }
}