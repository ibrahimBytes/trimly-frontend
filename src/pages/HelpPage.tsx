import { useMemo, useState } from "react"

import { Link } from "react-router-dom"

import {
  Activity,
  AlertCircle,
  ArrowLeft,
  BarChart3,
  ChevronDown,
  CircleHelp,
  KeyRound,
  Link2,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
} from "lucide-react"

type HelpItem = {
  question: string
  answer: string
}

type HelpCategory = {
  id: string
  title: string
  description: string
  icon: typeof Link2
  items: HelpItem[]
}

const HELP_CATEGORIES: HelpCategory[] = [
  {
    id: "getting-started",
    title: "Getting started",
    description: "Learn the basics of creating and managing shortened links.",
    icon: Sparkles,
    items: [
      {
        question: "How do I shorten a URL?",
        answer:
          "Go to the Links page, paste the destination URL into the URL field, and create your short link. Trimly will generate a unique short URL that you can copy and share.",
      },
      {
        question: "Can I create a custom alias?",
        answer:
          "Yes. When custom aliases are available, you can choose your own alias while creating a link. The alias must be available and follow the characters and length rules supported by Trimly.",
      },
      {
        question: "Where can I find my shortened links?",
        answer:
          "Your shortened links are available on the Links page. From there, you can copy, open, manage, or inspect individual links.",
      },
      {
        question: "Where can I share my shortened links?",
        answer:
          "You can use a Trimly link anywhere a normal URL is accepted, including messages, documents, websites, and social posts. Before sharing, make sure the destination is appropriate and trustworthy.",
      },
    ],
  },

  {
    id: "links",
    title: "Links",
    description: "Manage your existing shortened URLs.",
    icon: Link2,
    items: [
      {
        question: "Can I edit a shortened link?",
        answer:
          "If editing is available for your link, open its details and update the destination or supported settings. Keep in mind that changing a destination affects anyone who already has the shortened URL.",
      },
      {
        question: "How do I delete a link?",
        answer:
          "Open the link management controls and choose Delete. Trimly may ask you to confirm before the link is permanently removed.",
      },
      {
        question: "What happens when a link expires?",
        answer:
          "When a link reaches its configured expiration time, Trimly can stop it from redirecting visitors to its destination. The exact behavior depends on how the link was configured.",
      },
      {
        question: "Why is my shortened link not working?",
        answer:
          "First, check that the short URL is correct. Then check whether the link has expired or been deleted. If it still does not work, make sure the destination URL itself is available.",
      },
    ],
  },

  {
    id: "analytics",
    title: "Analytics",
    description: "Understand clicks and activity on your shortened links.",
    icon: BarChart3,
    items: [
      {
        question: "What does the click count mean?",
        answer:
          "The click count represents visits recorded through a shortened Trimly URL. Depending on how analytics are processed, automated traffic and repeated visits can affect the reported number.",
      },
      {
        question: "Why are my analytics not updating immediately?",
        answer:
          "Some analytics events are processed asynchronously, so they may not appear immediately. Refresh the analytics page and give the system a little time to process the latest activity.",
      },
      {
        question:
          "Why can Trimly analytics differ from another analytics tool?",
        answer:
          "Different analytics systems use different methods for counting visits, filtering automated traffic, handling privacy protections, and identifying visitors. Because of this, small differences between services are normal.",
      },
    ],
  },

  {
    id: "settings",
    title: "Account & settings",
    description:
      "Manage your profile, security, preferences, and account options.",
    icon: Settings,
    items: [
      {
        question: "How do I change my profile information?",
        answer:
          "Open Settings and go to the Profile section. Update the information you want to change and save your changes.",
      },
      {
        question: "How do I change my profile picture?",
        answer:
          "Open Settings → Profile and select the option to change your photo. Choose an image from your device and save your profile changes.",
      },
      {
        question: "How do I change my password?",
        answer:
          "Open Settings → Account and use the password management option. For better security, use a strong password that you do not reuse on other services.",
      },
      {
        question: "Can I enable two-factor authentication?",
        answer:
          "If two-factor authentication is available for your account, you can enable it from Settings → Account. Follow the setup instructions shown by Trimly.",
      },
    ],
  },

  {
    id: "api",
    title: "API",
    description: "Use Trimly programmatically with API access.",
    icon: KeyRound,
    items: [
      {
        question: "How do I create an API key?",
        answer:
          "Open Settings → API Keys and choose Create API key. Treat your API key like a password and never expose it in browser code, public repositories, screenshots, or other public places.",
      },
      {
        question: "Where should I store my API key?",
        answer:
          "Store private API keys on a secure server or in a secrets manager. Avoid putting them directly into frontend code, public repositories, URLs, or client-side applications.",
      },
      {
        question: "What should I do if an API key is exposed?",
        answer:
          "Revoke the exposed key as soon as possible and create a new one. If a secret has been publicly exposed, assume that it may have been compromised.",
      },
    ],
  },

  {
    id: "troubleshooting",
    title: "Troubleshooting",
    description: "Quick fixes for common Trimly problems.",
    icon: AlertCircle,
    items: [
      {
        question: "My short link returns an error.",
        answer:
          "First, verify that the shortened URL is correct. Then check whether the link still exists and whether its destination is reachable. If the issue continues, you can contact me and I will take a look when I can.",
      },
      {
        question: "My custom alias is unavailable.",
        answer:
          "The alias may already be in use or may contain characters that Trimly does not allow. Try another short and descriptive alias.",
      },
      {
        question: "My changes in Settings are not appearing.",
        answer:
          "Make sure you saved your changes after editing your information. If the change still does not appear after refreshing the page, it may be a synchronization or server-side issue.",
      },
      {
        question: "I cannot access my account.",
        answer:
          "Check that you are using the correct credentials. If you have forgotten your password, use the available account recovery option. If you are still unable to access your account, contact me with the details of the problem.",
      },
    ],
  },
]

function FAQItem({
  item,
  isOpen,
  onToggle,
}: {
  item: HelpItem
  isOpen: boolean
  onToggle: () => void
}) {
  return (
    <div className="border-b border-black/[0.06] last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="
          flex w-full items-center justify-between gap-5
          py-5 text-left text-[13px] font-medium
          text-[#424245] outline-none
          transition-colors duration-200
          hover:text-[#1D1D1F]
          focus-visible:text-[#167A45]
        "
      >
        <span>{item.question}</span>

        <ChevronDown
          size={16}
          strokeWidth={1.8}
          className={`
            shrink-0 text-[#A1A1A6]
            transition-transform duration-200
            ${isOpen ? "rotate-180 text-[#167A45]" : ""}
          `}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          className="
            max-w-3xl pb-5 pr-8
            text-[13px] leading-6 text-[#6E6E73]
          "
        >
          {item.answer}
        </div>
      )}
    </div>
  )
}

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [openQuestion, setOpenQuestion] = useState<string | null>(null)

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredCategories = useMemo(() => {
    if (!normalizedQuery) {
      return HELP_CATEGORIES
    }

    return HELP_CATEGORIES.map((category) => ({
      ...category,
      items: category.items.filter(
        (item) =>
          item.question.toLowerCase().includes(normalizedQuery) ||
          item.answer.toLowerCase().includes(normalizedQuery) ||
          category.title.toLowerCase().includes(normalizedQuery),
      ),
    })).filter((category) => category.items.length > 0)
  }, [normalizedQuery])

  const totalResults = filteredCategories.reduce(
    (total, category) => total + category.items.length,
    0,
  )

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
      {/* Navigation */}
      <header
        className="
          sticky top-0 z-40
          border-b border-black/[0.06]
          bg-white/85 backdrop-blur-xl
        "
      >
        <div
          className="
            mx-auto flex h-14 max-w-6xl
            items-center justify-between
            px-5 sm:px-6 lg:px-8
          "
        >
          <Link
            to="/"
            aria-label="Back to Trimly"
            className="
              group flex items-center gap-2
              text-[14px] font-semibold
              tracking-[-0.02em] text-[#1D1D1F]
            "
          >
            <span
              className="
                flex h-7 w-7 items-center justify-center
                rounded-[9px] bg-[#167A45] text-white
                shadow-[0_1px_2px_rgba(0,0,0,0.08)]
                transition-transform duration-200
                group-hover:scale-[1.03]
              "
            >
              <CircleHelp size={14} strokeWidth={2} />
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
            Back to Trimly
          </Link>
        </div>
      </header>

      <main
        className="
          mx-auto max-w-6xl
          px-5 pb-20 pt-14
          sm:px-6 sm:pb-24 sm:pt-18
          lg:px-8 lg:pt-20
        "
      >
        {/* Hero */}
        <section className="mx-auto max-w-3xl text-center">
          <div
            className="
              mx-auto mb-6
              flex h-11 w-11
              items-center justify-center
              rounded-full
              border border-[#DCE9E0]
              bg-[#F1F8F3]
              text-[#167A45]
            "
          >
            <CircleHelp size={20} strokeWidth={1.8} />
          </div>

          <p
            className="
              mb-3
              text-[11px]
              font-semibold
              uppercase
              tracking-[0.09em]
              text-[#86868B]
            "
          >
            Trimly Help
          </p>

          <h1
            className="
              text-[42px]
              font-semibold
              leading-[1.05]
              tracking-[-0.045em]
              text-[#1D1D1F]
              sm:text-[52px]
              lg:text-[58px]
            "
          >
            How can I help?
          </h1>

          <p
            className="
              mx-auto mt-5 max-w-xl
              text-[15px] leading-7
              text-[#6E6E73]
              sm:text-[16px]
            "
          >
            Find answers about creating links, managing your account, analytics,
            APIs, and using Trimly.
          </p>

          {/* Search */}
          <div className="relative mx-auto mt-7 max-w-2xl">
            <Search
              size={17}
              strokeWidth={1.8}
              className="
                pointer-events-none
                absolute left-4 top-1/2
                -translate-y-1/2
                text-[#A1A1A6]
              "
              aria-hidden="true"
            />

            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search Trimly help"
              aria-label="Search Trimly help"
              className="
                h-13 w-full
                rounded-full
                border border-black/[0.09]
                bg-white
                pl-11 pr-5
                text-[14px]
                text-[#1D1D1F]
                shadow-[0_2px_8px_rgba(0,0,0,0.04)]
                outline-none
                placeholder:text-[#A1A1A6]
                transition-all duration-200
                focus:border-[#167A45]/50
                focus:ring-4
                focus:ring-[#167A45]/10
              "
            />
          </div>

          {normalizedQuery && (
            <p className="mt-3 text-[11px] text-[#86868B]">
              {totalResults === 0
                ? "No matching articles found."
                : `${totalResults} ${
                    totalResults === 1 ? "result" : "results"
                  } found`}
            </p>
          )}
        </section>

        {/* Help Categories */}
        <section className="mx-auto mt-16 max-w-4xl">
          {filteredCategories.length > 0 ? (
            <div className="space-y-5">
              {filteredCategories.map((category) => {
                const Icon = category.icon

                return (
                  <section
                    key={category.id}
                    className="
                        overflow-hidden
                        rounded-3xl
                        border border-black/[0.07]
                        bg-white
                        shadow-[0_1px_2px_rgba(0,0,0,0.03)]
                      "
                  >
                    {/* Category header */}
                    <div
                      className="
                          flex items-center gap-4
                          border-b
                          border-black/[0.06]
                          px-6 py-5
                          sm:px-7
                        "
                    >
                      <div
                        className="
                            flex h-10 w-10
                            shrink-0
                            items-center justify-center
                            rounded-xl
                            bg-[#F1F8F3]
                            text-[#167A45]
                          "
                      >
                        <Icon size={18} strokeWidth={1.8} />
                      </div>

                      <div className="min-w-0">
                        <h2
                          className="
                              text-[16px]
                              font-semibold
                              tracking-[-0.02em]
                              text-[#1D1D1F]
                            "
                        >
                          {category.title}
                        </h2>

                        <p
                          className="
                              mt-1
                              text-[12px]
                              leading-5
                              text-[#86868B]
                            "
                        >
                          {category.description}
                        </p>
                      </div>
                    </div>

                    {/* FAQ */}
                    <div className="px-6 sm:px-7">
                      {category.items.map((item) => {
                        const questionId = `${category.id}:${item.question}`

                        return (
                          <FAQItem
                            key={questionId}
                            item={item}
                            isOpen={openQuestion === questionId}
                            onToggle={() =>
                              setOpenQuestion((current) =>
                                current === questionId ? null : questionId,
                              )
                            }
                          />
                        )
                      })}
                    </div>
                  </section>
                )
              })}
            </div>
          ) : (
            <div
              className="
                rounded-3xl
                border border-black/[0.07]
                bg-white
                px-6 py-14
                text-center
                shadow-[0_1px_2px_rgba(0,0,0,0.03)]
              "
            >
              <div
                className="
                  mx-auto
                  flex h-11 w-11
                  items-center justify-center
                  rounded-full
                  bg-[#F5F5F7]
                  text-[#A1A1A6]
                "
              >
                <Search size={18} strokeWidth={1.8} />
              </div>

              <h2
                className="
                  mt-5
                  text-[16px]
                  font-semibold
                  text-[#1D1D1F]
                "
              >
                No results found
              </h2>

              <p
                className="
                  mx-auto mt-2
                  max-w-md
                  text-[13px]
                  leading-6
                  text-[#86868B]
                "
              >
                Try a different search term or browse the help topics above.
              </p>

              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="
                  mt-5
                  text-[12px]
                  font-medium
                  text-[#167A45]
                  underline-offset-4
                  hover:underline
                "
              >
                Clear search
              </button>
            </div>
          )}
        </section>

        {/* Quick Links */}
        {!normalizedQuery && (
          <section className="mx-auto mt-8 max-w-4xl">
            <div className="grid gap-4 sm:grid-cols-3">
              <QuickLink
                to="/"
                icon={Link2}
                title="Create a link"
                description="Create and manage shortened URLs."
              />

              <QuickLink
                to="/analytics"
                icon={Activity}
                title="View analytics"
                description="See activity and performance for your links."
              />

              <QuickLink
                to="/settings"
                icon={Settings}
                title="Open settings"
                description="Manage your account and preferences."
              />
            </div>
          </section>
        )}

        {/* Contact Me */}
        <section className="mx-auto mt-8 max-w-4xl">
          <div
            className="
              rounded-3xl
              border border-black/[0.07]
              bg-white
              px-6 py-9
              text-center
              shadow-[0_1px_2px_rgba(0,0,0,0.03)]
              sm:px-8
            "
          >
            <div
              className="
                mx-auto
                flex h-10 w-10
                items-center justify-center
                rounded-full
                bg-[#F5F5F7]
                text-[#86868B]
              "
            >
              <ShieldCheck size={18} strokeWidth={1.8} />
            </div>

            <h2
              className="
                mt-5
                text-[16px]
                font-semibold
                tracking-[-0.015em]
                text-[#1D1D1F]
              "
            >
              Can't find what you're looking for?
            </h2>

            <p
              className="
                mx-auto mt-2
                max-w-md
                text-[13px]
                leading-6
                text-[#86868B]
              "
            >
              If you cannot find an answer here, feel free to reach out to me.
              I'll do my best to help and understand what went wrong.
            </p>

            <a
              href="mailto:s.ibrahim.devx@gmail.com"
              className="
                mt-5
                inline-flex
                items-center
                gap-2
                rounded-full
                bg-[#1D1D1F]
                px-5 py-2.5
                text-[12px]
                font-medium
                !text-white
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
            </a>
          </div>
        </section>

        {/* Footer */}
        <footer
          className="
            mx-auto mt-10
            flex max-w-4xl
            flex-wrap
            items-center
            justify-center
            gap-x-5 gap-y-2
            border-t
            border-black/[0.06]
            pt-7
            text-[11px]
            text-[#A1A1A6]
          "
        >
          <Link
            to="/terms"
            className="
              transition-colors
              hover:text-[#6E6E73]
            "
          >
            Terms of Service
          </Link>

          <span aria-hidden="true" className="text-[#D2D2D7]">
            •
          </span>

          <Link
            to="/privacy"
            className="
              transition-colors
              hover:text-[#6E6E73]
            "
          >
            Privacy Policy
          </Link>

          <span aria-hidden="true" className="text-[#D2D2D7]">
            •
          </span>

          <Link
            to="/"
            className="
              transition-colors
              hover:text-[#6E6E73]
            "
          >
            Trimly
          </Link>
        </footer>
      </main>
    </div>
  )
}

function QuickLink({
  to,
  icon: Icon,
  title,
  description,
}: {
  to: string
  icon: typeof Link2
  title: string
  description: string
}) {
  return (
    <Link
      to={to}
      className="
        group
        rounded-3xl
        border border-black/[0.07]
        bg-white
        p-5
        shadow-[0_1px_2px_rgba(0,0,0,0.025)]
        transition-all duration-200
        hover:-translate-y-0.5
        hover:border-black/[0.10]
        hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]
      "
    >
      <div
        className="
          flex h-9 w-9
          items-center justify-center
          rounded-xl
          bg-[#F1F8F3]
          text-[#167A45]
          transition-transform duration-200
          group-hover:scale-[1.03]
        "
      >
        <Icon size={17} strokeWidth={1.8} />
      </div>

      <p
        className="
          mt-4
          text-[13px]
          font-semibold
          tracking-[-0.01em]
          text-[#1D1D1F]
        "
      >
        {title}
      </p>

      <p
        className="
          mt-1.5
          text-[11px]
          leading-5
          text-[#86868B]
        "
      >
        {description}
      </p>
    </Link>
  )
}
