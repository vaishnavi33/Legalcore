import Link from "next/link";
import PolicyPage, { Fill } from "@/components/PolicyPage";
import { ACCOUNTS_ENABLED, SITE } from "@/lib/site";

export const metadata = { title: "Privacy Policy", description: "What information Legal Core Solutions collects, why, and how it is protected." };

export default function Privacy() {
  return (
    <PolicyPage title="Privacy Policy" lead="What information Legal Core Solutions collects, why it is collected, who can see it, how it is protected, and the rights you have over it.">
      <h2>Who we are</h2>
      <p>
        Legal Core Solutions <Fill>full registered name, proprietor&apos;s name and registered office address</Fill> decides why and how the personal data you give us is
        processed. This makes it the data fiduciary under the Digital Personal Data Protection Act, 2023 (DPDP Act).
      </p>

      <h2>1. Information we collect</h2>
      <ul>
        <li>Contact details: your name, mobile number and email address, and your address if you give it to us.</li>
        <li>For businesses: the business or organisation name.</li>
        <li>Case details: the service you need, your description of the matter, the other party&apos;s name, court or authority, case number and the date you need the work by.</li>
        <li>Documents you upload (PDF, Word or image files, up to 10 MB each).</li>
        <li>For lawyers: your Bar Council enrolment number, if you choose to give it.</li>
        <li>Feedback you send us, and messages you exchange with us about a request.</li>
        <li>Security records: when a request was created or changed, who handled it, and one-time codes used to track a request.</li>
      </ul>

      <h2>2. Why we collect it</h2>
      <ul>
        <li>To review and process your request, and to carry out the documentation work you ask for.</li>
        <li>To contact you about your request by phone, email or WhatsApp, as you choose.</li>
        <li>To check for conflicts of interest before work is assigned.</li>
        <li>To run the service: keeping records, handling feedback and complaints, and meeting our legal obligations.</li>
      </ul>
      <p>We do not sell your data and do not use it for advertising.</p>

      <h2>3. Sensitive information</h2>
      <p>
        We do not ask for financial, health or other sensitive information in our forms. However, the documents and case details you send may contain it, for
        example identity documents (Aadhaar, PAN), bank statements, salary slips, medical records or details about family matters. We use such information only for
        your request, and it is protected in the same way as all your documents. Please send only what the work needs, and mask your Aadhaar number where you can.
      </p>

      <h2>4. Who can access your documents</h2>
      <p>
        Only Legal Core Solutions staff and the professionals assigned to your request can open its details and documents. Access is checked on our server for every
        request, by role and by assignment, and each access is recorded. Internal staff notes are never shown to customers. Our{" "}
        <Link href="/confidentiality">Confidentiality Policy</Link> explains this in more detail.
      </p>

      <h2>5. Third-party service providers</h2>
      <p>We use these providers to run the website and our communication. Each receives only what it needs:</p>
      <ul>
        <li>
          Website and database hosting: <Fill>hosting provider and server location</Fill>. Your request details and uploaded documents are stored here.
        </li>
        <li>
          Google (Google Workspace / Gmail, Google Apps Script and Google Sheets): when you send a request or feedback, its details and attached documents are sent
          to our Legal Core Solutions Google account so our team is alerted by email and the request is logged. Google may store this data outside India.
        </li>
        <li>Google Fonts: the website loads its fonts from Google, which receives your device&apos;s IP address when a page loads.</li>
        <li>WhatsApp (Meta): only if you choose to contact us on WhatsApp.</li>
        <li>Payments: we do not take online payments on this website at present.</li>
      </ul>

      <h2>6. Data security</h2>
      <p>These are the measures actually in place:</p>
      <ul>
        <li>Connections to the website are encrypted (HTTPS).</li>
        <li>Uploaded documents are stored privately under random names, never in a public folder, and can be opened only after a permission check.</li>
        <li>Uploads are limited to PDF, Word and image files, and each file&apos;s type is checked when it arrives.</li>
        <li>Staff access is controlled by role and branch, and actions on requests are recorded in an audit log.</li>
        <li>Passwords are stored only as secure hashes. Sign-in uses a secure, HTTP-only cookie.</li>
        {ACCOUNTS_ENABLED && <li>Tracking a request needs a one-time code sent to you, so a reference number alone does not reveal your request.</li>}
        <li>We do not store your documents or personal details in your browser.</li>
        <li>
          Backups and encryption of stored data: <Fill>describe backups and storage encryption, if any</Fill>.
        </li>
      </ul>

      <h2>7. Retention</h2>
      <p>
        We keep your information only as long as the request and the law require, and then delete it. The periods are set out in our{" "}
        <Link href="/data-retention">Data Retention &amp; Deletion Policy</Link>.
      </p>

      <h2>8. When we share data</h2>
      <ul>
        <li>With advocates or professionals engaged on your matter, only for that matter.</li>
        <li>With the service providers listed above, to run the website and our communication.</li>
        <li>With courts, police or other authorities when the law requires it, or to protect someone&apos;s safety.</li>
      </ul>
      <p>We do not share your data with anyone else without your consent.</p>

      <h2 id="rights">9. Your rights</h2>
      <p>Under the DPDP Act you can:</p>
      <ul>
        <li>ask for a summary of your personal data and how we process it (Section 11);</li>
        <li>ask us to correct, complete, update or erase your data (Section 12);</li>
        <li>withdraw your consent at any time. This does not affect what was done before, but we may not be able to continue your request without the data;</li>
        <li>have your grievances addressed (Section 13); and</li>
        <li>nominate someone to exercise these rights if you die or cannot act yourself (Section 14).</li>
      </ul>
      <p>
        To use a right, write to us using the contact details below. We may ask you to confirm your identity. See our <Link href="/grievance">Grievance Redressal Policy</Link>{" "}
        for how complaints are handled.
      </p>

      <h2 id="contact">10. Contact details</h2>
      <ul>
        <li>
          Privacy contact: {SITE.email ? <a href={`mailto:${SITE.email}`}>{SITE.email}</a> : <Fill>email</Fill>}
          {SITE.phone && <>, phone {SITE.phone}</>}
        </li>
        <li>
          Grievance Officer: {SITE.grievanceOfficer || <Fill>name of Grievance Officer</Fill>},{" "}
          {SITE.grievanceEmail ? <a href={`mailto:${SITE.grievanceEmail}`}>{SITE.grievanceEmail}</a> : <Fill>email</Fill>}
        </li>
        <li>
          Postal address: <Fill>registered office address</Fill>
        </li>
      </ul>
      <p>If you are not satisfied with our response, you may approach the Data Protection Board of India.</p>

      <h2>Security incidents</h2>
      <p>If a personal data breach occurs, we will act to contain it, inform the people affected and notify the Data Protection Board as the law requires.</p>

      <h2>Changes to this policy</h2>
      <p>The Digital Personal Data Protection Rules, 2025 come into force in phases. We will update this policy as needed and show the date of the latest version above.</p>
    </PolicyPage>
  );
}
