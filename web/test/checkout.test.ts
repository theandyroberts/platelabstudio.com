import test from 'node:test';
import assert from 'node:assert/strict';
import nodemailer from 'nodemailer';
import {PDFDocument} from 'pdf-lib';
import {checkoutSchema,stageSchema} from '../lib/checkout/schema';
import {licensePdf,invoicePdf} from '../lib/checkout/pdf';
import {orderConfirmation,orderEmailContent} from '../lib/checkout/emailContent';
import {estimateTotal,rangeLabel} from '../lib/checkout/format';
import {parseDeliveryDate,displayDeliveryDate} from '../lib/checkout/deliveryDate';
import {fixture} from './fixtures/checkout';
import {LICENSE_VERSION,LICENSE_TITLE,LICENSE_SECTIONS,LICENSE_NOTICE,LICENSE_SUMMARY} from '../lib/checkout/license';
const input=()=>({...structuredClone(fixture.details),stages:fixture.details.stages.map(s=>({...s,clipIds:fixture.items.map(i=>i.id)})),submissionKey:fixture.id,items:fixture.items.map(({id,version})=>({id,version})),licenseVersion:fixture.license_version});
test('checkout validates all required fields and explicit agreement',()=>{assert.equal(checkoutSchema.safeParse(input()).success,true);for(const k of ['name','company','email','address1','city','country']){const value=input();(value.contact as Record<string,string>)[k]='';assert.equal(checkoutSchema.safeParse(value).success,false,k);}assert.equal(checkoutSchema.safeParse({...input(),licenseAccepted:false}).success,false);assert.equal(checkoutSchema.safeParse({...input(),licenseVersion:'approved'}).success,false);});
test('stage allows named facility OR complete geometry, always collecting upper display',()=>{const s=fixture.details.stages[0];assert.equal(stageSchema.safeParse({...s,width:null}).success,false);assert.equal(stageSchema.safeParse({...s,arc:null}).success,false);assert.equal(stageSchema.safeParse({...s,shape:'flat',arc:null}).success,true);assert.equal(stageSchema.safeParse({...s,mode:'facility',company:'Studio',name:'Stage 2',width:null,height:null}).success,true);assert.equal(stageSchema.safeParse({...s,mode:'facility',company:'Studio',name:''}).success,false);assert.equal(stageSchema.safeParse({...s,upper:''}).success,false);});
test('duplicate clips and duplicate project briefs cannot submit',()=>{const v=input();assert.equal(checkoutSchema.safeParse({...v,items:[...v.items,...v.items]}).success,false);assert.equal(checkoutSchema.safeParse({...v,stages:[...v.stages,...v.stages]}).success,false);});
test('unknown estimates remain unknown; range includes source frames',()=>{assert.equal(estimateTotal(fixture.items),8000);assert.equal(estimateTotal([{...fixture.items[0],estimateUsd:null}]),null);assert.match(rangeLabel(fixture.items[0]),/24–263/);});
test('license and invoice are readable PDFs and handle long multi-plate orders',async()=>{const license=await PDFDocument.load(await licensePdf());assert.ok(license.getPageCount()>1);const order=structuredClone(fixture);order.items=Array.from({length:35},(_,i)=>({...fixture.items[0],id:String(i),title:`${i} ${'Long source description '.repeat(12)}`}));order.details.contact.name='Renée López';const pdf=await PDFDocument.load(await invoicePdf(order));assert.ok(pdf.getPageCount()>4);});
test('confirmation escapes customer content and includes invoice as a MIME attachment without sending',async()=>{const order=structuredClone(fixture);order.details.contact.name='<img src=x onerror=alert(1)>';const content=await orderConfirmation(order,'https://staging.platelabstudio.com');assert.ok(!content.html.includes('<img src=x'));assert.match(content.html,/&lt;img/);assert.match(content.text,/No payment/);assert.match(content.text,/Stage brief/);assert.doesNotMatch(content.text+content.html,/\$[\d,]+|USD|subtotal|8,000/i);const mail=await nodemailer.createTransport({streamTransport:true,buffer:true,newline:'unix'}).sendMail({from:'preview@example.test',to:'qa@example.test',...content});const raw=mail.message.toString();assert.match(raw,/Content-Type: multipart\/mixed/);assert.match(raw,/application\/pdf/);assert.match(raw,/order-summary.pdf/);
  assert.equal(content.attachments.length,2);
  assert.ok(raw.includes('license-'+LICENSE_VERSION+'.pdf'));
  assert.equal((raw.match(/Content-Type: application\/pdf/g)||[]).length,2);
  assert.match(content.text,/2026-12-27 04:30:00 UTC/);
  assert.ok(content.html.includes(LICENSE_VERSION));});

test('two clips in one project may use different stages, including deferred information',()=>{
 const value=input();const other={...value.items[0],id:'f3fafca0-2222-4444-8888-000000000006'};value.items.push(other);
 value.stages.push({...value.stages[0],mode:'later',width:null,height:null,arc:null,clipIds:[other.id]});
 assert.equal(checkoutSchema.safeParse(value).success,true);
 assert.equal(checkoutSchema.safeParse({...value,stages:[value.stages[0]]}).success,false);
 assert.equal(checkoutSchema.safeParse({...value,stages:[value.stages[0],{...value.stages[1],clipIds:[value.items[0].id]}]}).success,false);
 assert.equal(checkoutSchema.safeParse({...value,stages:[value.stages[0],{...value.stages[1],clipIds:['f3fafca0-2222-4444-8888-000000000099']}]}).success,false);
});

test('delivery date preserves the full typed year and round-trips on review', () => {
  for (const value of ['12/31/2026','12312026','2026-12-31']) {
    const iso = parseDeliveryDate(value);
    assert.equal(iso, '2026-12-31');
    const order = input();
    order.delivery.neededBy = iso;
    assert.equal(displayDeliveryDate(checkoutSchema.parse(order).delivery.neededBy),'12/31/2026');
  }
  assert.equal(parseDeliveryDate('2/9/2027'), '2027-02-09');
  assert.equal(parseDeliveryDate('02/29/2028'), '2028-02-29');
  assert.equal(parseDeliveryDate(''), '');
});

test('partial dates, impossible days and truncated years cannot reach checkout', () => {
  for (const value of ['12/31/0006','0006-12-31','12/31/26','2026-02-29','02/30/2026','13/31/2026','1231202']) {
    assert.equal(parseDeliveryDate(value), null, value);
    const order = input();
    order.delivery.neededBy = value;
    assert.equal(checkoutSchema.safeParse(order).success, false, value);
  }
});

test('agreement to current terms does not authorize production use',async()=>{
  const current=input();
  assert.equal(current.licenseVersion,LICENSE_VERSION);
  for(const licenseVersion of ['discussion-draft-2026-11-18','2026-12-27-r2']){
    assert.equal(checkoutSchema.safeParse({...current,licenseVersion}).success,false);
  }
  const email=orderEmailContent(fixture,'https://staging.platelabstudio.com');
  assert.match(email.text,/does not authorize production use/);
  assert.doesNotMatch([LICENSE_NOTICE,LICENSE_SUMMARY,...LICENSE_SECTIONS.flatMap(s=>[s.title,s.text]),email.text].join(' '),/discussion draft|counsel to finalize|unresolved|unapproved|proposed scope/i);
  const pdf=await PDFDocument.load(await licensePdf());
  assert.equal(pdf.getTitle(),LICENSE_TITLE);
});

test('checkout requires explicit consent and ignores browser-supplied license text and time',()=>{
  const {licenseAccepted,...old}=input();
  assert.equal(checkoutSchema.safeParse({...old,acknowledgment:true}).success,false);
  assert.equal(checkoutSchema.safeParse({...old,licenseAccepted:'true'}).success,false);
  const clean=checkoutSchema.parse({...old,licenseAccepted,licenseSnapshot:{version:'fake'},license_accepted_at:'fake'});
  assert.ok(!('licenseSnapshot' in clean) && !('license_accepted_at' in clean));
});

test('retries use archived terms and never assert agreement on historical requests',async()=>{
  const order=structuredClone(fixture);
  const terms=order.details.licenseSnapshot!;
  order.license_version=terms.version='historical';
  terms.title='Archived agreement';
  const receipt=await orderConfirmation(order,'https://staging.platelabstudio.com');
  assert.equal((await PDFDocument.load(receipt.attachments[1].content)).getTitle(),terms.title);
  assert.match(receipt.attachments[1].filename,/license-historical.pdf/);
  delete order.details.licenseSnapshot;
  await assert.rejects(licensePdf(order),/unavailable/);
  order.license_accepted_at=null;
  delete order.details.licenseAccepted;
  const legacy=await orderConfirmation(order,'https://staging.platelabstudio.com');
  assert.equal(legacy.attachments.length,1);
  assert.doesNotMatch(legacy.text,/accepted by|license are attached/i);
});
