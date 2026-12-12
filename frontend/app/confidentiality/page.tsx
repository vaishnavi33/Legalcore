import Link from "next/link";
import PolicyPage, { Fill } from "@/components/PolicyPage";

export const metadata = { title: "Confidentiality Policy", description: "How Legal Core Solutions handles client papers, case information and communications." };

export default function Page() {
  return (
    <PolicyPage title="Confidentiality Policy" lead="How client papers, case information and communications are handled at Legal Core Solutions.">
      <h2>1. What we treat as confidential</h2>
      <p>
        Everything you share about your matter: the details in your request, the documents you upload or hand over, drafts we prepare, and all messages, calls and
        emails between you and us.
      </p>

      <h2>2. Who can see it</h2>
      <ul>
        <li>Only the staff and professionals assigned to your request can open its details and documents.</li>
        <li>Access is checked for every request, by role and assignment, and each action on a request is recorded.</li>
        <li>Internal staff notes are kept separate and are never shown to other customers.</li>
        <li>Before work is assigned, we check for a conflict of interest, so that no one works on your matter while acting for the other side.</li>
      </ul>

      <h2>3. How papers are kept</h2>
      <ul>
        <li>Uploaded documents are stored privately under random names, never in a public folder, and are opened only after a permission check.</li>
        <li>
          Paper documents you give us at an office are <Fill>describe how paper documents are stored, for example a locked cabinet, and how they are returned</Fill>.
        </li>
        <li>We do not post or discuss client matters on social media or in public.</li>
      </ul>

      <h2>4. Communications</h2>
      <ul>
        <li>We contact you only through the phone number, email or WhatsApp you gave us, in the way you chose.</li>
        <li>Email alerts about new requests go only to the Legal Core Solutions team account.</li>
        <li>Please tell us if a number or email you gave should not be used, for example a shared family phone.</li>
      </ul>

      <h2>5. Our people</h2>
      <p>
        Everyone who works with us is bound to keep client information confidential, during and after their work with us. <Fill>confirm that staff sign a confidentiality agreement</Fill>
      </p>

      <h2>6. When we may disclose information</h2>
      <p>
        Only with your consent, to the advocate or professional engaged on your matter, or when a court, the police or another authority requires it by law. Our{" "}
        <Link href="/privacy">Privacy Policy</Link> lists the service providers that help us run the website.
      </p>

      <h2>7. After your matter ends</h2>
      <p>
        We keep or delete records as set out in our <Link href="/data-retention">Data Retention &amp; Deletion Policy</Link>. Confidentiality continues after your matter
        ends.
      </p>
    </PolicyPage>
  );
}
