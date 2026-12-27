import type {SubmittedOrder} from './types';
import {invoicePdf,licensePdf} from './pdf';
import {rangeLabel,licenseAcceptance} from './format';
import {describeStage,UPPER_LABELS,stageAssignmentLabel,DEFERRED_STAGE_WARNING} from './schema';
import {FULFILLMENT_STEPS} from './license';
const escape=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export function orderEmailContent(order:SubmittedOrder,siteUrl:string){
 const url=new URL(`/order/${order.id}`,siteUrl).toString();
 const acceptance=licenseAcceptance(order);
 const blocks=[`Thank you, ${order.details.contact.name}.`,`Your order ${order.reference} has been received. No payment is required at checkout.`,...(acceptance ? ['Your order summary and license are attached.',acceptance] : ['Your order summary is attached.']),...order.items.map(i=>`${i.sku} — ${i.title}\n${i.projectName} / ${i.sceneName}\n${rangeLabel(i)}`),'Stage brief',...order.details.stages.map(s=>`${stageAssignmentLabel(s,order.items)}: ${describeStage(s)}\n${s.mode==='later'?DEFERRED_STAGE_WARNING:UPPER_LABELS[s.upper]}${s.upperNotes?` — ${s.upperNotes}`:''}${s.notes?`\n${s.notes}`:''}`),`Intended use: ${order.details.delivery.purpose}\nRequested delivery: ${order.details.delivery.neededBy||'To be confirmed'}\nFormat: ${order.details.delivery.format||'To be confirmed'}\nColor: ${order.details.delivery.color||'To be confirmed'}`, 'What happens next',...FULFILLMENT_STEPS.slice(1).map((s,i)=>`${i+1}. ${s.title}: ${s.text}`),'This receipt does not authorize production use. Your written order confirmation will identify the license and payment terms that apply.',`View your order: ${url}`];
 return {subject:`Plate Lab order ${order.reference} — received`,text:blocks.join('\n\n'),html:`<!doctype html><html><body style="margin:0;background:#f3f0e8;color:#283024;font-family:Arial,sans-serif"><div style="max-width:620px;margin:24px auto;padding:32px;background:#fffdf8;border:1px solid #ccd0c3"><p style="font-size:20px;letter-spacing:4px;border-bottom:2px solid #b95528;padding-bottom:20px">PLATE LAB</p><h1 style="font-size:30px">Your order is in.</h1>${blocks.slice(0,-1).map(b=>`<p style="font-size:15px;line-height:1.7">${escape(b).replace(/\n/g,'<br>')}</p>`).join('')}<p><a style="display:inline-block;background:#b95528;color:white;padding:14px 22px;text-decoration:none" href="${escape(url)}">View order details</a></p></div></body></html>`};
}

export async function orderConfirmation(order:SubmittedOrder,siteUrl:string){
 const pdf=(name:string,data:Uint8Array)=>({
   filename:`${order.reference}-${name}.pdf`,content:Buffer.from(data),contentType:'application/pdf',
 });
 const attachments=[pdf('order-summary',await invoicePdf(order))];
 // Older submissions only acknowledged the ordering process.
 if(order.license_accepted_at) attachments.push(pdf(`license-${order.license_version}`,await licensePdf(order)));
 return {...orderEmailContent(order,siteUrl),attachments};
}
