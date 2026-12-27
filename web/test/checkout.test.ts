import test from 'node:test';
import assert from 'node:assert/strict';
import nodemailer from 'nodemailer';
import {PDFDocument} from 'pdf-lib';
import {checkoutSchema,stageSchema} from '../lib/checkout/schema';
import {licensePdf,invoicePdf} from '../lib/checkout/pdf';
import {orderEmailContent} from '../lib/checkout/emailContent';
import {estimateTotal,rangeLabel} from '../lib/checkout/format';
import {parseDeliveryDate,displayDeliveryDate} from '../lib/checkout/deliveryDate';
import {fixture} from './fixtures/checkout';
import {LICENSE_VERSION,LICENSE_TITLE,LICENSE_SECTIONS,LICENSE_NOTICE,LICENSE_SUMMARY} from '../lib/checkout/license';
const input=()=>({...structuredClone(fixture.details),stages:fixture.details.stages.map(s=>({...s,clipIds:fixture.items.map(i=>i.id)})),submissionKey:fixture.id,items:fixture.items.map(({id,version})=>({id,version})),licenseVersion:fixture.license_version});
test('checkout validates all required fields and review acknowledgment',()=>{assert.equal(checkoutSchema.safeParse(input()).success,true);for(const k of ['name','company','email','address1','city','country']){const value=input();(value.contact as Record<string,string>)[k]='';assert.equal(checkoutSchema.safeParse(value).success,false,k);}assert.equal(checkoutSchema.safeParse({...input(),acknowledgment:false}).success,false);assert.equal(checkoutSchema.safeParse({...input(),licenseVersion:'approved'}).success,false);});
test('stage allows named facility OR complete geometry, always collecting upper display',()=>{const s=fixture.details.stages[0];assert.equal(stageSchema.safeParse({...s,width:null}).success,false);assert.equal(stageSchema.safeParse({...s,arc:null}).success,false);assert.equal(stageSchema.safeParse({...s,shape:'flat',arc:null}).success,true);assert.equal(stageSchema.safeParse({...s,mode:'facility',company:'Studio',name:'Stage 2',width:null,height:null}).success,true);assert.equal(stageSchema.safeParse({...s,mode:'facility',company:'Studio',name:''}).success,false);assert.equal(stageSchema.safeParse({...s,upper:''}).success,false);});
test('duplicate clips and duplicate project briefs cannot submit',()=>{const v=input();assert.equal(checkoutSchema.safeParse({...v,items:[...v.items,...v.items]}).success,false);assert.equal(checkoutSchema.safeParse({...v,stages:[...v.stages,...v.stages]}).success,false);});
test('unknown estimates remain unknown; range includes source frames',()=>{assert.equal(estimateTotal(fixture.items),8000);assert.equal(estimateTotal([{...fixture.items[0],estimateUsd:null}]),null);assert.match(rangeLabel(fixture.items[0]),/24–263/);});
test('license and invoice are readable PDFs and handle long multi-plate orders',async()=>{const license=await PDFDocument.load(await licensePdf());assert.ok(license.getPageCount()>1);const order=structuredClone(fixture);order.items=Array.from({length:35},(_,i)=>({...fixture.items[0],id:String(i),title:`${i} ${'Long source description '.repeat(12)}`}));order.details.contact.name='Renée López';const pdf=await PDFDocument.load(await invoicePdf(order));assert.ok(pdf.getPageCount()>4);});
test('confirmation escapes customer content and includes invoice as a MIME attachment without sending',async()=>{const order=structuredClone(fixture);order.details.contact.name='<img src=x onerror=alert(1)>';const content=orderEmailContent(order,'https://staging.platelabstudio.com');assert.ok(!content.html.includes('<img src=x'));assert.match(content.html,/&lt;img/);assert.match(content.text,/No payment/);assert.match(content.text,/Stage brief/);assert.doesNotMatch(content.text+content.html,/\$[\d,]+|USD|subtotal|8,000/i);const mail=await nodemailer.createTransport({streamTransport:true,buffer:true,newline:'unix'}).sendMail({from:'preview@example.test',to:'qa@example.test',...content,attachments:[{filename:'order-summary.pdf',content:Buffer.from(await invoicePdf(order)),contentType:'application/pdf'}]});const raw=mail.message.toString();assert.match(raw,/Content-Type: multipart\/mixed/);assert.match(raw,/application\/pdf/);assert.match(raw,/order-summary.pdf/);});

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

test('license review uses the current terms without executing a license at checkout',async()=>{
  const current=input();
  assert.equal(current.licenseVersion,LICENSE_VERSION);
  assert.equal(checkoutSchema.safeParse({...current,licenseVersion:'discussion-draft-2026-11-18'}).success,false);
  const email=orderEmailContent(fixture,'https://staging.platelabstudio.com');
  assert.match(email.text,/does not authorize production use/);
  assert.doesNotMatch([LICENSE_NOTICE,LICENSE_SUMMARY,...LICENSE_SECTIONS.flatMap(s=>[s.title,s.text]),email.text].join(' '),/discussion draft|counsel to finalize|unresolved|unapproved|proposed scope/i);
  const pdf=await PDFDocument.load(await licensePdf());
  assert.equal(pdf.getTitle(),LICENSE_TITLE);
});
