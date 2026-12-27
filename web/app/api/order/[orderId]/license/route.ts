import {getSubmittedOrder} from '@/lib/checkout/server';
import {licensePdf} from '@/lib/checkout/pdf';

export const runtime='nodejs';
export const dynamic='force-dynamic';

export async function GET(_request:Request,{params}:{params:Promise<{orderId:string}>}) {
  const {orderId}=await params;
  const order=await getSubmittedOrder(orderId);
  if(!order?.license_accepted_at) return new Response('License not found',{status:404});
  return new Response(Buffer.from(await licensePdf(order)),{headers:{
    'content-type':'application/pdf',
    'content-disposition':`attachment; filename="${order.reference}-license-${order.license_version}.pdf"`,
    'cache-control':'private, no-store',
  }});
}
