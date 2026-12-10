import { Crumbs } from "@/components/Blocks";
import Checklists from "@/components/Checklists";

export const metadata = { title: "Document checklists", description: "General lists of papers to gather before starting common legal matters." };

export default function Page() {
  return (
    <>
      <Crumbs items={[["Document checklists"]]} />
      <div className="wrap hero page-head">
        <span className="label">Free tool</span>
        <h1>Document checklists</h1>
        <p className="lead">Pick your matter and tick off the papers you already have. Your ticks stay on this device only, and you can print the list.</p>
      </div>
      <section className="blk" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Checklists />
        </div>
      </section>
    </>
  );
}
