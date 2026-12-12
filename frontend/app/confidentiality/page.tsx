import Link from "next/link";
import PolicyPage from "@/components/PolicyPage";

export const metadata = { title: "Confidentiality Policy", description: "How Legal Core Solutions handles client papers, case information and communications." };

export default function Page() {
  return (
    <PolicyPage title="Confidentiality Policy" lead="How client papers, case information and communications are handled.">
      <ul>
        <li>Everything you share about your matter, including documents, drafts and messages, is kept confidential.</li>
        <li>Only the staff and professionals working on your request can see it.</li>
        <li>Uploaded documents are stored privately, never in a public folder.</li>
        <li>We contact you only through the phone, email or WhatsApp you gave us.</li>
        <li>We disclose information only with your consent, to professionals working on your matter, or when the law requires it.</li>
        <li>Confidentiality continues after your matter ends.</li>
      </ul>
      <p>
        See also our <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </PolicyPage>
  );
}
