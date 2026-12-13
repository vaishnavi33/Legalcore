import Link from "next/link";
import PolicyPage from "@/components/PolicyPage";

export const metadata = { title: "Data Retention & Deletion Policy", description: "How long Legal Core Solutions keeps documents and personal information." };

export default function Page() {
  return (
    <PolicyPage title="Data Retention & Deletion Policy" lead="How long documents and personal information are retained.">
      <ul>
        <li>We keep request details and documents only as long as needed for your request, or longer only when the law requires it.</li>
        <li>After that, they are deleted from our systems and our Google account.</li>
        <li>Original paper documents you give us are returned to you.</li>
        <li>Settings saved in your browser (language, theme, checklist ticks) stay until you clear them.</li>
        <li>
          You can ask us to delete your data at any time through the <Link href="/privacy#contact">contact details</Link> in our Privacy Policy, unless the law
          requires us to keep it.
        </li>
      </ul>
    </PolicyPage>
  );
}
