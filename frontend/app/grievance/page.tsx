import Link from "next/link";
import PolicyPage, { Fill } from "@/components/PolicyPage";
import { SITE } from "@/lib/site";

export const metadata = { title: "Grievance Redressal Policy", description: "How to raise a privacy or service complaint with Legal Core Solutions." };

export default function Page() {
  return (
    <PolicyPage title="Grievance Redressal Policy" lead="How you can raise a privacy or service-related complaint, and how we handle it.">
      <h2>1. What you can complain about</h2>
      <ul>
        <li>How we collect, use, share or protect your personal data, or a request to access, correct or delete it.</li>
        <li>The service you received: delays, quality, communication or conduct of our staff.</li>
      </ul>

      <h2>2. How to raise a complaint</h2>
      <p>Write to our Grievance Officer with your name, phone number, request reference number (if any) and what went wrong:</p>
      <ul>
        <li>Grievance Officer: {SITE.grievanceOfficer || <Fill>name of Grievance Officer</Fill>}</li>
        <li>Email: {SITE.grievanceEmail ? <a href={`mailto:${SITE.grievanceEmail}`}>{SITE.grievanceEmail}</a> : <Fill>email</Fill>}</li>
        {SITE.phone && <li>Phone or WhatsApp: {SITE.phone}</li>}
        <li>
          Post: <Fill>registered office address</Fill>
        </li>
      </ul>
      <p>
        You can also send it through our <Link href="/feedback">feedback form</Link>.
      </p>

      <h2>3. What happens next</h2>
      <ol>
        <li>
          We acknowledge your complaint within <Fill>for example, 2 working days</Fill>.
        </li>
        <li>The Grievance Officer looks into it and may contact you for more details. We may ask you to confirm your identity for privacy requests.</li>
        <li>
          We send you a written reply with our decision and any action taken within <Fill>for example, 15 days</Fill>. Privacy complaints are answered within the time
          the Digital Personal Data Protection Rules, 2025 require.
        </li>
      </ol>

      <h2>4. If you are not satisfied</h2>
      <ul>
        <li>For personal data complaints, after using this process you may approach the Data Protection Board of India.</li>
        <li>For a complaint about an advocate&apos;s professional conduct, you may approach the State Bar Council concerned.</li>
      </ul>

      <h2>5. No cost, no effect on your request</h2>
      <p>Raising a complaint is free and will not affect how your request is handled.</p>
    </PolicyPage>
  );
}
