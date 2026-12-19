import { NextResponse, type NextRequest } from 'next/server';
import { getWooConfig, parsePayToken } from '@/lib/woo-bridge';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const config = getWooConfig();
  const token = request.nextUrl.searchParams.get('t');

  if (!config || !token || !parsePayToken(config.secret, token)) {
    return new NextResponse('Not found.', {
      status: 404,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
    });
  }

  const target = `/pay/${encodeURIComponent(token)}`;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex, nofollow">
<title>Redirecting…</title>
</head>
<body>
<script>window.location.replace(${JSON.stringify(target)});</script>
<noscript><p><a rel="noreferrer" href="${target}">Continue to payment</a></p></noscript>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'referrer-policy': 'no-referrer',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex, nofollow',
      'x-frame-options': 'DENY',
      'content-security-policy': "frame-ancestors 'none'",
    },
  });
}
