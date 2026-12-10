import Link from "next/link";
import { Crumbs } from "@/components/Blocks";

export const metadata = { title: "Legal disclaimer", description: "What Legal Core Solutions is and is not, in line with the Bar Council of India Rules." };

const POINTS: [string, string][] = [
  ["We are not a law firm", "Legal Core Solutions is a legal support, documentation and coordination agency. It is not a law firm and does not practise law."],
  ["No advertising or solicitation", "In line with Rules 36 and 37 of the Bar Council of India Rules, this website does not advertise or solicit work for any advocate, and does not recommend or refer anyone to a particular advocate. It does not publish advocates' names, profiles, ratings, reviews or results."],
  ["Information, not advice", "Everything on this website, including the Knowledge Centre, checklists and answers, is general information. It is not legal advice and may not fit your situation."],
  ["No advocate and client relationship", "Visiting this website, sending a request or messaging us does not create an advocate and client relationship."],
  ["Advice comes only from advocates", "Legal Core Solutions does not give legal advice or opinions and does not arrange consultations. Legal advice, opinions and representation come only from an advocate, whom you are free to choose yourself."],
  ["We respect an advocate already on record", "If an advocate already represents you in a case, our work supports that advocate. We never arrange for another advocate to take over or appear in that case without your advocate's consent (Rule 39 of the Bar Council of India Rules)."],
  ["No outcome is promised", "We do not promise or guarantee any result, timeline or outcome in any matter."],
  ["You visit on your own", "You are visiting this website on your own initiative. No one from Legal Core Solutions has advertised to you or invited you to visit it."],
  ["Use at your own risk", "Laws and procedures change. Check the current position with a qualified advocate before acting on any information from this website."],
];

export default function Page() {
  return (
    <>
      <Crumbs items={[["Legal disclaimer"]]} />
      <div className="wrap hero page-head">
        <span className="label">Please read</span>
        <h1>Legal disclaimer</h1>
        <p className="lead">What Legal Core Solutions is, what it is not, and how to read the information on this website.</p>
      </div>
      <section className="blk" style={{ paddingTop: 0 }}>
        <div className="wrap disc-grid" style={{ maxWidth: 900 }}>
          {POINTS.map(([h, p], i) => (
            <div className="disc-item" key={h}>
              <span className="n">{i + 1}</span>
              <div>
                <h2>{h}</h2>
                <p>{p}</p>
              </div>
            </div>
          ))}
          <p className="note">
            See also the <Link href="/terms">Terms of Service</Link> and <Link href="/privacy">Privacy Notice</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
