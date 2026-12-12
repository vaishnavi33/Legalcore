import Link from "next/link";
import PolicyPage from "@/components/PolicyPage";

export const metadata = { title: "Cookie Policy", description: "The cookies, browser storage and third-party services this website uses." };

const STORAGE: [string, string][] = [
  ["lc_bci_ok_v1", "Remembers that you agreed to the disclaimer, so it is not shown on every visit."],
  ["lc_lang", "The language you chose."],
  ["lc_theme, lc_size, lc_still", "Your display choices: light or dark theme, text size, and reduced motion."],
  ["lc_checklists_v1", "The items you ticked on the Document checklists page."],
  ["Help banner keys", "Remember that you closed a help banner."],
];

export default function Page() {
  return (
    <PolicyPage title="Cookie Policy" lead="The cookies, browser storage and tracking technologies this website uses.">
      <h2>1. No analytics or advertising tracking</h2>
      <p>This website does not use analytics, advertising cookies, tracking pixels or any tool that follows you across other websites.</p>

      <h2>2. Cookies</h2>
      <p>
        We set only one cookie, and only for staff and users who sign in: a secure, HTTP-only sign-in cookie that keeps you signed in. It expires after 12 hours or
        when you sign out. Visitors who do not sign in get no cookies from us.
      </p>

      <h2>3. Settings saved in your browser</h2>
      <p>To remember your choices, the website saves these small settings in your browser&apos;s local storage. They never leave your device and contain no personal details:</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Purpose</th>
            </tr>
          </thead>
          <tbody>
            {STORAGE.map(([n, p]) => (
              <tr key={n}>
                <td translate="no">{n}</td>
                <td>{p}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>You can delete them at any time by clearing this site&apos;s data in your browser settings.</p>

      <h2>4. Third-party content</h2>
      <ul>
        <li>Google Fonts: our fonts load from Google, which receives your IP address and browser details when a page loads.</li>
        <li>WhatsApp: if you choose to message us on WhatsApp, WhatsApp&apos;s own cookies and policies apply.</li>
      </ul>

      <h2>5. Changes</h2>
      <p>
        If we add analytics or any other tracking in future, we will update this policy first and ask for your consent where the law requires it. See also our{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </PolicyPage>
  );
}
