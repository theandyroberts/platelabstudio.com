'use client';
import {useEffect,useRef,useState} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import type {OrderItem} from '@/lib/order';
import {checkoutSchema,contactSchema,describeStage,DEFERRED_STAGE_WARNING,UPPER_LABELS,stageAssignmentLabel,type CheckoutInput} from '@/lib/checkout/schema';
import {LICENSE_VERSION} from '@/lib/checkout/license';
import {rangeLabel} from '@/lib/checkout/format';
import {StageAssignments,newStageGroup,type StageGroup} from './StageAssignments';
import type {CertifiedStage} from '@/lib/checkout/certifiedStages';
import {DeliveryDateField} from './DeliveryDateField';
import {displayDeliveryDate,parseDeliveryDate} from '@/lib/checkout/deliveryDate';
import {LinkArrow} from './LinkArrow';
import {LicenseReview} from './LicenseReview';
import styles from './Checkout.module.css';
export function CheckoutForm({items,email,name,certifiedStages,stageError}:{items:OrderItem[];email:string;name:string;certifiedStages:CertifiedStage[];stageError:string}){
 const router=useRouter();const [busy,setBusy]=useState(false),[error,setError]=useState('');const key=useRef('');
 const [step,setStep]=useState(0);
 const [review,setReview]=useState<Pick<CheckoutInput,'contact'|'delivery'>|null>(null);
 const [acknowledged,setAcknowledged]=useState(false);
 const [groups,setGroups]=useState<StageGroup[]>([newStageGroup('initial')]);
 const [assignments,setAssignments]=useState<Record<string,string>>(Object.fromEntries(items.map(i=>[i.id,'initial'])));
 const stages=groups.map(({id,...group})=>({...group,clipIds:items.filter(i=>assignments[i.id]===id).map(i=>i.id)})).filter(g=>g.clipIds.length);
 function moveTo(next:number){setError('');setStep(next);window.scrollTo({top:0,behavior:'instant'});}
 useEffect(()=>{key.current=crypto.randomUUID();},[]);
 async function submit(event:React.FormEvent<HTMLFormElement>){event.preventDefault();if(busy)return;setError('');const data=new FormData(event.currentTarget);const get=(s:string)=>String(data.get(s)??'').trim();
 const contact=Object.fromEntries(['name','company','email','phone','address1','address2','city','region','postalCode','country'].map(k=>[k,get(k)]));
 const payload={submissionKey:key.current,items:items.map(({id,version})=>({id,version})),contact,stages,delivery:Object.fromEntries(['purpose','neededBy','format','color','notes'].map(k=>[k,get(`delivery.${k}`)])),licenseVersion:LICENSE_VERSION,acknowledgment:data.has('acknowledgment')};
 if(step===0){const checked=contactSchema.safeParse(contact);if(!checked.success){setError(checked.error.issues.map(i=>`${i.path.join(' / ')}: ${i.message}`).join(' '));return;}moveTo(1);return;}
 const date=parseDeliveryDate(payload.delivery.neededBy);
 if(date===null){
   setError('Enter a valid requested delivery date in MM/DD/YYYY format.');
   event.currentTarget.querySelector<HTMLInputElement>('#delivery-date')?.focus();
   return;
 }
 payload.delivery.neededBy=date;
 const parsed=checkoutSchema.safeParse(step===1?{...payload,acknowledgment:true}:payload);if(!parsed.success){setError(parsed.error.issues.map(i=>`${i.path.join(' / ')}: ${i.message}`).join(' '));return;}
 if(step===1){
   const {contact,delivery}=parsed.data;
   setReview({contact,delivery});
   setAcknowledged(false);
   moveTo(2);return;
 }
 setBusy(true);try{const response=await fetch('/api/order/checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(parsed.data)});const result=await response.json();if(!response.ok)throw Error(result.error||'Unable to submit. Please retry.');window.dispatchEvent(new Event('platelab-order-updated'));router.push(`/order/${result.id}`);router.refresh();}catch(e){setError(e instanceof Error?e.message:'Unable to submit. Please retry.');setBusy(false);}
 }
 const field=(label:string,id:string,opts:{required?:boolean;type?:string;value?:string;wide?:boolean;placeholder?:string;autoComplete?:string}={})=><label className={`${styles.field} ${opts.wide?styles.wide:''}`} key={id}>{label}{opts.required?' *':''}<input name={id} type={opts.type??'text'} required={opts.required} defaultValue={opts.value} maxLength={id==='email'?254:300} placeholder={opts.placeholder} autoComplete={opts.autoComplete}/></label>;
 return <form onSubmit={submit} noValidate><nav className={styles.crumb} aria-label="Order steps"><Link href="/order">1 · Order details</Link>{['Contact & billing','Stage identification','Review & submit'].map((label,i)=><button type="button" key={label} disabled={i>step||busy} aria-current={step===i?'step':undefined} className={step===i?styles.currentStep:undefined} onClick={()=>moveTo(i)}>{i+2} · {label}</button>)}<span>5 · Confirmation</span></nav><h1 className={styles.heading}>{['Contact & billing','Where will each clip be used?','Review your order'][step]}</h1><p className={styles.intro}>{['Enter the customer and billing details once for this order. Stage assignments are handled in the next step.','Assign a stage to each clip. You can use different stages within a project or provide stage details later.','Confirm your selections, stage assignments and the license-review process. No payment is collected now.'][step]}</p><div className={styles.layout}><div className={styles.stack}><section hidden={step!==0} className={styles.panel}><h2>Contact & billing</h2><p className={styles.muted}>* Required. Confirmation and order summary will be sent to your account: <strong>{email}</strong>.</p><div className={styles.fields}>{field('Full name','name',{required:true,value:name,autoComplete:'name'})}{field('Company / legal customer name','company',{required:true,autoComplete:'organization'})}{field('Billing email','email',{required:true,type:'email',value:email,autoComplete:'email'})}{field('Phone','phone',{type:'tel',autoComplete:'tel'})}{field('Street address','address1',{required:true,wide:true,autoComplete:'address-line1'})}{field('Suite / unit','address2',{wide:true,autoComplete:'address-line2'})}{field('City','city',{required:true,autoComplete:'address-level2'})}{field('State / province / region','region',{autoComplete:'address-level1'})}{field('Postal code','postalCode',{autoComplete:'postal-code'})}{field('Country','country',{required:true,autoComplete:'country-name'})}</div></section>
 <div hidden={step!==1}><StageAssignments items={items} groups={groups} setGroups={setGroups} assignments={assignments} setAssignments={setAssignments} certifiedStages={certifiedStages} stageError={stageError}/></div>
 <section hidden={step!==1} className={styles.panel}><h2>Production & delivery</h2><div className={styles.fields}>{field('Production / intended use','delivery.purpose',{required:true,wide:true,placeholder:'Named production and how the footage will be used'})}<DeliveryDateField/>{field('Preferred format / codec','delivery.format',{placeholder:'Leave blank if you need guidance'})}{field('Color space / HDR or SDR','delivery.color',{wide:true,placeholder:'For example: HDR, Rec.709, or confirm with post-production'})}<label className={`${styles.field} ${styles.wide}`}>Additional delivery notes<textarea name="delivery.notes" maxLength={2000}/></label></div></section>
 {step===2&&review&&<section className={styles.panel} style={{overflowWrap:'anywhere'}}>
   <div className={styles.split}>
     <h2>Contact & billing</h2>
     <button type="button" disabled={busy} className={styles.secondary} onClick={()=>moveTo(0)}>Edit billing</button>
   </div>
   <strong>{review.contact.company}</strong>
   <p>{[review.contact.name,review.contact.email,review.contact.phone].filter(Boolean).join(' · ')}</p>
   <p className={styles.muted}>{[review.contact.address1,review.contact.address2,review.contact.city,review.contact.region,review.contact.postalCode,review.contact.country].filter(Boolean).join(', ')}</p>
   <hr className={styles.rule}/>
   <div className={styles.split}>
     <h2>Production & delivery</h2>
     <button type="button" disabled={busy} className={styles.secondary} onClick={()=>moveTo(1)}>Edit delivery</button>
   </div>
   <p>{review.delivery.purpose}</p>
   <p className={styles.muted}>{[review.delivery.neededBy&&`Requested by ${displayDeliveryDate(review.delivery.neededBy)}`,review.delivery.format,review.delivery.color].filter(Boolean).join(' · ')}</p>
   {review.delivery.notes&&<p>{review.delivery.notes}</p>}
 </section>}
 <section hidden={step!==2} className={styles.panel} style={{overflowWrap:'anywhere'}}><h2>Stage assignments</h2>{stages.map((stage,i)=><div key={i} className={styles.reviewStage}><strong>{describeStage(stage)}</strong><p className={styles.muted}>{stageAssignmentLabel(stage,items)}</p>{stage.mode==='later'?<p className={styles.notice}>{DEFERRED_STAGE_WARNING}</p>:<p>{[UPPER_LABELS[stage.upper],stage.upperNotes].filter(Boolean).join(' · ')}</p>}{stage.notes&&<p>{stage.notes}</p>}</div>)}<h2>License & final review</h2><p style={{marginBottom:16}}><strong>{items.length} {items.length===1?'plate':'plates'} selected</strong><br/><span className={styles.muted}>We’ll confirm availability and send a proposal for your approval.</span></p><LicenseReview/><label className={styles.check}><input type="checkbox" name="acknowledgment" checked={acknowledged} onChange={event=>setAcknowledged(event.target.checked)} required/><span>I understand this submits an order for review. The proposal, stage specifications and final license must be confirmed before payment, production work or licensed use. The license shown here is an unapproved discussion draft.</span></label><div className={styles.actions}>
   <button type="button" disabled={busy} className={styles.secondary} onClick={()=>moveTo(1)}>
     <LinkArrow direction="left"/> Back to stage identification
   </button>
   <button type="submit" disabled={busy||!acknowledged} className={styles.primary}>
     {busy?'Submitting order…':'Submit order for confirmation'}
   </button>
 </div><p className={styles.muted}>No payment due now. Your selected plates and source ranges are saved when you submit.</p></section>{error&&<p role="alert" className={styles.error}>{error}</p>}{step<2&&<div className={styles.actions}>{step===1?<button type="button" className={styles.secondary} onClick={()=>moveTo(0)}><LinkArrow direction="left"/> Contact & billing</button>:<Link className={styles.secondary} href="/order"><LinkArrow direction="left"/> Order details</Link>}<button type="submit" className={styles.primary}>{step===0?'Continue to stage identification':'Continue to review'} <LinkArrow direction="right"/></button></div>}</div>
 <aside className={`${styles.panel} ${styles.aside}`}><p className={styles.eyebrow}>Your order · {items.length} {items.length===1?'plate':'plates'}</p><hr className={styles.rule}/>{items.map(item=><div key={item.id} className={styles.split} style={{marginBottom:12,fontSize:14}}><span>{item.sku}<br/><small>{item.sceneName}</small></span><small>{rangeLabel(item)}</small></div>)}<hr className={styles.rule}/><p className={styles.muted}>No payment is collected at checkout.</p><Link href="/order">Edit plates & ranges →</Link></aside></div></form>;
}
