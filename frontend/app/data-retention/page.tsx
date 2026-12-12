import Link from "next/link";
import PolicyPage, { Fill } from "@/components/PolicyPage";

export const metadata = { title: "Data Retention & Deletion Policy", description: "How long Legal Core Solutions keeps documents and personal information, and how it is deleted." };

export default function Page() {
  return (
    <PolicyPage title="Data Retention & Deletion Policy" lead="How long documents and personal information are kept, and how they are deleted.">
      <h2>1. Our approach</h2>
      <p>We keep personal information only as long as it is needed for your request, or for longer only when the law requires it. Then we delete it.</p>

      <h2>2. How long we keep it</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Information</th>
              <th>How long we keep it</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Request details and uploaded documents</td>
              <td>
                <Fill>for example, 3 years after the request is closed</Fill>
              </td>
            </tr>
            <tr>
              <td>Requests that were not taken up</td>
              <td>
                <Fill>for example, 6 months</Fill>
              </td>
            </tr>
            <tr>
              <td>Copies in email alerts and the request log (Google account)</td>
              <td>
                <Fill>same as request details, or shorter</Fill>
              </td>
            </tr>
            <tr>
              <td>Feedback messages</td>
              <td>
                <Fill>for example, 1 year</Fill>
              </td>
            </tr>
            <tr>
              <td>Billing and accounting records, if any</td>
              <td>As long as tax law requires</td>
            </tr>
            <tr>
              <td>One-time codes for tracking a request</td>
              <td>They stop working after 10 minutes</td>
            </tr>
            <tr>
              <td>Settings saved in your browser (language, theme, checklist ticks)</td>
              <td>Until you clear them in your browser</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>3. Paper documents</h2>
      <p>
        Original documents you give us are returned to you when the work is done. Copies are <Fill>returned or destroyed, and how</Fill>.
      </p>

      <h2>4. Asking us to delete your data</h2>
      <p>
        You can ask us to delete your personal data at any time by writing to us (see <Link href="/privacy#contact">contact details</Link>). We will delete it unless
        the law requires us to keep it, and tell you what we kept and why. We will confirm deletion within <Fill>number of days</Fill>.
      </p>

      <h2>5. How data is deleted</h2>
      <p>
        Records and files are removed from our systems and the related email alerts and log entries are removed from our Google account. Copies in backups are
        overwritten <Fill>backup cycle, for example within 30 days</Fill>.
      </p>
    </PolicyPage>
  );
}
