import { useEffect, useRef } from 'react';
import { ArrowUpRight, FileText, LockKeyhole, Map, ShieldCheck } from 'lucide-react';

const pages = {
  privacy: {
    title: 'Privacy Policy',
    icon: ShieldCheck,
    intro: 'When you enquire about a loan, VGS Financial Services Private Limited uses the details you provide to respond and help you explore lending options.',
    sections: [
      ['Information you provide', 'An enquiry can include your name, phone number, email, city, employment, income, requested amount and repayment period. If you upload documents, they may contain identity details, financial records or property information. Submit only what is relevant to your application.'],
      ['How we use your information', 'We create a lead ID, match your enquiry to a customer profile and record the status of your request. Our team uses these details to contact you, estimate eligibility, review documents and follow up on your application.'],
      ['Who may receive it', 'Staff involved in your enquiry may review your details. If you ask us to help you apply, relevant details may be shared with the bank or non-banking financial company (NBFC) handling the application. Communication providers may process contact details to deliver updates. Ask which lender will receive your documents before proceeding.'],
      ['Storage and retention', 'The platform stores enquiry records, uploaded documents and follow-up notes. Your browser also stores sign-in information. Sign out on shared devices. Contact us to ask how long a specific record is kept or to request removal. Some records may need to be retained for legal or operational reasons.'],
      ['Your choices', 'You can ask to access or correct your details, withdraw consent for further contact, request deletion or raise a privacy concern. Email us with your lead ID and the change you want. We may need to verify your identity. Please leave identity documents and bank details out of your first email.']
    ]
  },
  terms: {
    title: 'Terms of Service',
    icon: FileText,
    intro: 'These terms cover your use of the VGS Finance website, comparison tools, loan enquiries and customer portal.',
    sections: [
      ['Our role and the lender’s decision', 'VGS helps you explore loan products and connect with lenders. A lead ID confirms receipt of an enquiry. Only the lender can approve an application, issue a sanction letter and disburse funds.'],
      ['Rates, fees and estimates', 'Displayed rates, eligibility results, monthly instalments and processing times are estimates. Before accepting an offer, check the lender’s written terms for the interest rate, total repayment, fees, taxes, late charges and prepayment conditions.'],
      ['Your application', 'Provide accurate information and use only documents you are authorised to submit. Tell us if a detail changes. Do not impersonate another person, submit altered documents or try to access someone else’s account.'],
      ['Using the portal', 'Keep your login details private. Check your application status in the customer portal and report errors with your lead ID. If an update differs from the lender’s written offer, confirm the terms with the lender before proceeding.'],
      ['Questions and complaints', 'For a website or enquiry issue, send us the lead ID, date and a brief explanation. For a dispute about a sanctioned loan, use the grievance contact in your lender’s agreement.']
    ]
  },
  security: {
    title: 'Data Security',
    icon: LockKeyhole,
    intro: 'Protect your account, loan documents and payment details at every step of your application.',
    sections: [
      ['Before you upload', 'Check that the address bar shows https://vgsfinance.com before signing in. Confirm the document request with your loan officer and upload only the required files. Avoid sending PAN, Aadhaar or bank statements through unsolicited messages.'],
      ['Protect your sign-in', 'Use a unique password. Never share a one-time password (OTP), PIN, UPI PIN, CVV or banking password with a caller. Sign out after using a shared device and remove any downloaded copies of your documents.'],
      ['Check payment requests', 'Pause if someone promises guaranteed approval, asks for money in a personal account or wants remote access to your phone. Verify the request through the lender’s official website or branch.'],
      ['If you suspect fraud', <>Contact your bank immediately using its official number. In India, call <a href="tel:1930">1930</a> or report financial cyber fraud through the <a href="https://cybercrime.gov.in/">National Cyber Crime Reporting Portal</a>. Save transaction references and messages. For more examples, see the <a href="https://www.rbi.org.in/commonman/Upload/english/Content/PDFs/English%20BEAWARE.pdf">RBI fraud awareness guide</a>.</>],
      ['Report a website issue', 'If you see a document that belongs to someone else, close it without downloading or sharing it. Send us the page address, time and a description of the problem. Do not include private documents or passwords.']
    ]
  },
  sitemap: {
    title: 'Sitemap',
    icon: Map,
    intro: 'Find loan products, calculate a monthly payment or follow up on an existing application.',
    links: {
      'Explore VGS Finance': [['Home', '/'], ['About us', '/about'], ['Financial services', '/services'], ['Gallery & loan products', '/gallery']],
      'Plan and apply': [['EMI calculator', '/emi-calculator'], ['Contact & loan enquiry', '/contact'], ['Customer portal', '/customer']],
      'Policies and safety': [['Privacy Policy', '/contact#privacy'], ['Terms of Service', '/contact#terms'], ['Data Security', '/contact#security']]
    }
  }
};

export function informationView(hash) {
  const key = hash.slice(1);
  return Object.hasOwn(pages, key) ? key : null;
}

export default function CustomerInformation({ page }) {
  const { title, intro, sections, links, icon: Icon } = pages[page];
  const heading = useRef(null);
  useEffect(() => {
    const previous = document.title;
    document.title = title + ' | VGS Finance';
    heading.current?.focus({ preventScroll: true });
    return () => { document.title = previous; };
  }, [title]);

  return (
    <section id={page} className="bg-slate-50 px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <nav aria-label="Customer information" className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {Object.entries(pages).map(([key, item]) => (
            <a key={key} href={'/contact#' + key} aria-current={key === page ? 'page' : undefined}
              className={'flex items-center justify-center gap-2 rounded-xl border px-2 py-3 text-center text-xs font-bold sm:text-sm ' +
                (key === page ? 'border-[#0A5C80] bg-[#0A5C80] text-white' : 'border-slate-200 bg-white text-[#0A5C80] hover:border-[#6EA928]')}>
              <item.icon size={16} className="shrink-0" />{item.title}
            </a>
          ))}
        </nav>
        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <header className="bg-[#041E2B] px-6 py-8 sm:px-10">
            <Icon className="mb-3 text-[#98D14B]" size={30} />
            <h1 ref={heading} tabIndex={-1} className="text-3xl font-black text-white outline-none">{title}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-200 sm:text-base">{intro}</p>
          </header>
          <div className="divide-y divide-slate-100 px-6 sm:px-10">
            {sections?.map(([label, body]) => (
              <section key={label} className="py-6">
                <h2 className="text-lg font-bold text-[#041E2B]">{label}</h2>
                <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-700 [&_a]:font-semibold [&_a]:text-[#0A5C80] [&_a]:underline">{body}</p>
              </section>
            ))}
            {links && Object.entries(links).map(([group, items]) => (
              <section key={group} className="py-6">
                <h2 className="mb-3 text-lg font-bold text-[#041E2B]">{group}</h2>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {items.map(([label, url]) => (
                    <li key={url}><a href={url} className="flex items-center justify-between rounded-lg bg-sky-50 p-3 text-sm font-semibold text-[#0A5C80] hover:underline">
                      {label}<ArrowUpRight size={16} />
                    </a></li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <div className="border-t border-slate-200 bg-slate-50 px-6 py-5 text-sm text-slate-700 sm:px-10">
            Contact VGS Financial Services Private Limited at <a className="font-bold text-[#0A5C80] underline" href="mailto:loans@vgsfinance.in">loans@vgsfinance.in</a>.
          </div>
        </article>
      </div>
    </section>
  );
}
