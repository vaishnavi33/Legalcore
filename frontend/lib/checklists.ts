// Document checklists: general lists of papers people usually gather before starting common matters.
// General information only, not legal advice. The professional handling a request may ask for more or fewer documents.
export interface Checklist {
  slug: string;
  title: string;
  who: string;
  intro: string;
  form: [string, string];
  items: [string, string?][];
}

export const CHECKLISTS: Checklist[] = [
  {
    slug: "rent-agreement",
    title: "Rent or lease agreement",
    who: "Individuals",
    intro: "For renting out or renting a house, flat or shop.",
    form: ["Agreement Drafting", "/individuals/agreement"],
    items: [
      ["Identity proof of the owner and the tenant", "Aadhaar, PAN, passport or voter ID"],
      ["Current address of both parties"],
      ["Full address and description of the property", "Floor, rooms, parking, furniture or fittings included"],
      ["Proof that the owner owns the property", "Sale deed, tax receipt or electricity bill in the owner's name"],
      ["Monthly rent and when it is due"],
      ["Security deposit amount"],
      ["Start date and how long the agreement lasts"],
      ["Notice period and rules for ending early"],
      ["Who pays maintenance, electricity and water"],
      ["Names and addresses of two witnesses"],
    ],
  },
  {
    slug: "send-notice",
    title: "Sending a legal notice",
    who: "Individuals and businesses",
    intro: "For asking someone formally to pay, act or stop doing something.",
    form: ["Legal Notice Assistance", "/individuals/legal-notice"],
    items: [
      ["Your full name and address"],
      ["Full name and address of the person or company you are writing to", "A wrong address can delay everything"],
      ["A short timeline of what happened, with dates"],
      ["What you want them to do, and by when"],
      ["Any agreement, invoice, receipt or bill involved"],
      ["Messages, emails or letters exchanged so far", "Screenshots are fine"],
      ["Proof of payments made or amounts due"],
    ],
  },
  {
    slug: "reply-notice",
    title: "Replying to a legal notice",
    who: "Individuals and businesses",
    intro: "For when you have received a legal notice and need to respond.",
    form: ["Legal Notice Assistance", "/individuals/legal-notice"],
    items: [
      ["A copy of the notice you received, all pages"],
      ["The envelope or the date you received it", "Replies usually have a time limit"],
      ["Your side of the story, with dates"],
      ["Any agreement, receipt or document the notice mentions"],
      ["Messages, emails or letters with the other side"],
      ["Proof of any payment you have already made"],
    ],
  },
  {
    slug: "cheque-bounce",
    title: "Bounced cheque",
    who: "Individuals and businesses",
    intro: "For a cheque given to you that was returned unpaid.",
    form: ["Legal Notice Assistance", "/individuals/legal-notice"],
    items: [
      ["The original returned cheque", "Keep it safe and do not write on it"],
      ["The bank's return memo", "It states why the cheque was not paid"],
      ["The date you received the return memo", "The law sets a short time limit from this date, so act quickly"],
      ["Name and address of the person who gave the cheque"],
      ["Why the cheque was given", "Loan, sale, rent or another debt"],
      ["Proof of the debt", "Agreement, invoice, promissory note or messages"],
      ["Your bank account statement showing the return"],
    ],
  },
  {
    slug: "property-check",
    title: "Checking a property before buying",
    who: "Individuals",
    intro: "Papers to collect before you pay an advance or sign anything.",
    form: ["Property Documentation", "/individuals/property"],
    items: [
      ["Copy of the seller's title deed (sale deed or gift deed)"],
      ["Earlier title deeds going back several years", "Often called link documents"],
      ["Encumbrance Certificate for the same period", "It shows only registered transactions"],
      ["Latest property tax receipts"],
      ["Pattadar passbook, 1-B or adangal for agricultural land"],
      ["Approved building plan and layout approval, if built"],
      ["Identity proof of every seller"],
      ["Survey number, extent and boundaries of the property"],
      ["Any loan, mortgage or court case you know of"],
    ],
  },
  {
    slug: "business-contract",
    title: "Business contract",
    who: "Businesses",
    intro: "For vendor, supplier, service or distribution agreements.",
    form: ["Contract Drafting Assistance", "/businesses/contracts"],
    items: [
      ["Legal names and registered addresses of both parties"],
      ["GST, CIN or other registration numbers"],
      ["Name and designation of the person signing for each side"],
      ["What is being supplied or done, in detail"],
      ["Price, payment terms and taxes"],
      ["Start date, duration and renewal"],
      ["Delivery, quality and acceptance terms"],
      ["How either side can end the contract"],
      ["Any earlier draft, quotation or purchase order"],
    ],
  },
  {
    slug: "employment",
    title: "Employment papers",
    who: "Businesses",
    intro: "For appointment letters and employment agreements.",
    form: ["Employment Documentation", "/businesses/employment"],
    items: [
      ["Company name, address and signing authority"],
      ["Job title, duties and reporting manager"],
      ["Salary, allowances and benefits"],
      ["Joining date, probation and working hours"],
      ["Leave rules and notice period"],
      ["Confidentiality or non-solicitation needs"],
      ["Your existing HR policies, if any"],
    ],
  },
  {
    slug: "drafting-brief",
    title: "Drafting brief for a case",
    who: "Lawyers",
    intro: "What to send so a draft can be prepared quickly.",
    form: ["Submit Drafting Request", "/lawyers/drafting"],
    items: [
      ["Court or forum, and case type"],
      ["What needs drafting", "Plaint, petition, written statement, affidavit or application"],
      ["Brief facts with a list of dates"],
      ["Copies of relevant documents and earlier orders"],
      ["Relief sought or points to be taken"],
      ["Any format or precedent you prefer"],
      ["Hearing or filing date"],
    ],
  },
];
