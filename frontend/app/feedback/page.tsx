import { Crumbs, PageHead } from "@/components/Blocks";
import FeedbackForm from "@/components/FeedbackForm";
import InfoBanner from "@/components/InfoBanner";

export const metadata = { title: "Send Feedback", description: "Tell the Legal Core Solutions team what works well and what to improve on the website." };

export default function FeedbackPage() {
  return (
    <>
      <Crumbs items={[["Send feedback"]]} />
      <PageHead label="We are listening" title="Send feedback" lead="Found something confusing, broken or missing? Have an idea? Your message goes straight to our website team." />
      <section className="blk" style={{ paddingTop: 0 }}>
        <div className="wrap narrow">
          <InfoBanner tone="help" title="This form is for website feedback">
            For help with a legal matter, please submit a request instead, so our team can review it properly.
          </InfoBanner>
          <FeedbackForm />
        </div>
      </section>
    </>
  );
}
