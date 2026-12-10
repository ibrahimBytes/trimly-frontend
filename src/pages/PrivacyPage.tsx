import { Link } from "react-router-dom"

import { ArrowLeft, ChevronRight, Lock, ShieldCheck } from "lucide-react"

const sections = [
  { id: "overview", label: "Overview" },
  { id: "information", label: "Information I Collect" },
  { id: "usage", label: "How I Use Information" },
  { id: "links", label: "Shortened Links" },
  { id: "analytics", label: "Analytics" },
  { id: "cookies", label: "Cookies & Storage" },
  { id: "sharing", label: "Information Sharing" },
  { id: "security", label: "Data Security" },
  { id: "retention", label: "Data Retention" },
  { id: "rights", label: "Your Rights" },
  { id: "children", label: "Children’s Privacy" },
  { id: "changes", label: "Changes to This Policy" },
  { id: "contact", label: "Contact Me" },
]

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="
              group flex items-center gap-2
              text-[14px] font-semibold tracking-[-0.02em]
              text-[#1D1D1F]
            "
          >
            <span
              className="
                flex h-7 w-7 items-center justify-center
                rounded-[9px] bg-[#167A45]
                text-white
                shadow-[0_1px_2px_rgba(0,0,0,0.08)]
                transition-transform duration-200
                group-hover:scale-[1.03]
              "
            >
              <ShieldCheck size={14} strokeWidth={2} />
            </span>
            Trimly
          </Link>

          <Link
            to="/"
            className="
              inline-flex items-center gap-1.5
              text-[12px] font-medium text-[#6E6E73]
              transition-colors duration-200
              hover:text-[#1D1D1F]
            "
          >
            <ArrowLeft size={14} strokeWidth={1.8} />
            Back to app
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-20 pt-12 sm:px-6 sm:pb-24 sm:pt-16 lg:px-8 lg:pt-20">
        {/* Hero */}
        <header className="max-w-3xl border-b border-black/[0.08] pb-12">
          <div
            className="
              mb-5 inline-flex items-center gap-1.5
              rounded-full border border-[#DCE9E0]
              bg-[#F1F8F3] px-3 py-1.5
              text-[10px] font-semibold text-[#167A45]
            "
          >
            <ShieldCheck size={13} strokeWidth={1.8} />
            Privacy
          </div>

          <h1
            className="
              text-[42px] font-semibold leading-[1.05]
              tracking-[-0.045em] text-[#1D1D1F]
              sm:text-[52px] lg:text-[58px]
            "
          >
            Privacy Policy
          </h1>

          <p
            className="
              mt-5 max-w-2xl
              text-[15px] leading-7 text-[#6E6E73]
              sm:text-[16px]
            "
          >
            I respect your privacy. This Privacy Policy explains what
            information I collect through Trimly, how I use it, and the choices
            you have when using my service.
          </p>

          <p className="mt-5 text-[11px] font-medium text-[#A1A1A6]">
            Last updated: September 5, 2026
          </p>
        </header>

        <div className="mt-14 grid gap-14 lg:grid-cols-[190px_minmax(0,720px)] lg:gap-16">
          {/* Desktop table of contents */}
          <aside className="hidden lg:block">
            <div className="sticky top-20">
              <p className="mb-4 px-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#86868B]">
                On this page
              </p>

              <nav className="space-y-0.5">
                {sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="
                      block rounded-lg px-2.5 py-1.5
                      text-[11px] leading-4 text-[#86868B]
                      transition-all duration-150
                      hover:bg-white hover:text-[#1D1D1F]
                    "
                  >
                    {section.label}
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          <article className="max-w-3xl">
            {/* Mobile table of contents */}
            <div className="mb-14 lg:hidden">
              <details className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                <summary className="cursor-pointer list-none px-5 py-4 text-[12px] font-semibold text-[#1D1D1F]">
                  <span className="flex items-center justify-between">
                    <span>On this page</span>
                    <span className="text-[#86868B]">
                      {sections.length} sections
                    </span>
                  </span>
                </summary>

                <div className="border-t border-black/[0.06] px-3 py-3">
                  <nav className="space-y-0.5">
                    {sections.map((section) => (
                      <a
                        key={section.id}
                        href={`#${section.id}`}
                        className="
                          block rounded-lg px-3 py-2
                          text-[12px] text-[#6E6E73]
                          transition-colors
                          hover:bg-[#F5F5F7] hover:text-[#1D1D1F]
                        "
                      >
                        {section.label}
                      </a>
                    ))}
                  </nav>
                </div>
              </details>
            </div>

            {/* Policy content */}
            <div className="space-y-14 sm:space-y-16">
              {/* 1. Overview */}
              <section id="overview" className="scroll-mt-24">
                <SectionHeading>1. Overview</SectionHeading>

                <Paragraph>
                  I built Trimly as a URL-shortening service that helps you
                  create, manage, and analyze shortened links. This policy
                  explains how I handle information associated with your use of
                  Trimly.
                </Paragraph>

                <Paragraph>
                  By using Trimly, you acknowledge that information may be
                  processed as described in this Privacy Policy.
                </Paragraph>
              </section>

              {/* 2. Information */}
              <section id="information" className="scroll-mt-24">
                <SectionHeading>2. Information I Collect</SectionHeading>

                <SubHeading>Account information</SubHeading>

                <Paragraph>
                  If you create an account, I may collect information such as
                  your name, email address, authentication information, and
                  account preferences.
                </Paragraph>

                <SubHeading>Link information</SubHeading>

                <Paragraph>
                  When you create a shortened link, I may store information
                  associated with that link, such as the original destination
                  URL, custom alias, creation date, expiration settings, and
                  account ownership.
                </Paragraph>

                <SubHeading>Usage information</SubHeading>

                <Paragraph>
                  I may collect technical information about how you access the
                  service, such as your IP address, browser type, device
                  information, approximate location, timestamps, and referring
                  information.
                </Paragraph>
              </section>

              {/* 3. Usage */}
              <section id="usage" className="scroll-mt-24">
                <SectionHeading>3. How I Use Information</SectionHeading>

                <Paragraph>
                  I use collected information to operate, maintain, secure, and
                  improve Trimly. This may include:
                </Paragraph>

                <BulletList
                  items={[
                    "Creating and managing your account.",
                    "Creating, redirecting, and managing shortened links.",
                    "Providing link analytics and reporting.",
                    "Maintaining service reliability and performance.",
                    "Detecting abuse, fraud, and security threats.",
                    "Responding to support requests.",
                    "Communicating important service or account information.",
                    "Improving features and the overall user experience.",
                  ]}
                />

                <Paragraph>
                  I do not use your information for purposes that are
                  incompatible with this policy without providing appropriate
                  notice.
                </Paragraph>
              </section>

              {/* 4. Links */}
              <section id="links" className="scroll-mt-24">
                <SectionHeading>4. Shortened Links</SectionHeading>

                <Paragraph>
                  A shortened link may be publicly accessible depending on how
                  you use Trimly. Information contained in a destination URL can
                  therefore potentially be visible to people who access the
                  shortened link.
                </Paragraph>

                <Paragraph>
                  I recommend that you avoid placing sensitive personal
                  information, passwords, authentication tokens, or other
                  confidential data directly inside URLs.
                </Paragraph>
              </section>

              {/* 5. Analytics */}
              <section id="analytics" className="scroll-mt-24">
                <SectionHeading>5. Analytics</SectionHeading>

                <Paragraph>
                  Trimly may collect information about visits to shortened links
                  so that I can provide analytics. Depending on the features
                  enabled, analytics may include information such as visit
                  timestamps, device type, browser, referring source, and
                  approximate geographic information.
                </Paragraph>

                <Paragraph>
                  I provide analytics to help link owners understand how their
                  links are being used and to help me maintain and improve the
                  service.
                </Paragraph>
              </section>

              {/* 6. Cookies */}
              <section id="cookies" className="scroll-mt-24">
                <SectionHeading>6. Cookies & Storage</SectionHeading>

                <Paragraph>
                  Trimly may use cookies, local storage, or similar technologies
                  to keep you signed in, remember preferences, maintain
                  sessions, and provide essential functionality.
                </Paragraph>

                <Paragraph>
                  I may also use these technologies to understand service usage
                  and improve performance. Where required by applicable law, I
                  will provide appropriate choices regarding non-essential
                  technologies.
                </Paragraph>
              </section>

              {/* 7. Sharing */}
              <section id="sharing" className="scroll-mt-24">
                <SectionHeading>7. Information Sharing</SectionHeading>

                <Paragraph>
                  I do not sell your personal information. I may share
                  information when reasonably necessary to provide, maintain,
                  secure, or protect the service.
                </Paragraph>

                <BulletList
                  items={[
                    "Service providers that help me operate Trimly.",
                    "Infrastructure, hosting, analytics, or security providers.",
                    "Professional advisers where reasonably necessary.",
                    "Authorities when required by applicable law.",
                    "Other parties when necessary to protect Trimly, my users, or the public from fraud or abuse.",
                  ]}
                />

                <Paragraph>
                  When I work with third-party service providers, I expect them
                  to handle information according to their contractual
                  obligations and applicable privacy requirements.
                </Paragraph>
              </section>

              {/* 8. Security */}
              <section id="security" className="scroll-mt-24">
                <SectionHeading>8. Data Security</SectionHeading>

                <div
                  className="
                    my-6 flex gap-3.5 rounded-2xl
                    border border-[#DCE9E0]
                    bg-[#F4F9F5] p-5
                  "
                >
                  <Lock
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#167A45]"
                    strokeWidth={1.8}
                  />

                  <div>
                    <p className="text-[13px] font-semibold text-[#1D1D1F]">
                      I take reasonable security measures
                    </p>

                    <p className="mt-1.5 text-[12px] leading-6 text-[#6E6E73]">
                      I use appropriate technical and organizational safeguards
                      designed to protect information against unauthorized
                      access, alteration, disclosure, or destruction.
                    </p>
                  </div>
                </div>

                <Paragraph>
                  However, no internet service or method of electronic storage
                  can be guaranteed to be completely secure. I recommend using
                  strong, unique credentials and protecting access to your
                  account.
                </Paragraph>
              </section>

              {/* 9. Retention */}
              <section id="retention" className="scroll-mt-24">
                <SectionHeading>9. Data Retention</SectionHeading>

                <Paragraph>
                  I retain information for as long as reasonably necessary to
                  provide Trimly, maintain business and security records, comply
                  with legal obligations, resolve disputes, and enforce
                  applicable agreements.
                </Paragraph>

                <Paragraph>
                  When information is no longer required for these purposes, I
                  may delete or anonymize it in accordance with my retention
                  practices.
                </Paragraph>
              </section>

              {/* 10. Rights */}
              <section id="rights" className="scroll-mt-24">
                <SectionHeading>10. Your Rights</SectionHeading>

                <Paragraph>
                  Depending on where you live and applicable law, you may have
                  rights regarding your personal information, including the
                  ability to:
                </Paragraph>

                <BulletList
                  items={[
                    "Request access to information I hold about you.",
                    "Request correction of inaccurate information.",
                    "Request deletion of certain information.",
                    "Object to or restrict certain processing.",
                    "Request a copy of certain information in a portable format.",
                    "Withdraw consent where processing is based on consent.",
                  ]}
                />

                <Paragraph>
                  To make a privacy request, contact me using the details in the
                  Contact section below. I may need to verify your identity
                  before completing certain requests.
                </Paragraph>
              </section>

              {/* 11. Children */}
              <section id="children" className="scroll-mt-24">
                <SectionHeading>11. Children’s Privacy</SectionHeading>

                <Paragraph>
                  Trimly is not intended for users who are not legally permitted
                  to use the service under applicable law. I do not knowingly
                  collect personal information from children in violation of
                  applicable legal requirements.
                </Paragraph>

                <Paragraph>
                  If you believe a child has provided personal information to
                  Trimly improperly, please contact me so that I can review the
                  situation and take appropriate action.
                </Paragraph>
              </section>

              {/* 12. Changes */}
              <section id="changes" className="scroll-mt-24">
                <SectionHeading>12. Changes to This Policy</SectionHeading>

                <Paragraph>
                  I may update this Privacy Policy from time to time as Trimly
                  evolves, legal requirements change, or my data practices are
                  updated.
                </Paragraph>

                <Paragraph>
                  When I make changes, I will update the “Last updated” date at
                  the beginning of this policy. For material changes, I may
                  provide additional notice where appropriate.
                </Paragraph>
              </section>

              {/* 13. Contact */}
              <section id="contact" className="scroll-mt-24">
                <SectionHeading>13. Contact Me</SectionHeading>

                <Paragraph>
                  If you have questions about this Privacy Policy or want to
                  submit a privacy-related request, you can contact me directly.
                </Paragraph>

                <a
                  href="mailto:support@trimly.app"
                  className="
                    mt-5 inline-flex items-center gap-1
                    text-[12px] font-medium text-[#167A45]
                    underline-offset-4 transition-colors
                    hover:text-[#12683B] hover:underline
                  "
                >
                  support@trimly.app
                  <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                </a>
              </section>
            </div>

            {/* Legal notice */}
            <div
              className="
                mt-16 rounded-3xl
                border border-black/[0.06]
                bg-white p-6
                shadow-[0_1px_2px_rgba(0,0,0,0.03)]
                sm:p-7
              "
            >
              <p className="text-[12px] leading-6 text-[#6E6E73] sm:text-[13px]">
                <strong className="font-semibold text-[#424245]">
                  Important:
                </strong>{" "}
                This Privacy Policy is a product template and should be reviewed
                and adapted by qualified legal counsel before being used as the
                final privacy policy for a production service. Requirements may
                vary depending on your business structure, location, users, data
                processing activities, and applicable privacy laws.
              </p>
            </div>

            {/* Related pages */}
            <footer
              className="
                mt-10 flex flex-col gap-4
                border-t border-black/[0.07]
                pt-7
                sm:flex-row sm:items-center sm:justify-between
              "
            >
              <Link
                to="/help"
                className="
                  text-[12px] font-medium text-[#86868B]
                  transition-colors hover:text-[#1D1D1F]
                "
              >
                Help Center
              </Link>

              <div className="flex items-center gap-6">
                <Link
                  to="/terms"
                  className="
                    text-[12px] font-medium text-[#86868B]
                    transition-colors hover:text-[#1D1D1F]
                  "
                >
                  Terms of Service
                </Link>

                <Link
                  to="/"
                  className="
                    text-[12px] font-medium text-[#86868B]
                    transition-colors hover:text-[#1D1D1F]
                  "
                >
                  Back to Trimly
                </Link>
              </div>
            </footer>
          </article>
        </div>
      </main>
    </div>
  )
}

/* ---------------------------------------------------------
   Reusable components
--------------------------------------------------------- */

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2
      className="
        text-[21px] font-semibold
        tracking-[-0.025em] text-[#1D1D1F]
        sm:text-[23px]
      "
    >
      {children}
    </h2>
  )
}

function SubHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mt-7 text-[13px] font-semibold text-[#424245]">
      {children}
    </h3>
  )
}

function Paragraph({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-5 text-[14px] leading-7 text-[#6E6E73] sm:text-[15px]">
      {children}
    </p>
  )
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 space-y-2.5 pl-5 text-[14px] leading-7 text-[#6E6E73] sm:text-[15px]">
      {items.map((item) => (
        <li key={item} className="list-disc pl-1">
          {item}
        </li>
      ))}
    </ul>
  )
}
