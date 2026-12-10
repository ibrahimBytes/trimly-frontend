import { WORKSPACE_HOME } from "@/workspacePath"
import { TrimlyLogo } from "@/components/brand/TrimlyLogo"
import {
  ArrowLeft,
  ArrowUpRight,
  BriefcaseBusiness,
  Code2,
  GitBranch,
  Link2,
  Mail,
  Server,
  ShieldCheck,
  Zap,
} from "lucide-react"

import { useNavigate } from "react-router-dom"

const PROFILE = {
  name: "Ibrahim Shaik",
  role: "Software Engineer",
  email: "s.ibrahim.devx@gmail.com",
  githubUrl: "https://github.com/ibrahimBytes",
  background:
    "I’m a software engineer, tech entrepreneur, and problem solver focused on building reliable software, thoughtful products, and practical solutions to real problems.",
  location: "Andhra Pradesh, India",
  availability: "Open to professional opportunities",
}

const CURRENT_CAPABILITIES = [
  "Short and custom links",
  "Link ownership and management",
  "URL expiration",
  "Authentication and authorization",
  "Two-factor authentication",
  "Google authentication",
  "Click analytics",
  "Redis-backed URL resolution",
  "Kafka-based asynchronous click processing",
]

const V2_CAPABILITIES = [
  {
    icon: Zap,
    eyebrow: "01",
    title: "Faster redirects",
    description:
      "I’m improving the redirect path through better caching, request handling, measurement, and observability.",
  },
  {
    icon: Server,
    eyebrow: "02",
    title: "Advanced analytics",
    description:
      "I’m working toward deeper visibility into referrers, devices, browsers, geographic information, unique visitors, bots, and engagement.",
  },
  {
    icon: Link2,
    eyebrow: "03",
    title: "Better link management",
    description:
      "I’m building a more capable workspace for organizing growing collections of links with search, folders, tags, and filtering.",
  },
  {
    icon: Code2,
    eyebrow: "04",
    title: "Developer platform",
    description:
      "I’m designing API keys and developer APIs that make it possible to create and manage Trimly links from other applications.",
  },
  {
    icon: Link2,
    eyebrow: "05",
    title: "Custom domains",
    description:
      "I’m adding more control over link identity with support for domains that can belong to products, brands, and teams.",
  },
  {
    icon: ArrowUpRight,
    eyebrow: "06",
    title: "Smarter routing",
    description:
      "I’m building a foundation for controlled routing, experimentation, and more intelligent link delivery.",
  },
]

const ENGINEERING_CAPABILITIES = [
  {
    icon: Server,
    title: "Backend",
    description:
      "I use Spring Boot services with PostgreSQL persistence and owner-scoped application behavior.",
  },
  {
    icon: Zap,
    title: "Performance",
    description:
      "I use Redis-backed URL resolution to reduce repeated database work on the redirect path.",
  },
  {
    icon: GitBranch,
    title: "Event processing",
    description:
      "I use Kafka to separate click-event processing from the primary redirect workflow.",
  },
  {
    icon: ShieldCheck,
    title: "Security",
    description:
      "I’ve implemented authentication, authorization, JWT-based sessions, two-factor authentication, and Google authentication.",
  },
  {
    icon: Code2,
    title: "Frontend",
    description:
      "I build the frontend with React and TypeScript, focusing on responsive interfaces and focused route-level experiences.",
  },
  {
    icon: Link2,
    title: "Infrastructure",
    description:
      "I use Cloudflare Workers as the public edge layer while the application runs on managed infrastructure.",
  },
]

export function AboutPage() {
  const navigate = useNavigate()

  return (
    <main className="min-h-full w-full bg-[#F5F5F7] text-[#1D1D1F]">
      {/* ---------------------------------------------------------
          TOP PROFILE
      --------------------------------------------------------- */}

      <section className="border-b border-black/[0.06] bg-[#F5F5F7]">
        <div className="mx-auto max-w-6xl px-6 pb-20 pt-8 sm:px-8 md:pb-28 md:pt-10">
          <button
            type="button"
            onClick={() => navigate(WORKSPACE_HOME)}
            className="
              group
              inline-flex
              items-center
              gap-1.5
              text-[13px]
              font-medium
              text-[#6E6E73]
              transition-colors
              hover:text-[#1D1D1F]
              focus:outline-none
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
          </button>

          <div className="mt-16 max-w-4xl sm:mt-20">
            <p className="text-[13px] font-medium tracking-[-0.01em] text-[#86868B]">
              {PROFILE.role}
            </p>

            <h1
              className="
                mt-2
                text-[42px]
                font-semibold
                leading-[1]
                tracking-[-0.055em]
                text-[#1D1D1F]
                sm:text-[58px]
                md:text-[72px]
                lg:text-[80px]
              "
            >
              {PROFILE.name}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-[#86868B]">
              <span>{PROFILE.location}</span>

              <span className="h-1 w-1 rounded-full bg-[#A1A1A6]" />

              <span>{PROFILE.availability}</span>
            </div>

            <p className="mt-7 max-w-2xl text-[16px] leading-7 text-[#6E6E73] sm:text-[17px]">
              {PROFILE.background}
            </p>

            <div className="mt-8 flex flex-wrap gap-2">
              {/* GitHub */}
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  inline-flex
                  h-10
                  items-center
                  gap-2
                  rounded-full
                  bg-[#1D1D1F]
                  px-4
                  text-[13px]
                  font-medium
                  !text-white
                  transition-all
                  duration-200
                  hover:bg-black
                  hover:scale-[1.01]
                  focus:outline-none
                  focus:ring-2
                  focus:ring-[#1D1D1F]/20
                "
              >
                <GitBranch
                  size={14}
                  strokeWidth={1.8}
                  className="!text-white"
                />

                <span className="!text-white">GitHub</span>

                <ArrowUpRight
                  size={13}
                  strokeWidth={1.8}
                  className="!text-white"
                />
              </a>

              {/* Contact */}
              <a
                href={`mailto:${PROFILE.email}`}
                className="
                  inline-flex
                  h-10
                  items-center
                  gap-2
                  rounded-full
                  border
                  border-black/[0.12]
                  bg-white
                  px-4
                  text-[13px]
                  font-medium
                  !text-[#1D1D1F]
                  transition-all
                  duration-200
                  hover:bg-[#FAFAFA]
                  hover:border-black/[0.18]
                  hover:scale-[1.01]
                  focus:outline-none
                  focus:ring-2
                  focus:ring-[#167A45]/20
                "
              >
                <Mail size={14} strokeWidth={1.8} className="!text-[#1D1D1F]" />

                <span className="!text-[#1D1D1F]">Contact</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------
          TRIMLY HERO
      --------------------------------------------------------- */}

      <section className="overflow-hidden bg-white">
        <div className="mx-auto max-w-6xl px-6 py-24 sm:px-8 sm:py-32 md:py-40">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-[13px] font-medium tracking-wide text-[#6E6E73]">
              What I’m building
            </p>

            <h2
              className="
                mt-4
                text-[46px]
                font-semibold
                leading-[1.02]
                tracking-[-0.055em]
                sm:text-[64px]
                md:text-[82px]
              "
            >
              Trimly v2.
            </h2>

            <p
              className="
                mx-auto
                mt-6
                max-w-2xl
                text-[21px]
                leading-[1.35]
                tracking-[-0.02em]
                text-[#6E6E73]
                sm:text-[26px]
              "
            >
              I’m building a new generation
              <br className="hidden sm:block" />
              of link infrastructure.
            </p>

            <div className="mt-9 flex justify-center">
              <span
                className="
                  inline-flex
                  items-center
                  gap-2
                  rounded-full
                  bg-[#F5F5F7]
                  px-4
                  py-2
                  text-[12px]
                  font-medium
                  text-[#6E6E73]
                "
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#167A45]" />
                Currently in development
              </span>
            </div>
          </div>

          <div className="mx-auto mt-24 max-w-5xl border-t border-black/[0.08] pt-10 sm:mt-32">
            <div className="grid gap-10 md:grid-cols-3">
              {/* Idea */}
              <div>
                <p className="text-[12px] text-[#86868B]">My idea</p>

                <p className="mt-3 text-[19px] font-medium leading-7 tracking-[-0.025em]">
                  I want to make links shorter.
                  <br />
                  And easier to manage.
                </p>
              </div>

              {/* Foundation */}
              <div>
                <p className="text-[12px] text-[#86868B]">What I built</p>

                <p className="mt-3 text-[19px] font-medium leading-7 tracking-[-0.025em]">
                  I built v1 as the
                  <br />
                  core platform.
                </p>
              </div>

              {/* Next step */}
              <div>
                <p className="text-[12px] text-[#86868B]">What’s next</p>

                <p className="mt-3 text-[19px] font-medium leading-7 tracking-[-0.025em]">
                  I’m making v2
                  <br />
                  more capable.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------
          V2 CURRENT DEVELOPMENT
      --------------------------------------------------------- */}

      <section className="bg-[#F5F5F7]">
        <div className="mx-auto max-w-6xl px-6 py-24 sm:px-8 sm:py-32">
          <div className="max-w-3xl">
            <p className="text-[12px] font-medium text-[#86868B]">
              What I’m building now
            </p>

            <h2
              className="
                mt-3
                text-[34px]
                font-semibold
                leading-[1.08]
                tracking-[-0.045em]
                sm:text-[48px]
              "
            >
              The next layer of Trimly.
            </h2>

            <p className="mt-5 max-w-2xl text-[17px] leading-7 text-[#6E6E73]">
              v2 is the next major update to Trimly. I’m improving the parts
              users see and the systems they never have to think about.
            </p>
          </div>

          <div className="mt-16 grid gap-x-10 gap-y-20 md:grid-cols-2">
            {V2_CAPABILITIES.map(
              ({ icon: Icon, eyebrow, title, description }) => (
                <article key={title} className="group">
                  <div
                    className="
                      flex
                      h-11
                      w-11
                      items-center
                      justify-center
                      rounded-2xl
                      bg-white
                      shadow-sm
                    "
                  >
                    <Icon
                      size={18}
                      strokeWidth={1.8}
                      className="text-[#1D1D1F]"
                    />
                  </div>

                  <div className="mt-6">
                    <p className="text-[11px] font-medium tracking-wide text-[#A1A1A6]">
                      {eyebrow}
                    </p>

                    <h3
                      className="
                        mt-1.5
                        text-[23px]
                        font-semibold
                        tracking-[-0.03em]
                      "
                    >
                      {title}
                    </h3>

                    <p className="mt-3 max-w-lg text-[15px] leading-6 text-[#6E6E73]">
                      {description}
                    </p>
                  </div>
                </article>
              ),
            )}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------
          V2 STATEMENT
      --------------------------------------------------------- */}

      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-6 py-24 sm:px-8 sm:py-36">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-[12px] font-medium text-[#86868B]">
              My direction
            </p>

            <h2
              className="
                mt-5
                text-[38px]
                font-semibold
                leading-[1.08]
                tracking-[-0.05em]
                sm:text-[56px]
              "
            >
              From URL shortener
              <br />
              to link infrastructure.
            </h2>

            <p className="mx-auto mt-7 max-w-2xl text-[17px] leading-7 text-[#6E6E73]">
              I see creating a link as only the beginning. With Trimly v2, I’m
              building around everything that happens before, during, and after
              a click.
            </p>

            <div className="mt-10 flex flex-wrap justify-center gap-2">
              {["Create", "Manage", "Understand", "Integrate", "Scale"].map(
                (word) => (
                  <span
                    key={word}
                    className="
                    rounded-full
                    bg-[#F5F5F7]
                    px-4
                    py-2.5
                    text-[12px]
                    font-medium
                    text-[#1D1D1F]
                  "
                  >
                    {word}
                  </span>
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------
          V1 FOUNDATION
      --------------------------------------------------------- */}

      <section className="bg-[#F5F5F7]">
        <div className="mx-auto max-w-6xl px-6 py-24 sm:px-8 sm:py-32">
          <div className="grid gap-16 md:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="text-[12px] font-medium text-[#86868B]">
                What I built first
              </p>

              <h2
                className="
                  mt-3
                  text-[34px]
                  font-semibold
                  tracking-[-0.045em]
                  sm:text-[46px]
                "
              >
                v1 built the foundation.
              </h2>

              <p className="mt-5 max-w-md text-[16px] leading-7 text-[#6E6E73]">
                I built the current system around the core capabilities required
                for reliable link creation, management, security, analytics, and
                processing.
              </p>
            </div>

            <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {CURRENT_CAPABILITIES.map((capability) => (
                <div
                  key={capability}
                  className="
                      flex
                      items-start
                      gap-3
                      border-b
                      border-black/[0.07]
                      pb-4
                    "
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#167A45]" />

                  <p className="text-[13px] leading-5 text-[#1D1D1F]">
                    {capability}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------
          ENGINEERING
      --------------------------------------------------------- */}

      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-6 py-24 sm:px-8 sm:py-32">
          <div className="max-w-3xl">
            <p className="text-[12px] font-medium text-[#86868B]">
              How I engineer Trimly
            </p>

            <h2
              className="
                mt-3
                text-[34px]
                font-semibold
                tracking-[-0.045em]
                sm:text-[46px]
              "
            >
              Built beyond the screen.
            </h2>

            <p className="mt-5 text-[16px] leading-7 text-[#6E6E73]">
              I’m developing Trimly as a production-oriented system—not simply
              as a local demonstration.
            </p>
          </div>

          <div className="mt-16 grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
            {ENGINEERING_CAPABILITIES.map(
              ({ icon: Icon, title, description }) => (
                <article key={title}>
                  <Icon
                    size={20}
                    strokeWidth={1.7}
                    className="text-[#1D1D1F]"
                  />

                  <h3 className="mt-5 text-[17px] font-semibold tracking-[-0.02em]">
                    {title}
                  </h3>

                  <p className="mt-2 text-[14px] leading-6 text-[#6E6E73]">
                    {description}
                  </p>
                </article>
              ),
            )}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------
          ENGINEERING PHILOSOPHY
      --------------------------------------------------------- */}

      <section className="bg-[#F5F5F7]">
        <div className="mx-auto max-w-6xl px-6 py-24 sm:px-8 sm:py-32">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-[12px] font-medium text-[#86868B]">
              How I build
            </p>

            <h2
              className="
                mt-4
                text-[36px]
                font-semibold
                tracking-[-0.045em]
                sm:text-[52px]
              "
            >
              Build.
              <br />
              Measure.
              <br />
              Understand.
              <br />
              Improve.
            </h2>

            <p className="mx-auto mt-8 max-w-xl text-[16px] leading-7 text-[#6E6E73]">
              I’m developing Trimly v2 through an iterative engineering process.
              I use production behavior, feedback, and measured performance to
              guide what I build next.
            </p>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------
          ABOUT IBRAHIM
      --------------------------------------------------------- */}

      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-6 py-24 sm:px-8 sm:py-32">
          <div className="grid gap-14 md:grid-cols-[0.65fr_1.35fr]">
            <div>
              <div
                className="
                  flex
                  h-14
                  w-14
                  items-center
                  justify-center
                  rounded-2xl
                  bg-[#F5F5F7]
                  text-[16px]
                  font-semibold
                  tracking-[-0.03em]
                "
              >
                {PROFILE.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>

              <h2 className="mt-6 text-[28px] font-semibold tracking-[-0.04em]">
                {PROFILE.name}
              </h2>

              <p className="mt-1 text-[14px] text-[#6E6E73]">
                Founder · Software Engineer
              </p>

              <p className="mt-2 text-[13px] text-[#86868B]">
                Tech Entrepreneur · Problem Solver
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <BriefcaseBusiness
                  size={18}
                  strokeWidth={1.7}
                  className="text-[#1D1D1F]"
                />

                <h3 className="text-[17px] font-semibold">About me</h3>
              </div>

              <p className="mt-5 max-w-2xl text-[17px] leading-7 text-[#6E6E73]">
                I’m a software engineer, tech entrepreneur, and problem solver.
                I enjoy taking practical problems, understanding the systems
                behind them, and turning those ideas into software that people
                can actually use.
              </p>

              <p className="mt-4 max-w-2xl text-[17px] leading-7 text-[#6E6E73]">
                Trimly is one of the products I’m building. It gives me a place
                to work on scalable application architecture, performance,
                security, analytics, and developer-focused infrastructure while
                solving a problem I believe can be handled better.
              </p>

              <div className="mt-8 flex flex-wrap gap-2">
                {/* GitHub */}
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    inline-flex
                    h-10
                    items-center
                    gap-2
                    rounded-full
                    bg-[#1D1D1F]
                    px-4
                    text-[13px]
                    font-medium
                    !text-white
                    transition-colors
                    hover:bg-black
                    focus:outline-none
                    focus:ring-2
                    focus:ring-[#1D1D1F]/20
                  "
                >
                  <GitBranch
                    size={14}
                    strokeWidth={1.8}
                    className="!text-white"
                  />

                  <span className="!text-white">GitHub</span>

                  <ArrowUpRight
                    size={13}
                    strokeWidth={1.8}
                    className="!text-white"
                  />
                </a>

                {/* Contact */}
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="
                    inline-flex
                    h-10
                    items-center
                    gap-2
                    rounded-full
                    border
                    border-black/[0.12]
                    bg-white
                    px-4
                    text-[13px]
                    font-medium
                    !text-[#1D1D1F]
                    transition-colors
                    hover:bg-[#F5F5F7]
                    hover:border-black/[0.18]
                    focus:outline-none
                    focus:ring-2
                    focus:ring-[#167A45]/20
                  "
                >
                  <Mail
                    size={14}
                    strokeWidth={1.8}
                    className="!text-[#1D1D1F]"
                  />

                  <span className="!text-[#fdfdff]">Get in touch</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------
          FOUNDER STATEMENT
      --------------------------------------------------------- */}

      <section className="bg-[#F5F5F7]">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-[12px] font-medium text-[#86868B]">
              Why I’m building it
            </p>

            <h2
              className="
                mt-5
                text-[32px]
                font-semibold
                leading-[1.08]
                tracking-[-0.045em]
                sm:text-[46px]
              "
            >
              I like solving problems
              <br className="hidden sm:block" />
              by building the solution.
            </h2>

            <p className="mx-auto mt-6 max-w-2xl text-[16px] leading-7 text-[#6E6E73]">
              Trimly started with a straightforward idea: links should be easy
              to create, easy to manage, and useful beyond the redirect itself.
              I’m continuing to explore that idea through the architecture and
              product direction of Trimly v2.
            </p>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------
          CLOSED SOURCE
      --------------------------------------------------------- */}

      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <ShieldCheck
              size={22}
              strokeWidth={1.7}
              className="mx-auto text-[#1D1D1F]"
            />

            <h2 className="mt-5 text-[28px] font-semibold tracking-[-0.04em]">
              Built privately. Shared thoughtfully.
            </h2>

            <p className="mt-5 text-[15px] leading-7 text-[#6E6E73]">
              I currently maintain Trimly as a closed-source project. I’m happy
              to discuss the engineering, architecture, product decisions, and
              technical challenges behind it with recruiters, interviewers,
              clients, and other professionals.
            </p>

            {/* Contact button */}
            <a
              href={`mailto:${PROFILE.email}`}
              className="
                mt-7
                inline-flex
                h-10
                items-center
                justify-center
                gap-2
                rounded-full
                bg-[#167A45]
                px-6
                text-[13px]
                font-medium
                !text-white
                transition-all
                duration-200
                hover:bg-[#12683A]
                hover:scale-[1.01]
                focus:outline-none
                focus:ring-2
                focus:ring-[#167A45]/20
                focus:ring-offset-2
              "
            >
              <Mail size={14} strokeWidth={1.8} className="!text-white" />

              <span className="!text-white">Contact me</span>
            </a>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------
          FINAL
      --------------------------------------------------------- */}

      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-6 py-24 text-center sm:px-8 sm:py-32">
          <p className="text-[12px] font-medium text-[#86868B]">
            <TrimlyLogo size={24} variant="symbol-with-wordmark" />
          </p>

          <h2
            className="
              mt-4
              text-[38px]
              font-semibold
              tracking-[-0.05em]
              sm:text-[54px]
            "
          >
            I’m building
            <br />
            the next chapter.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-[16px] leading-7 text-[#6E6E73]">
            v2 isn’t just another update. It’s the next evolution of what I’m
            building with Trimly.
          </p>

          <button
            type="button"
            onClick={() => navigate(WORKSPACE_HOME)}
            className="
              mt-8
              inline-flex
              h-11
              items-center
              justify-center
              gap-2
              rounded-full
              bg-[#1D1D1F]
              px-5
              text-[13px]
              font-medium
              !text-white
              transition-all
              duration-200
              hover:bg-black
              hover:scale-[1.01]
              focus:outline-none
              focus:ring-2
              focus:ring-[#1D1D1F]/20
              focus:ring-offset-2
            "
          >
            <span className="!text-white">Open Trimly</span>

            <ArrowUpRight size={14} strokeWidth={1.8} className="!text-white" />
          </button>

          <footer
            className="
              mt-24
              flex
              flex-col
              gap-2
              border-t
              border-black/[0.07]
              pt-6
              text-[11px]
              text-[#86868B]
              sm:flex-row
              sm:items-center
              sm:justify-between
            "
          >
            <p>© {new Date().getFullYear()} Trimly</p>

            <p>Founded and built by {PROFILE.name}.</p>
          </footer>
        </div>
      </section>
    </main>
  )
}
