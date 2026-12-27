import {LICENSE_VERSION} from '@/lib/checkout/license';
import {licensePdf} from '@/lib/checkout/pdf';

export const runtime = 'nodejs';

export async function GET() {
  return new Response(Buffer.from(await licensePdf()), {
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `attachment; filename="Plate-Lab-license-${LICENSE_VERSION}.pdf"`,
      'cache-control': 'no-cache',
    },
  });
}
