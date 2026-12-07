import { Crumbs } from "@/components/Blocks";
import InfoBanner from "@/components/InfoBanner";
import RequestForm from "@/components/RequestForm";

export const metadata = { title: "Submit a Legal Request", description: "Send a request to Legal Core Solutions without creating an account." };

export default function Page() {
  return (
    <>
      <Crumbs items={[["Submit a request"]]} />
      <div className="wrap hero page-head">
        <span className="label">No account needed</span>
        <h1>Submit a legal request</h1>
        <p className="lead">Tell us who you are and what you need. Our team reviews every request and allocates it to the right professional.</p>
      </div>
      <section className="blk" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <InfoBanner id="form-tips" tone="help" title="Tips for a quick response">
            Write in your own words, in any language you are comfortable with. Mention any court date or deadline. Attach photos or PDFs of your papers if you have them. You can send more documents later.
          </InfoBanner>
          <RequestForm title="Your request" />
        </div>
      </section>
    </>
  );
}
