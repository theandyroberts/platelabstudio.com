import Link from 'next/link';
import {LicenseSections} from '@/components/LicenseReview';
import {LICENSE_TITLE, LICENSE_DELIVERY, LICENSE_NOTICE, LICENSE_SUMMARY, LICENSE_VERSION} from '@/lib/checkout/license';
import styles from '@/components/Checkout.module.css';

export const metadata = {title: LICENSE_TITLE};

export default function LicensePage() {
  return (
    <div className="lab-theme planning-theme">
      <main className={styles.root} style={{maxWidth: 1000}}>
        <nav className={styles.crumb}><Link href="/order">Back to order details</Link></nav>
        <p className={styles.eyebrow}>Version {LICENSE_VERSION}</p>
        <h1 className={styles.heading}>{LICENSE_TITLE}</h1>
        <p className={styles.intro}>{LICENSE_SUMMARY}</p>
        <p className={styles.notice}>{LICENSE_DELIVERY} {LICENSE_NOTICE}</p>
        <div className={styles.actions}>
          <a href="/api/license" className={styles.secondary}>Download license PDF</a>
        </div>
        <article className={styles.panel} style={{marginTop: 24, lineHeight: 1.7}}>
          <LicenseSections />
        </article>
      </main>
    </div>
  );
}
