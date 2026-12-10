import React from "react"
import { Link } from "react-router-dom"
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  FileText,
  ShieldCheck,
} from "lucide-react"

const TermsPage: React.FC = () => {
  const sections = [
    {
      id: "acceptance",
      title: "1. Acceptance of Terms",
      content: (
        <>
          <p>
            By using Trimly, you agree to follow these terms. If you do not
            agree with them, please do not use the service.
          </p>

          <p>
            I created Trimly to solve a simple problem: making links easier to
            create, manage, share, and understand. As the founder and person
            building Trimly, I want these terms to clearly explain how I expect
            the service to be used and what you can expect from me.
          </p>
        </>
      ),
    },

    {
      id: "using-trimly",
      title: "2. Using Trimly",
      content: (
        <>
          <p>
            Trimly provides tools for creating and managing shortened URLs,
            along with features such as link expiration, analytics, and
            account-based link management.
          </p>

          <p>
            You are responsible for the links you create and how you use the
            service. Please make sure that the URLs and content you use with
            Trimly are lawful and do not intentionally harm or deceive others.
          </p>

          <p>
            As I continue building Trimly, I may introduce new features, improve
            existing functionality, or remove features that no longer make sense
            for the product.
          </p>
        </>
      ),
    },

    {
      id: "acceptable-use",
      title: "3. Acceptable Use",
      content: (
        <>
          <p>
            I built Trimly to be useful for people who need a simple and
            reliable way to work with links. I expect the service to be used
            responsibly.
          </p>

          <p>You agree not to use Trimly to:</p>

          <ul>
            <li>Break or violate applicable laws or regulations.</li>

            <li>
              Distribute malware, malicious software, or content designed to
              harm another person's device or account.
            </li>

            <li>
              Create or distribute shortened links for phishing, fraud,
              impersonation, or other deceptive activity.
            </li>

            <li>
              Attempt to gain unauthorized access to Trimly, its infrastructure,
              APIs, accounts, or another user's information.
            </li>

            <li>
              Intentionally overload, disrupt, abuse, or interfere with the
              service.
            </li>

            <li>
              Use Trimly to impersonate another person, business, or
              organization.
            </li>
          </ul>

          <p>
            If I become aware of activity that seriously abuses Trimly,
            threatens other users, or violates these terms, I may restrict or
            remove the relevant link, account, or access to the service.
          </p>
        </>
      ),
    },

    {
      id: "accounts",
      title: "4. Accounts",
      content: (
        <>
          <p>
            Some Trimly features require an account. If you create an account,
            you are responsible for keeping your login credentials secure.
          </p>

          <p>
            Please do not intentionally share your credentials or allow other
            people to use your account in a way that could compromise your
            account or the service.
          </p>

          <p>
            If you believe your account has been accessed without your
            permission, please contact me so I can look into the situation.
          </p>
        </>
      ),
    },

    {
      id: "shortened-links",
      title: "5. Shortened Links",
      content: (
        <>
          <p>
            Trimly creates shortened URLs that redirect visitors to the
            destination URL provided when the link is created.
          </p>

          <p>
            I do not control the websites or content behind the URLs that users
            submit. A shortened Trimly link should therefore not be considered
            an endorsement, recommendation, or guarantee of the destination
            website.
          </p>

          <p>
            If I discover that a shortened link is being used for malicious,
            deceptive, abusive, or prohibited activity, I may disable or remove
            that link.
          </p>

          <p>
            Links created with an expiration date may stop working after their
            configured expiration time.
          </p>
        </>
      ),
    },

    {
      id: "analytics",
      title: "6. Analytics",
      content: (
        <>
          <p>
            Trimly provides link analytics so users can understand how their
            links are being used.
          </p>

          <p>
            Depending on the features being used, analytics may include
            information such as clicks, timestamps, browser information, device
            information, referral information, or approximate geographic
            information.
          </p>

          <p>
            I use this information to provide analytics, troubleshoot issues,
            understand how Trimly is being used, and improve the product.
          </p>

          <p>
            For more information about data collection and privacy, please read
            my{" "}
            <Link
              to="/privacy"
              className="
                font-medium
                text-[#167A45]
                hover:text-[#12683B]
                hover:underline
                underline-offset-4
              "
            >
              Privacy Policy
            </Link>
            .
          </p>
        </>
      ),
    },

    {
      id: "api",
      title: "7. API Usage",
      content: (
        <>
          <p>
            If I provide access to a Trimly API, I expect it to be used
            responsibly and within any usage limits or requirements I publish.
          </p>

          <p>
            You should not intentionally send excessive requests, attempt to
            bypass usage restrictions, interfere with the API, or use API access
            to disrupt Trimly.
          </p>

          <p>
            API functionality, limits, and availability may change as I continue
            developing the platform.
          </p>
        </>
      ),
    },

    {
      id: "intellectual-property",
      title: "8. Intellectual Property",
      content: (
        <>
          <p>
            Trimly's software, interface, branding, design, and original
            materials that I create for the product belong to me or are used
            with appropriate permission.
          </p>

          <p>
            You should not copy, redistribute, modify, or present Trimly's
            original work as your own unless you have permission or applicable
            law allows you to do so.
          </p>

          <p>
            At the same time, the URLs and content you submit remain your
            responsibility. You should make sure that anything you use with
            Trimly does not violate another person's rights.
          </p>
        </>
      ),
    },

    {
      id: "availability",
      title: "9. Service Availability",
      content: (
        <>
          <p>
            I work hard to make Trimly reliable, fast, and useful, but I cannot
            promise that it will always be available or completely free from
            bugs.
          </p>

          <p>
            Trimly may occasionally be unavailable because of maintenance,
            deployments, infrastructure issues, third-party dependencies,
            network problems, or unexpected technical failures.
          </p>

          <p>
            My goal is to keep improving reliability as the product grows, but
            uninterrupted availability cannot be guaranteed.
          </p>
        </>
      ),
    },

    {
      id: "suspension",
      title: "10. Suspension and Termination",
      content: (
        <>
          <p>
            I may restrict, suspend, or terminate access to Trimly when I
            reasonably believe that an account, link, or use of the service is
            causing serious harm, abusing the platform, or violating these
            terms.
          </p>

          <p>
            This can include links involved in spam, phishing, malicious
            activity, fraud, impersonation, or other prohibited behavior.
          </p>

          <p>
            I may also take action when necessary to protect Trimly, its
            infrastructure, or other users.
          </p>
        </>
      ),
    },

    {
      id: "disclaimer",
      title: "11. Disclaimer",
      content: (
        <>
          <p>
            I build Trimly with the goal of providing a useful and reliable
            URL-shortening service. However, I cannot guarantee that every
            feature will always work perfectly, that the service will always be
            available, or that every shortened link will remain active.
          </p>

          <p>
            I also do not control third-party websites that users link to.
            Visiting a destination URL is your decision, and you should exercise
            appropriate caution when visiting unfamiliar websites.
          </p>
        </>
      ),
    },

    {
      id: "liability",
      title: "12. Limitation of Liability",
      content: (
        <>
          <p>
            To the extent permitted by applicable law, I am not responsible for
            losses or damages resulting from your use of Trimly, your inability
            to use the service, or content reached through a shortened link.
          </p>

          <p>
            This may include problems caused by third-party services,
            destination websites, service interruptions, technical failures,
            expired links, deleted links, or circumstances outside my reasonable
            control.
          </p>

          <p>
            Nothing in these terms is intended to exclude or limit rights that
            cannot legally be excluded or limited.
          </p>
        </>
      ),
    },

    {
      id: "changes",
      title: "13. Changes to Trimly",
      content: (
        <>
          <p>
            Trimly is an evolving product. As a founder and builder, I may
            change, improve, add, or remove features as I learn from users and
            continue solving problems through the product.
          </p>

          <p>
            I may also update these terms when the service changes or when I
            need to clarify how a particular feature works.
          </p>

          <p>
            When I make important changes, I may update the date shown on this
            page so you can see when the terms were last revised.
          </p>
        </>
      ),
    },

    {
      id: "contact",
      title: "14. Contact Me",
      content: (
        <>
          <p>
            If you have a question about these terms, notice a problem with
            Trimly, want to report abuse, or simply want to talk about the
            product, you can reach me directly.
          </p>

          <p>
            I am always interested in useful feedback, technical issues, and
            ideas that can help me make Trimly better.
          </p>

          <div className="pt-2">
            <a
              href="mailto:s.ibrahim.devx@gmail.com"
              className="
                inline-flex items-center gap-2
                rounded-full
                bg-[#1D1D1F]
                px-5 py-2.5
                text-[12px] font-medium !text-white
                shadow-[0_1px_2px_rgba(0,0,0,0.12)]
                transition-all duration-200
                hover:-translate-y-px
                hover:bg-black
                focus:outline-none
                focus:ring-2
                focus:ring-[#167A45]/20
                focus:ring-offset-2
              "
            >
              <span className="!text-white">Contact Me</span>

              <ExternalLink
                size={13}
                strokeWidth={1.8}
                className="!text-white"
              />
            </a>
          </div>
        </>
      ),
    },
  ]

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
      {/* Header */}
      <header className="border-b border-black/[0.06] bg-white/80 backdrop-blur-xl">
        <div
          className="
            mx-auto
            flex
            max-w-6xl
            items-center
            justify-between
            px-5
            py-4
            sm:px-7
            lg:px-8
          "
        >
          <Link
            to="/"
            className="
              group
              inline-flex
              items-center
              gap-2
              text-[13px]
              font-medium
              text-[#6E6E73]
              transition-colors
              hover:text-[#1D1D1F]
            "
          >
            <ArrowLeft
              size={15}
              strokeWidth={1.8}
              className="
                transition-transform
                duration-200
                group-hover:-translate-x-0.5
              "
            />
            Back to Trimly
          </Link>

          <div
            className="
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-black/[0.06]
              bg-[#F5F5F7]
              px-3
              py-1.5
            "
          >
            <FileText size={13} strokeWidth={1.8} className="text-[#6E6E73]" />

            <span className="text-[11px] font-medium text-[#6E6E73]">
              Terms
            </span>
          </div>
        </div>
      </header>

      {/* Main */}
      <main
        className="
          mx-auto
          max-w-4xl
          px-5
          py-14
          sm:px-7
          sm:py-20
          lg:px-8
        "
      >
        {/* Hero */}
        <section className="max-w-3xl">
          <div
            className="
              mb-5
              inline-flex
              items-center
              gap-2
              rounded-full
              border
              border-[#167A45]/10
              bg-[#167A45]/[0.06]
              px-3
              py-1.5
            "
          >
            <ShieldCheck
              size={13}
              strokeWidth={1.8}
              className="text-[#167A45]"
            />

            <span className="text-[11px] font-medium text-[#167A45]">
              Built with Clarity
            </span>
          </div>

          <h1
            className="
              text-4xl
              font-semibold
              tracking-[-0.04em]
              text-[#1D1D1F]
              sm:text-5xl
              lg:text-[56px]
              lg:leading-[1.05]
            "
          >
            Terms of Service
          </h1>

          <p
            className="
              mt-6
              max-w-2xl
              text-[15px]
              leading-7
              text-[#6E6E73]
              sm:text-[16px]
              sm:leading-8
            "
          >
            These terms explain how I expect Trimly to be used, what I do to
            keep the service running, and what you can expect as you use a
            product I am building and growing.
          </p>

          <p className="mt-4 text-[12px] text-[#86868B]">
            Last updated: September 2026
          </p>
        </section>

        {/* Founder Note */}
        <div
          className="
            mt-12
            rounded-3xl
            border
            border-black/[0.06]
            bg-white
            p-6
            shadow-[0_1px_2px_rgba(0,0,0,0.03)]
            sm:p-7
          "
        >
          <p
            className="
              text-[12px]
              leading-6
              text-[#6E6E73]
              sm:text-[13px]
            "
          >
            <strong className="font-semibold text-[#424245]">
              A note from the founder:
            </strong>{" "}
            I’m Ibrahim Shaik, the founder and builder behind Trimly. I’m a
            software engineer, tech entrepreneur, and problem solver who enjoys
            turning practical problems into useful products. Trimly is one of
            those products, and I’m actively building and improving it.
          </p>

          <p
            className="
              mt-3
              text-[12px]
              leading-6
              text-[#6E6E73]
              sm:text-[13px]
            "
          >
            I’ve kept these terms straightforward because I believe users should
            understand how a product works without unnecessary corporate
            language.
          </p>

          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
            <Link
              to="/privacy"
              className="
                text-[12px]
                font-medium
                text-[#167A45]
                transition-colors
                hover:text-[#12683B]
                hover:underline
                underline-offset-4
              "
            >
              Privacy Policy
            </Link>

            <Link
              to="/help"
              className="
                text-[12px]
                font-medium
                text-[#167A45]
                transition-colors
                hover:text-[#12683B]
                hover:underline
                underline-offset-4
              "
            >
              Help &amp; Support
            </Link>
          </div>
        </div>

        {/* Terms Sections */}
        <section className="mt-10 space-y-5">
          {sections.map((section) => (
            <article
              key={section.id}
              id={section.id}
              className="
                scroll-mt-24
                rounded-3xl
                border
                border-black/[0.06]
                bg-white
                p-6
                shadow-[0_1px_2px_rgba(0,0,0,0.03)]
                sm:p-8
              "
            >
              <div className="flex items-start gap-4">
                <div
                  className="
                    mt-0.5
                    flex
                    h-8
                    w-8
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    bg-[#F5F5F7]
                  "
                >
                  <CheckCircle2
                    size={15}
                    strokeWidth={1.8}
                    className="text-[#167A45]"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <h2
                    className="
                      text-[17px]
                      font-semibold
                      tracking-[-0.02em]
                      text-[#1D1D1F]
                      sm:text-[18px]
                    "
                  >
                    {section.title}
                  </h2>

                  <div
                    className="
                      mt-5
                      space-y-4
                      text-[13px]
                      leading-7
                      text-[#6E6E73]
                      sm:text-[14px]
                      sm:leading-7
                    "
                  >
                    {section.content}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* Founder Footer */}
        <footer className="mt-14 border-t border-black/[0.06] pt-8">
          <div
            className="
              flex
              flex-col
              gap-5
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <div>
              <p className="text-[12px] font-medium text-[#424245]">
                Ibrahim Shaik
              </p>

              <p className="mt-1 text-[11px] text-[#86868B]">
                Founder · Software Engineer · Tech Entrepreneur · Problem Solver
              </p>
            </div>

            <div className="flex items-center gap-5">
              <Link
                to="/privacy"
                className="
                  text-[11px]
                  font-medium
                  text-[#6E6E73]
                  transition-colors
                  hover:text-[#1D1D1F]
                "
              >
                Privacy
              </Link>

              <Link
                to="/help"
                className="
                  text-[11px]
                  font-medium
                  text-[#6E6E73]
                  transition-colors
                  hover:text-[#1D1D1F]
                "
              >
                Help
              </Link>

              <Link
                to="/"
                className="
                  text-[11px]
                  font-medium
                  text-[#6E6E73]
                  transition-colors
                  hover:text-[#1D1D1F]
                "
              >
                Trimly
              </Link>
            </div>
          </div>
        </footer>
      </main>
    </div>
  )
}

export default TermsPage
