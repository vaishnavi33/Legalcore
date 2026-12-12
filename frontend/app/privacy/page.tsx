import Link from "next/link";
import PolicyPage from "@/components/PolicyPage";
import { SITE } from "@/lib/site";

export const metadata = { title: "Privacy Policy", description: "What information Legal Core Solutions collects, why, and how it is protected." };

export default function Privacy() {
  return (
    <PolicyPage title="Privacy Policy" lead="What information we collect, why we collect it and how we protect it.">
      <h2>Information we collect</h2>
      <p>
        Your name, phone number, email and address if you give them, the details of your matter, and any documents you upload. We ask for nothing more than the
        work needs.
      </p>

      <h2>Why we collect it</h2>
      <p>To process your request, contact you about it, prepare the documents you ask for and keep proper records. We do not sell your data or use it for advertising.</p>

      <h2>Sensitive information</h2>
      <p>Documents you send may contain identity, financial or other sensitive details. We use them only for your request and protect them like all your documents.</p>

      <h2>Who can access your documents</h2>
      <p>Only the staff and professionals working on your request. See our <Link href="/confidentiality">Confidentiality Policy</Link>.</p>

      <h2>Service providers</h2>
      <p>
        We use a hosting provider to run the website and our Google account (Gmail and Google Sheets) to receive request alerts and copies of uploaded documents. The
        website loads its fonts from Google. If you choose WhatsApp, WhatsApp&apos;s terms apply. We do not take online payments.
      </p>

      <h2>Data security</h2>
      <p>
        The website uses encrypted connections (HTTPS). Documents are stored privately and can be opened only by authorised staff, and actions on requests are
        recorded.
      </p>

      <h2>Retention</h2>
      <p>
        We keep information only as long as needed. See our <Link href="/data-retention">Data Retention &amp; Deletion Policy</Link>.
      </p>

      <h2>Data sharing</h2>
      <p>Only with professionals working on your matter, the service providers above, or authorities when the law requires it.</p>

      <h2 id="rights">Your rights</h2>
      <p>
        Under the Digital Personal Data Protection Act, 2023 you can ask to access, correct or erase your data, withdraw your consent, and raise a grievance. See our{" "}
        <Link href="/grievance">Grievance Redressal Policy</Link>.
      </p>

      <h2 id="contact">Contact</h2>
      <p>
        For privacy questions and grievances, write to <a href={`mailto:${SITE.grievanceEmail || SITE.email}`}>{SITE.grievanceEmail || SITE.email}</a>
        {SITE.phone && <> or call {SITE.phone}</>}.
      </p>
    </PolicyPage>
  );
}
