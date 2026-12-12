import PolicyPage from "@/components/PolicyPage";
import { SITE } from "@/lib/site";

export const metadata = { title: "Grievance Redressal Policy", description: "How to raise a privacy or service complaint with Legal Core Solutions." };

export default function Page() {
  const email = SITE.grievanceEmail || SITE.email;
  return (
    <PolicyPage title="Grievance Redressal Policy" lead="How users can raise privacy and service-related complaints.">
      <ol>
        <li>
          Write to <a href={`mailto:${email}`}>{email}</a>
          {SITE.phone && <> or call {SITE.phone}</>} with your name, phone number, request reference number (if any) and your complaint.
        </li>
        <li>We will acknowledge it, look into it and reply to you in writing.</li>
        <li>For personal data complaints, if you are not satisfied with our reply, you may approach the Data Protection Board of India.</li>
      </ol>
      <p>Raising a complaint is free and does not affect how your request is handled.</p>
    </PolicyPage>
  );
}
