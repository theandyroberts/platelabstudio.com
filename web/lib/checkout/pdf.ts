import {PDFDocument, rgb, type PDFPage} from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {LICENSE_SNAPSHOT,FULFILLMENT_STEPS} from './license';
import type {SubmittedOrder} from './types';
import {rangeLabel,licenseAcceptance} from './format';
import {describeStage,UPPER_LABELS,stageAssignmentLabel,DEFERRED_STAGE_WARNING} from './schema';
async function document(title:string,subtitle:string){
 const pdf=await PDFDocument.create();pdf.registerFontkit(fontkit);pdf.setTitle(title);pdf.setAuthor('Plate Lab Studio');
 const fontPath=path.join(process.cwd(),process.cwd().endsWith('/web')?'lib/checkout/fonts/NotoSans-Regular.ttf':'web/lib/checkout/fonts/NotoSans-Regular.ttf');
 const font=await pdf.embedFont(await readFile(fontPath),{subset:true});
 let page:PDFPage,y=0;
 function newPage(){page=pdf.addPage([612,792]);page.drawText('PLATE LAB',{x:44,y:747,size:18,font,color:rgb(.12,.16,.12)});page.drawLine({start:{x:44,y:730},end:{x:568,y:730},thickness:2,color:rgb(.74,.32,.14)});y=706;}
 newPage();
 function wrap(text:string,size:number){
  const max=524;const lines:string[]=[];
  for(const section of text.split('\n')){let line='';for(const word of section.split(/\s+/)){const next=line?`${line} ${word}`:word;if(font.widthOfTextAtSize(next,size)<=max)line=next;else{if(line)lines.push(line);line='';for(const char of word){if(font.widthOfTextAtSize(line+char,size)>max){lines.push(line);line='';}line+=char;}}}lines.push(line);}
  return lines;
 }
 function paragraph(text:string,size=10,color=rgb(.18,.21,.17),space=9,leading=size*1.5){
  const lines=wrap(text,size);
  if(lines.length <= 10 && y - (lines.length - 1) * leading < 64)newPage();
  for(const line of lines){if(y<64)newPage();page.drawText(line,{x:44,y,size,font,color});y-=leading;}y-=space;
 }
 function heading(text:string,minimumY=115){if(y<minimumY)newPage();paragraph(text,13,rgb(.39,.23,.14),5);}
 paragraph(title,Math.min(23,524/font.widthOfTextAtSize(title,1)));paragraph(subtitle,10,rgb(.43,.46,.40),18);
 async function save(){pdf.getPages().forEach((p,i)=>{p.drawLine({start:{x:44,y:45},end:{x:568,y:45},thickness:.5,color:rgb(.75,.77,.71)});p.drawText(`Plate Lab Studio | ${i+1} / ${pdf.getPageCount()}`,{x:44,y:28,size:8,font,color:rgb(.45,.48,.42)});});return pdf.save();}
 function section(title:string,text:string){
  const size=10, leading=13.8;
  heading(title,64+13*1.5+5+(wrap(text,size).length-1)*leading);
  paragraph(text,size,undefined,9,leading);
 }
 return {paragraph,heading,section,newPage,save};
}
export async function licensePdf(order?:SubmittedOrder){
 const terms=order ? order.details.licenseSnapshot : LICENSE_SNAPSHOT;
 if(!terms || (order && (!order.license_accepted_at || !order.details.licenseAccepted || terms.version!==order.license_version))){
  throw Error('Accepted license unavailable for this order');
 }
 const version=`Version ${terms.version}`;
 const doc=await document(terms.title,order ? `${order.reference} | ${version}` : version);
 if(order){
  const {contact,delivery}=order.details;
  doc.heading('Licensee');
  doc.paragraph([contact.company,contact.name,contact.address1,contact.address2,
    [contact.city,contact.region,contact.postalCode].filter(Boolean).join(' '),contact.country].filter(Boolean).join('\n'));
  doc.heading('License acceptance');
  doc.paragraph(licenseAcceptance(order)!);
  doc.paragraph(terms.agreement);
  doc.heading('Production and intended use');
  doc.paragraph(delivery.purpose);
  doc.heading('Footage selected at checkout',150);
  for(const item of order.items){
   doc.paragraph(`${item.sku} | ${item.projectName} / ${item.sceneName}\n${rangeLabel(item)}`);
  }
  doc.paragraph(terms.notice);
  doc.newPage();
  doc.heading(`${order.reference} | ${version}`);
 } else {
  doc.paragraph(terms.notice,11);
 }
 for(const {title,text} of terms.sections) doc.section(title,text);
 return doc.save();
}
export async function invoicePdf(order:SubmittedOrder){
 const doc=await document('Order summary',`${order.reference} | ${new Date(order.created_at).toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'})}`);
 doc.paragraph('ORDER RECEIVED',11);doc.paragraph('We’ll confirm your footage and stage requirements before issuing a proposal and final invoice. No payment is required at checkout.');
 const c=order.details.contact;doc.heading('Prepared for');doc.paragraph([c.company,c.name,c.address1,c.address2,`${c.city}${c.region?`, ${c.region}`:''} ${c.postalCode}`,c.country,c.email,c.phone].filter(Boolean).join('\n'));
 doc.heading('Selected footage');for(const item of order.items){doc.paragraph(item.sku,11);doc.paragraph(`${item.title}\n${item.projectName} / ${item.sceneName}\n${rangeLabel(item)}`,10);}
 doc.heading('Stage customization');for(const stage of order.details.stages){doc.paragraph(`${stageAssignmentLabel(stage,order.items)}\n${describeStage(stage)}\n${stage.mode==='later'?DEFERRED_STAGE_WARNING:`Upper display: ${UPPER_LABELS[stage.upper]}`}${stage.upperNotes?` — ${stage.upperNotes}`:''}${stage.notes?`\n${stage.notes}`:''}`);}
 const d=order.details.delivery;doc.heading('Production & delivery brief');doc.paragraph([`Intended use: ${d.purpose}`,`Requested delivery: ${d.neededBy||'To be confirmed'}`,`Format: ${d.format||'To be confirmed'}`,`Color: ${d.color||'To be confirmed'}`,d.notes].filter(Boolean).join('\n'));
 doc.heading('What happens next',235);for(const s of FULFILLMENT_STEPS.slice(1))doc.paragraph(`${s.title}: ${s.text}`);
 const acceptance=licenseAcceptance(order);
 doc.heading(acceptance?'License acceptance':'Production rights',150);
 if(acceptance) doc.paragraph(acceptance);
 doc.paragraph('This summary does not authorize production use. The written order confirmation identifies the applicable license and payment terms.');
 return doc.save();
}
