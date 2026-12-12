import Link from "next/link";
import PolicyPage from "@/components/PolicyPage";

export const metadata = { title: "Cookie Policy", description: "The cookies and browser storage this website uses." };

export default function Page() {
  return (
    <PolicyPage title="Cookie Policy" lead="Cookies, analytics and website tracking technologies.">
      <ul>
        <li>We do not use analytics, advertising cookies or tracking.</li>
        <li>The only cookie we set is a secure sign-in cookie, for staff and users who sign in.</li>
        <li>Your choices of language, theme, text size and checklist ticks are saved in your browser only, and never sent to us.</li>
        <li>Our fonts load from Google Fonts, which receives your IP address when a page loads.</li>
      </ul>
      <p>
        You can clear this site&apos;s data in your browser settings at any time. See also our <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </PolicyPage>
  );
}
