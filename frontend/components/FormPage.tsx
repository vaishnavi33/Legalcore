import type { Aud } from "@/lib/content";
import { Crumbs } from "./Blocks";
import InfoBanner from "@/components/InfoBanner";
import RequestForm from "./RequestForm";

export default function FormPage({
  title,
  lead,
  crumbs,
  audience,
  service,
  aside,
}: {
  title: string;
  lead: string;
  crumbs: [string, string?][];
  audience: Aud;
  service: string;
  aside?: React.ReactNode;
}) {
  return (
    <>
      <Crumbs items={crumbs} />
      <div className="wrap hero page-head">
        <h1>{title}</h1>
        <p className="lead">{lead}</p>
        {aside}
      </div>
      <section className="blk" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <InfoBanner id="form-tips" tone="help" title="Tips for a quick response">
            Write in your own words, in any language you are comfortable with. Mention any court date or deadline. Attach photos or PDFs of your papers if you have them. You can send more documents later.
          </InfoBanner>
          <RequestForm audience={audience} service={service} lockAudience title="Your request" />
        </div>
      </section>
    </>
  );
}
