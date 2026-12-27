import {LICENSE_TITLE, LICENSE_NOTICE, LICENSE_SUMMARY, LICENSE_VERSION, LICENSE_SECTIONS} from '@/lib/checkout/license';
import styles from './Checkout.module.css';

export function LicenseSections({heading: Heading = 'h2'}: {heading?: 'h2' | 'h4'}) {
  return LICENSE_SECTIONS.map(({title, text}, index) => (
    <section key={title} style={{marginTop: index ? '1.6em' : 0}}>
      <Heading style={{marginBottom: '0.45em'}}>{title}</Heading>
      {text.split('\n').map((paragraph, i) => (
        <p key={i} style={{marginTop: i ? '0.75em' : 0}}>{paragraph}</p>
      ))}
    </section>
  ));
}

export function LicenseReview() {
  return (
    <>
      <p className={styles.notice}>{LICENSE_NOTICE}</p>
      <p className={styles.muted}>{LICENSE_SUMMARY}</p>
      <div className={styles.actions}>
        <a className={styles.secondary} href="/license" target="_blank" rel="noreferrer">Open license</a>
        <a className={styles.secondary} href="/api/license">Download license PDF</a>
      </div>
      <details>
        <summary style={{cursor:'pointer', marginTop:18}}>Read the license here</summary>
        <div className={styles.license}>
          <h3>{LICENSE_TITLE}</h3>
          <p className={styles.eyebrow}>Version {LICENSE_VERSION}</p>
          <LicenseSections heading="h4" />
        </div>
      </details>
    </>
  );
}
