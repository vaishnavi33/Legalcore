import Link from "next/link";
import { Band, Crumbs } from "@/components/Blocks";
import FaqList, { type QA } from "@/components/FaqList";
import { ACCOUNTS_ENABLED, SIGNIN_ENABLED, SITE } from "@/lib/site";

export const metadata = { title: "Questions and answers", description: "Plain answers about how Legal Core Solutions handles requests, tracking, documents and privacy." };

const t = (s: string) => s;

const ITEMS: QA[] = [
  {
    cat: "About us",
    q: "What does Legal Core Solutions do?",
    text: t("legal support documentation coordination agency drafting research notices agreements"),
    a: <p>We are a legal support and coordination agency. We help with drafting, research, documentation and paperwork, and keep you updated until the work is done.</p>,
  },
  {
    cat: "About us",
    q: "Is Legal Core Solutions a law firm?",
    text: t("law firm advocate practise law advice representation"),
    a: (
      <p>
        No. We are not a law firm and do not practise law. Legal advice and representation are given only by advocates, under their own professional rules. Read our{" "}
        <Link href="/disclaimer">legal disclaimer</Link>.
      </p>
    ),
  },
  {
    cat: "About us",
    q: "Can I choose a particular office?",
    text: t("choose advocate branch office allocate"),
    a: <p>Our team allocates each request internally, so you do not need to choose an office. We do not publish, recommend or refer anyone to individual advocates.</p>,
  },
  {
    cat: "About us",
    q: "I already have an advocate for my case. Can you still help?",
    text: t("already have advocate on record case vakalat change advocate"),
    a: <p>Yes, with paperwork your advocate needs. If an advocate already represents you in a case, our work supports that advocate. We never arrange for another advocate to take over or appear in that case without your advocate&apos;s consent (Rule 39 of the Bar Council of India Rules).</p>,
  },
  {
    cat: "About us",
    q: "Can you arrange a consultation or a legal opinion?",
    text: t("consultation opinion advice book appointment"),
    a: (
      <p>
        No. Legal Core Solutions does not give legal advice and does not arrange consultations or opinions. For advice, please speak to an advocate of your own choice. Read our{" "}
        <Link href="/disclaimer">legal disclaimer</Link>.
      </p>
    ),
  },
  {
    cat: "Requests",
    q: "Do I need an account to send a request?",
    text: t("account register sign in guest"),
    a: (
      <p>
        {SIGNIN_ENABLED
          ? "No. You can send a request as a guest. An account is optional and keeps all your requests and messages in one place."
          : ACCOUNTS_ENABLED
            ? "No. Send a request as a guest. You get a reference number to track it, and our team contacts you about it."
            : "No. Send a request as a guest. You get a reference number, and our team contacts you by phone or WhatsApp."}
      </p>
    ),
  },
  {
    cat: "Requests",
    q: "Can I write in my own language?",
    text: t("language telugu hindi urdu kannada tamil malayalam english"),
    a: <p>Yes. Write in any language you are comfortable with. The website itself can be shown in seven languages using the language button at the top.</p>,
  },
  {
    cat: "Requests",
    q: "What should I include in my request?",
    text: t("include details description deadline court date documents"),
    a: (
      <p>
        Describe what happened in your own words, mention any court date or deadline, and attach photos or PDFs of your papers if you have them. Our{" "}
        <Link href="/checklists">document checklists</Link> show what to gather for common matters.
      </p>
    ),
  },
  {
    cat: "Requests",
    q: "Which files can I attach?",
    text: t("files upload attach pdf jpg png doc size limit"),
    a: <p>PDF, DOC, DOCX, JPG or PNG, up to 10 MB each and up to 10 files. You can send more documents later.</p>,
  },
  {
    cat: "Requests",
    q: "Will my work be done by the date I choose?",
    text: t("deadline date time urgent"),
    a: <p>We note the date you need and confirm realistic timelines after screening. No outcome or timeline is guaranteed. If there is an urgent court deadline, say so in your description.</p>,
  },
  ...(ACCOUNTS_ENABLED
    ? [
        {
          cat: "Tracking",
          q: "How do I check the progress of my request?",
          text: t("track status progress reference number one-time code"),
          a: (
            <p>
              Go to <Link href="/track-request">Track Request</Link> {SIGNIN_ENABLED
                ? "and enter your reference number. For your safety we send a one-time code before showing the details. If you have an account, sign in to see all your requests."
                : "and enter your reference number. For your safety we send a one-time code before showing the details."}
            </p>
          ),
        },
        {
          cat: "Tracking",
          q: "What do the status steps mean?",
          text: t("status steps submitted screening review assignment progress quality completed"),
          a: (
            <p>
              Each request moves through clear steps: received, screening, document review, assignment, work in progress, review where applicable, quality check and delivery. See{" "}
              <Link href="/how-it-works">How It Works</Link> for each step.
            </p>
          ),
        },
        {
          cat: "Tracking",
          q: "I lost my reference number. What now?",
          text: t("lost forgot reference number"),
          a: (
            <p>
              {SIGNIN_ENABLED
                ? "Contact us by phone or WhatsApp with the name and phone number you used. If you have an account, your requests are listed under My account."
                : "Contact us by phone or WhatsApp with the name and phone number you used."}
            </p>
          ),
        },
      ]
    : []),
  {
    cat: "Privacy",
    q: "Who can see my documents?",
    text: t("privacy documents who can see confidential"),
    a: (
      <p>
        Only the staff and professionals working on your request. We do not sell your data and do not use it for advertising. Read the <Link href="/privacy">Privacy Notice</Link>.
      </p>
    ),
  },
  {
    cat: "Privacy",
    q: "Can I ask you to delete my data?",
    text: t("delete data correction access rights grievance"),
    a: (
      <p>
        Yes. You can ask to see, correct or delete your personal data, subject to legal requirements. See <Link href="/privacy#rights">your rights</Link> and{" "}
        <Link href="/privacy#grievance">grievances</Link>.
      </p>
    ),
  },
  {
    cat: "Contact",
    q: "How do I reach you?",
    text: t("contact phone whatsapp email call"),
    a: (
      <p>
        {SITE.phone ? (
          <>
            Call or WhatsApp <span translate="no">{SITE.phone}</span>
            {SITE.email ? (
              <>
                , or email <span translate="no">{SITE.email}</span>
              </>
            ) : null}
            .{" "}
          </>
        ) : null}
        All details are on the <Link href="/contact">Contact page</Link>.
      </p>
    ),
  },
];

export default function Page() {
  return (
    <>
      <Crumbs items={[["Questions and answers"]]} />
      <div className="wrap hero page-head">
        <span className="label">Help</span>
        <h1>Questions and answers</h1>
        <p className="lead">Plain answers about requests, tracking, documents and privacy. Search or pick a topic.</p>
      </div>
      <section className="blk" style={{ paddingTop: 0 }}>
        <div className="wrap" style={{ maxWidth: 900 }}>
          <FaqList items={ITEMS} />
        </div>
      </section>
      <Band title="Didn't find your answer?" text="Describe your situation. Our team will review it and route it to the right service." href="/request" cta="Submit a request" />
    </>
  );
}
