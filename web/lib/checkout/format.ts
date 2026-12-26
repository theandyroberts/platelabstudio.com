import type {OrderItem,InternalOrderItem} from '../order';
export const estimateTotal=(items:InternalOrderItem[])=>items.some(i=>i.estimateUsd===null)?null:items.reduce((n,i)=>n+(i.estimateUsd??0),0);
export function rangeLabel(item:OrderItem){return item.inFrame!==null&&item.outFrame!==null?`Frames ${item.inFrame.toLocaleString()}–${item.outFrame.toLocaleString()} · ${item.fps??'?'} fps · ${item.durationSeconds?.toFixed(2)??'?'} sec`:`Full clip${item.durationSeconds?` · ${item.durationSeconds.toFixed(1)} sec`:''}`;}
