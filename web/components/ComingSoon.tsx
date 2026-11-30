import { LinkArrow } from "@/components/LinkArrow";
import { ComingSoonGlobe } from "@/components/ComingSoonGlobe";
import { Logo } from "@/components/Logo";
import { MailingListForm } from "@/components/MailingListForm";
import Link from "next/link";

export function ComingSoon() {
  return (
    <main className="coming-soon">
      <div className="coming-soon-grid" aria-hidden="true" />
      <ComingSoonGlobe />
      <section className="coming-soon-content">
        <Logo />
        {process.env.AUTH_ACCOUNTS_ENABLED === "true" && <Link className="launch-account-link mono" href="/login">Log in / Create account <LinkArrow direction="right" /></Link>}
        <div className="coming-soon-horizon" />
        <p className="mono accent">360×180 environments</p>
        <h1>
          See the world
          <br />
          before you
          <br />
          shoot it.
        </h1>
        <p className="coming-soon-lede">
          Production-ready environments for LED volumes, virtual production,
          and the stories that need a world outside the frame.
        </p>
        <p className="mono coming-soon-status">
          The new Plate Lab is coming soon
        </p>
        <MailingListForm />
        <p className="launch-blog-link"><Link href="/blog">From the studio &amp; the lab <LinkArrow /></Link><span>Watch our November lab update</span></p>
      </section>
      <p className="mono coming-soon-footer">© 2026 The Plate Lab</p>
    </main>
  );
}
