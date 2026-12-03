const { google } = require('googleapis');
const { Readable } = require('stream');

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX_BYTES = 4 * 1024 * 1024;

function response(statusCode, body) {
  return { statusCode, headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify(body) };
}

async function verifySupabaseUser(event) {
  const authorization = event.headers.authorization || event.headers.Authorization;
  if (!authorization?.startsWith('Bearer ')) return false;
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) return false;
  const result = await fetch(`${process.env.SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: process.env.SUPABASE_ANON_KEY, authorization },
  });
  return result.ok;
}

async function getReceiptFolder(drive) {
  if (process.env.GOOGLE_DRIVE_FOLDER_ID) return process.env.GOOGLE_DRIVE_FOLDER_ID;
  const folderName = process.env.GOOGLE_DRIVE_FOLDER_NAME || 'Kitab Khata Receipts';
  const safeName = folderName.replace(/'/g, "\\'");
  const existing = await drive.files.list({
    q: `name='${safeName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
    spaces: 'drive', fields: 'files(id,name)', pageSize: 1,
  });
  if (existing.data.files?.[0]) return existing.data.files[0].id;
  const created = await drive.files.create({
    requestBody: { name: folderName, mimeType: 'application/vnd.google-apps.folder' }, fields: 'id',
  });
  return created.data.id;
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return response(405, { error: 'Method not allowed' });
  try {
    if (!(await verifySupabaseUser(event))) return response(401, { error: 'Please sign in before uploading a receipt.' });
    const { name, mimeType, data } = JSON.parse(event.body || '{}');
    if (!name || !mimeType || !data) return response(400, { error: 'Missing file information.' });
    if (!ALLOWED_TYPES.includes(mimeType)) return response(400, { error: 'Only JPG, PNG and PDF files are accepted.' });
    const bytes = Buffer.from(data, 'base64');
    if (!bytes.length || bytes.length > MAX_BYTES) return response(413, { error: 'The receipt must be smaller than 4 MB.' });

    const oauth = new google.auth.OAuth2(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET);
    oauth.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });
    const drive = google.drive({ version: 'v3', auth: oauth });
    const folderId = await getReceiptFolder(drive);
    const result = await drive.files.create({
      requestBody: { name: `${Date.now()}-${name.replace(/[\\/]/g, '-')}`, parents: [folderId] },
      media: { mimeType, body: Readable.from(bytes) }, fields: 'id,name,webViewLink,createdTime',
    });
    return response(200, result.data);
  } catch (error) {
    console.error('Drive upload failed:', error.message);
    const message = error?.response?.data?.error_description || error.message || 'Upload failed';
    return response(500, { error: message });
  }
};
