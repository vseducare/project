import crypto from 'crypto';

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID || '';
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID || '';
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY || '';
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || 'vseducare-notes';

export const isR2Configured = Boolean(
  R2_ACCOUNT_ID &&
    !R2_ACCOUNT_ID.includes('your-') &&
    R2_ACCESS_KEY_ID &&
    !R2_ACCESS_KEY_ID.includes('your-') &&
    R2_SECRET_ACCESS_KEY &&
    !R2_SECRET_ACCESS_KEY.includes('your-') &&
    R2_BUCKET_NAME
);

function hmacSha256(key: string | Buffer, data: string): Buffer {
  return crypto.createHmac('sha256', key).update(data, 'utf8').digest();
}

function sha256Hex(data: string | Buffer): string {
  return typeof data === 'string'
    ? crypto.createHash('sha256').update(data, 'utf8').digest('hex')
    : crypto.createHash('sha256').update(data).digest('hex');
}

function encodeRfc3986(str: string): string {
  return encodeURIComponent(str).replace(
    /[!'()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

/**
 * Generates an AWS SigV4 presigned GET URL for a private Cloudflare R2 object.
 * Uses Node built-in crypto so zero external S3 SDK bundle is required.
 */
export function createR2PresignedDownloadUrl(
  objectKey: string,
  expiresSeconds = 300
): string | null {
  if (!isR2Configured) return null;

  const cleanKey = objectKey.replace(/^\/+/, '');
  const host = `${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`;
  const canonicalUri = `/${encodeRfc3986(R2_BUCKET_NAME)}/${cleanKey
    .split('/')
    .map(encodeRfc3986)
    .join('/')}`;

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const region = 'auto';
  const service = 's3';
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;

  const queryParams: Record<string, string> = {
    'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
    'X-Amz-Credential': `${R2_ACCESS_KEY_ID}/${credentialScope}`,
    'X-Amz-Date': amzDate,
    'X-Amz-Expires': String(expiresSeconds),
    'X-Amz-SignedHeaders': 'host',
  };

  const canonicalQueryString = Object.keys(queryParams)
    .sort()
    .map((k) => `${encodeRfc3986(k)}=${encodeRfc3986(queryParams[k])}`)
    .join('&');

  const canonicalHeaders = `host:${host}\n`;
  const canonicalRequest = [
    'GET',
    canonicalUri,
    canonicalQueryString,
    canonicalHeaders,
    'host',
    'UNSIGNED-PAYLOAD',
  ].join('\n');

  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join('\n');

  const kDate = hmacSha256(`AWS4${R2_SECRET_ACCESS_KEY}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, 'aws4_request');
  const signature = crypto
    .createHmac('sha256', kSigning)
    .update(stringToSign, 'utf8')
    .digest('hex');

  return `https://${host}${canonicalUri}?${canonicalQueryString}&X-Amz-Signature=${signature}`;
}

/**
 * Uploads a Buffer to Cloudflare R2 using AWS SigV4 PUT (zero external SDK dependencies).
 */
export async function uploadBufferToR2(
  objectKey: string,
  body: Buffer,
  contentType: string
): Promise<boolean> {
  if (!isR2Configured) return false;

  const cleanKey = objectKey.replace(/^\/+/, '');
  const host = `${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`;
  const canonicalUri = `/${encodeRfc3986(R2_BUCKET_NAME)}/${cleanKey
    .split('/')
    .map(encodeRfc3986)
    .join('/')}`;

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const region = 'auto';
  const service = 's3';
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const payloadHash = sha256Hex(body);

  const canonicalHeaders = [
    `content-type:${contentType}`,
    `host:${host}`,
    `x-amz-content-sha256:${payloadHash}`,
    `x-amz-date:${amzDate}`,
    '',
  ].join('\n');
  const signedHeaders = 'content-type;host;x-amz-content-sha256;x-amz-date';

  const canonicalRequest = [
    'PUT',
    canonicalUri,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join('\n');

  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest),
  ].join('\n');

  const kDate = hmacSha256(`AWS4${R2_SECRET_ACCESS_KEY}`, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, 'aws4_request');
  const signature = crypto
    .createHmac('sha256', kSigning)
    .update(stringToSign, 'utf8')
    .digest('hex');

  const authorization = `AWS4-HMAC-SHA256 Credential=${R2_ACCESS_KEY_ID}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const res = await fetch(`https://${host}${canonicalUri}`, {
    method: 'PUT',
    headers: {
      'Content-Type': contentType,
      Host: host,
      'x-amz-content-sha256': payloadHash,
      'x-amz-date': amzDate,
      Authorization: authorization,
    },
    body: new Uint8Array(body),
  });

  return res.ok;
}

export const NOTE_OBJECT_KEYS: Record<string, { fileKey: string; title: string }> = {
  'note-c10-maths': {
    fileKey: 'notes/class-10/cbse-maths-formula-masterbook.pdf',
    title: 'Class 10 Maths Formula & Theorem Masterbook',
  },
  'note-c10-sci': {
    fileKey: 'notes/class-10/cbse-science-concept-maps.pdf',
    title: 'Class 10 Science Concept Maps & Diagrams',
  },
  'note-c10-sst': {
    fileKey: 'notes/class-10/cbse-sst-timeline-bank.pdf',
    title: 'Class 10 SST Timeline & Map Work Bank',
  },
  'note-c9-maths': {
    fileKey: 'notes/class-9/icse-maths-geometry-algebra-pack.pdf',
    title: 'Class 9 ICSE Maths Geometry & Algebra Pack',
  },
  'note-c12-calc': {
    fileKey: 'notes/class-12/calculus-integration-formula-bible.pdf',
    title: 'Class 12 Calculus & Integration Formula Bible',
  },
  'student-trig': {
    fileKey: 'notes/class-10/trigonometry-master-formula-chart.pdf',
    title: 'Class 10 Maths: Trigonometry Master Formula Chart',
  },
  'student-chem': {
    fileKey: 'notes/class-10/chemical-reactions-and-colors.pdf',
    title: 'Class 10 Science: Complete Chemical Reactions & Colors',
  },
  'student-quad': {
    fileKey: 'notes/class-10/quadratic-equations-ap-cheat-sheet.pdf',
    title: 'Class 10 Maths: Quadratic Equations & AP Cheat Sheet',
  },
};
