import type {OrderItem,InternalOrderItem} from '../order';
export const estimateTotal=(items:InternalOrderItem[])=>items.some(i=>i.estimateUsd===null)?null:items.reduce((n,i)=>n+(i.estimateUsd??0),0);
export function rangeLabel(item:OrderItem){return item.inFrame!==null&&item.outFrame!==null?`Frames ${item.inFrame.toLocaleString()}–${item.outFrame.toLocaleString()} · ${item.fps??'?'} fps · ${item.durationSeconds?.toFixed(2)??'?'} sec`:`Full clip${item.durationSeconds?` · ${item.durationSeconds.toFixed(1)} sec`:''}`;}

export function licenseAcceptance(order:{license_accepted_at:string|null;license_version:string;recipient_email:string}){
  if(!order.license_accepted_at) return null;
  const time = new Date(order.license_accepted_at).toISOString().slice(0,19).replace('T',' ');
  return `Version ${order.license_version} accepted by ${order.recipient_email} on ${time} UTC.`;
}
