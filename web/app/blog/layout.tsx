import { LinkArrow } from "@/components/LinkArrow";
import { headers } from "next/headers";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { MailingListForm } from "@/components/MailingListForm";
import { hostnameFromHost, isComingSoonHostname } from "@/lib/siteHosts";
import styles from "./blog.module.css";

export default async function BlogLayout({ children }: { children: React.ReactNode }) {
  const h = await headers();
  const launch = isComingSoonHostname(hostnameFromHost(h.get("x-forwarded-host") ?? h.get("host")));
  return <div className={styles.shell}>
    {launch && <header className={styles.header}><Logo /><nav aria-label="Blog navigation"><Link href="/blog">Journal</Link><a href="#studio-updates">Stay in touch</a></nav></header>}
    <main>{children}</main>
    <section id="studio-updates" className={styles.signup} aria-labelledby="updates-heading"><div><h2 id="updates-heading">More from the studio. And the lab.</h2><p>Sign up for new plates, studio news and the latest experiments from Plate Lab Studio.</p></div><MailingListForm /></section>
    <footer className={styles.footer}><span>© 2026 Plate Lab Studio. More than just plates.</span><Link href="/">Back to the studio <LinkArrow /></Link></footer>
  </div>;
}
