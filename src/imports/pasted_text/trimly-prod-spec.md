Build a production-quality SaaS web application called “Trimly” using Next.js + TypeScript.

I have provided multiple reference screenshots showing the intended Trimly UI across:
1. Desktop Links page — light mode
2. Desktop Analytics page — light mode
3. Desktop Settings page — light mode
4. Desktop Links page — dark mode
5. Mobile Links page — light mode

Treat these screenshots as the PRIMARY visual reference.

The implementation should closely reproduce the visual hierarchy, spacing, typography, proportions, interaction patterns, and responsive behavior shown in the references.

IMPORTANT:
Do not create a generic SaaS dashboard.
Do not add unnecessary dashboard widgets.
Do not invent a different visual style.
Do not over-design the interface.

Trimly is intentionally minimal.

CORE PRODUCT MODEL

Trimly is a production-oriented URL shortener.

The primary user journey is:

Paste URL → Shorten → Copy

Everything else is secondary.

The interface should communicate:

“Trimly is incredibly simple on the surface, while powerful underneath.”

DESIGN PRINCIPLES

Use first-principles UX:

- One dominant action per screen
- Typography and whitespace establish hierarchy
- Avoid unnecessary containers
- Prefer separators over cards where possible
- Progressive disclosure for advanced features
- Inline feedback instead of modal dialogs
- Minimal navigation
- Large comfortable interaction areas
- Clear focus states
- Accessible contrast
- No decorative elements without functional value
- No unnecessary icons
- No visual noise
- Never expose backend architecture in the UI

The visual personality should feel:

- Quiet
- Fast
- Focused
- Premium
- Trustworthy
- Effortless
- Technically sophisticated without looking technical

VISUAL SYSTEM

Overall aesthetic:

High-end minimalist SaaS.

Use:

Whitespace > decoration
Hierarchy > density
Clarity > features
Content > chrome
Function > ornament

Do NOT use:

- Gradients
- Glassmorphism
- Neon effects
- Decorative background patterns
- Large shadows
- Excessive rounded cards
- Excessive borders
- Excessive icons
- Dense dashboard layouts

COLOR SYSTEM

Light mode:

- Background: pure white / near-white
- Primary text: near-black
- Secondary text: muted gray
- Borders: extremely subtle light gray
- Cards: white
- Accent: restrained Trimly green

Dark mode:

- Background: near-black / charcoal
- Primary text: near-white
- Secondary text: muted gray
- Borders: subtle dark gray
- Inputs: slightly lighter charcoal
- Accent: the same restrained Trimly green

Use ONE primary accent color consistently.

The accent should be used for:

- Primary buttons
- Active navigation
- Success states
- Important interactive controls
- Active status indicators

Do not introduce additional bright colors.

TYPOGRAPHY

Use a modern highly legible sans-serif.

Recommended:

Inter or Geist Sans.

Use typography instead of containers to create hierarchy.

Large hero heading:

“Shorten your URL.”

Supporting text:

“Create a simple, shareable link in seconds.”

URLs should use a monospace font where useful for readability.

Use generous line height.

Avoid excessive font-weight variation.

LAYOUT

Desktop:

- Full-width application shell
- Minimal top navigation
- Comfortable maximum content width
- Large horizontal whitespace
- Large vertical whitespace
- Central primary interaction
- Content should never feel cramped

Do NOT use a large permanent sidebar for the main Links page.

Top navigation:

Trimly

Links
Analytics
Settings

Right side:

User avatar
User name
Small dropdown indicator

Active navigation should use the Trimly accent color and a subtle underline.

RESPONSIVE DESIGN

Do not simply shrink the desktop interface.

Create a genuine mobile layout.

Desktop:
- Horizontal navigation
- Wide URL input/action
- Recent links table/list
- Spacious content column

Mobile:
- Compact header
- Trimly logo
- Avatar/menu
- Hero content
- Full-width URL input
- Full-width Shorten button
- Recent links become stacked list rows
- Bottom navigation for Links / Analytics / Settings
- Large touch targets
- No cramped tables
- No horizontal overflow

Use the supplied mobile screenshot as the primary mobile reference.

ROUTES

Create these routes:

/
 /analytics
 /settings
 /links/[alias]

The root route should represent the Links experience.

--------------------------------------------------
1. LINKS PAGE
--------------------------------------------------

Route:

/

PRIMARY PURPOSE:

Paste a URL and shorten it.

Hero:

Small eyebrow:

“SHORTER LINKS. BRIGHTER POSSIBILITIES.”

Large heading:

“Shorten your URL.”

Supporting text:

“Create a simple, shareable link in seconds.”

Large URL input:

Placeholder:

“https://paste-your-long-url.com/...”

Primary button:

“Shorten URL”

The input and button should visually behave as one cohesive action.

Desktop:
input and button can exist in the same horizontal control.

Mobile:
stack input and button vertically.

CUSTOM OPTIONS

Immediately below the input:

“+ Custom options”

This must be progressive disclosure.

Initially collapsed.

When expanded, reveal:

Custom alias
Expiration date

Do not show these controls by default.

SUCCESS STATE

After shortening, show:

“Your short link is ready”

Generated URL:

“trimly.app/summer”

Actions:

Copy
Open
Share

When Copy is clicked:

“Copied”

Use a quiet success state.

Do NOT use:
- confetti
- large animations
- modal dialogs
- excessive celebration

The generated short URL should have strong visual prominence.

ERROR STATE

If the URL is invalid:

Keep the layout unchanged.

Display directly below the input:

“Enter a valid URL”

Use subtle accent/error styling.

Do not create a modal.

Do not move the entire page.

EMPTY STATE

If there are no links:

“Create your first short link”

“Paste a long URL above to get started.”

Maintain generous whitespace.

RECENT LINKS

Below the shortening experience:

“Recent links”

Right side:

“View all →”

Use a lightweight list/table.

Desktop columns:

Short link
Destination
Clicks
Status
Created
Actions

Example data:

trimly.app/summer
example.com/products/summer-collection
1,284
Active
Aug 28, 2026

trimly.app/portfolio
myportfolio.dev
892
Active
Aug 26, 2026

trimly.app/blog
medium.com/@saipraneeth
421
Active
Aug 24, 2026

trimly.app/hiring
example.com/careers
317
Active
Aug 20, 2026

trimly.app/notes
notion.so/my-notes
96
Expired
Aug 12, 2026

Use separators rather than heavy card containers.

Mobile:

Convert each row into a spacious stacked item:

Short URL
Destination
Clicks
Status
More menu

Do not force the desktop table onto mobile.

FOOTER

Subtle footer:

Trimly
“Simple links for a more open internet.”

System status:

“● All systems operational”

Links:

Terms
Privacy
Help

Keep it visually quiet.

--------------------------------------------------
2. ANALYTICS PAGE
--------------------------------------------------

Route:

/analytics

Follow the supplied Analytics reference closely.

Heading:

“Analytics”

Supporting text:

“Understand how your links perform.”

Top-right:

Date selector:

“Last 30 days”

PRIMARY METRICS

Show only three metrics initially:

Total clicks
12,842

Clicks today
684

Links created
248

The cards should remain minimal and typography-driven.

Optional comparison text:

+18% vs previous 30 days
+12% vs yesterday
+7% vs previous 30 days

MAIN VISUALIZATION

Section:

“Clicks over time”

Create a restrained line chart.

Requirements:

- Minimal gridlines
- No unnecessary legends
- One primary accent color
- Clear axis labels
- Generous whitespace
- Clean tooltip
- Responsive chart

Time controls:

Days
Weeks
Months

TOP LINKS

Below the chart:

“Top links”

Use a lightweight ranked list.

Example:

1. trimly.app/summer — 1,284
2. trimly.app/portfolio — 892
3. trimly.app/blog — 421
4. trimly.app/hiring — 317
5. trimly.app/notes — 96

DEVICE BREAKDOWN

Show:

Clicks by device

Desktop
52%

Mobile
38%

Tablet
8%

Other
2%

Use a restrained visualization.

TOP REFERRERS

Show:

Direct
42%

Google
28%

Twitter
12%

LinkedIn
8%

Reddit
5%

Other
5%

Do not overload this page.

DEEP ANALYTICS

Do not expose:

- Browser
- Geography
- Referrer details
- Device details
- Other advanced analytics

until the user chooses to explore a specific link.

--------------------------------------------------
3. INDIVIDUAL LINK PAGE
--------------------------------------------------

Route:

/links/[alias]

Example:

/links/summer

Heading:

“Summer Campaign”

Short URL:

trimly.app/summer

Destination:

example.com/products/summer-collection

Status:

Active

Clicks:

1,284

Then show:

Clicks over time

Followed by deeper analytics.

Advanced information should appear lower in the hierarchy.

Include actions such as:

Copy
Open
Share

Do not overwhelm the top of the page.

EXPIRED LINK

If expired:

Status:

“Expired”

Supporting text:

“This short link is no longer active.”

Keep this calm and informational.

--------------------------------------------------
4. SETTINGS PAGE
--------------------------------------------------

Route:

/settings

Follow the supplied Settings reference.

Desktop may use a subtle settings navigation column.

Settings sections:

Profile
Account
Preferences
Custom domain
API keys
Billing
Integrations

Main heading:

“Settings”

Supporting text:

“Manage your account and preferences.”

PROFILE

Name
Email
Profile picture
Change photo
Save changes

ACCOUNT

Password
Change password

Two-factor authentication
Off
Enable

PREFERENCES

Default link expiration
Never

Default alias length
6 characters

Notifications

Email notifications
Product updates

CUSTOM DOMAIN

Heading:

“Custom domain”

Supporting text:

“Use your own domain for branded links.”

Action:

“Add domain”

Keep all settings visually restrained.

Do not make every setting look like a large card.

--------------------------------------------------
5. DARK MODE
--------------------------------------------------

Implement a complete dark mode.

Use the supplied dark-mode screenshot as the reference.

Dark mode should NOT simply invert colors.

Use carefully selected dark neutrals.

Example conceptual hierarchy:

Page:
near-black

Surface:
slightly lighter charcoal

Border:
subtle gray

Primary text:
near-white

Secondary text:
muted gray

Accent:
same Trimly green

Preserve the exact same hierarchy and spacing between light and dark themes.

The dark mode should feel like the same product, not a different design.

--------------------------------------------------
6. COMPONENT ARCHITECTURE
--------------------------------------------------

Create reusable TypeScript/React components.

Suggested structure:

components/
  layout/
    AppHeader
    Footer
    MobileBottomNav

  links/
    UrlShortener
    CustomOptions
    ShortLinkResult
    RecentLinks
    LinkRow

  analytics/
    MetricCard
    ClicksChart
    TopLinks
    DeviceBreakdown
    Referrers

  settings/
    SettingsSidebar
    ProfileSection
    AccountSection
    PreferencesSection
    CustomDomainSection

  ui/
    Button
    Input
    Badge
    Dropdown
    Tooltip
    StatusIndicator

Use composition rather than duplicating markup.

Create a shared design system for:

- Typography
- Spacing
- Buttons
- Inputs
- Borders
- Status indicators
- Navigation
- Tables/lists
- Cards where actually necessary

--------------------------------------------------
7. TYPESCRIPT
--------------------------------------------------

Use strict TypeScript.

Create domain types such as:

type LinkStatus = "active" | "expired";

interface ShortLink {
  id: string;
  alias: string;
  destination: string;
  clicks: number;
  status: LinkStatus;
  createdAt: string;
}

interface AnalyticsSummary {
  totalClicks: number;
  clicksToday: number;
  linksCreated: number;
}

Avoid using `any`.

Use typed component props.

--------------------------------------------------
8. INTERACTION DESIGN
--------------------------------------------------

Implement realistic interactions.

URL shortening:

Idle
→ user enters URL
→ Shorten URL
→ loading state
→ success state

Button loading state:

“Shortening…”

Success:

“Your short link is ready”

Copy:

“Copy”
→
“Copied”

Custom options:

Collapsed
→ expanded

Navigation:

Links
Analytics
Settings

All should work.

More menu:

Allow realistic actions such as:

Open
Copy
Edit
Delete

Destructive actions must be visually separated from normal actions.

Do not use unnecessary confirmation modals unless genuinely required.

--------------------------------------------------
9. ACCESSIBILITY
--------------------------------------------------

Build accessible UI.

Requirements:

- Semantic HTML
- Proper labels
- Keyboard navigation
- Visible focus states
- Adequate contrast
- Accessible buttons
- Accessible form validation
- aria-labels where icons have no visible text
- Touch targets at least approximately 44px on mobile
- Do not communicate status using color alone

--------------------------------------------------
10. RESPONSIVE BREAKPOINTS
--------------------------------------------------

Design for:

Mobile:
~375px

Tablet:
~768px

Desktop:
~1280px+

Large desktop:
~1440px+

Use responsive layout rules instead of fixed dimensions.

At mobile widths:

Header becomes compact.

Primary URL input becomes full width.

Shorten button becomes full width.

Recent links become stacked.

Analytics cards stack vertically.

Settings navigation becomes a mobile-friendly navigation control.

Bottom navigation should be available on mobile.

--------------------------------------------------
11. PERFORMANCE / ENGINEERING
--------------------------------------------------

This should feel like a real production application.

Use:

Next.js App Router
TypeScript
React
CSS/Tailwind or a clean equivalent styling system

Prefer:

- Server components where appropriate
- Client components only when interaction requires them
- Reusable components
- Semantic markup
- Responsive CSS
- No unnecessary JavaScript
- No excessive animation

Do not introduce unnecessary dependencies.

If a chart library is needed, keep the implementation lightweight.

--------------------------------------------------
12. IMPORTANT VISUAL RULE
--------------------------------------------------

The reference screenshots are not inspiration.

They are the visual specification.

Match:

- spacing
- proportions
- typography hierarchy
- alignment
- navigation placement
- content density
- button sizing
- input sizing
- border subtlety
- whitespace
- responsive behavior
- dark/light theme relationship

However, make the implementation technically clean and reusable rather than reproducing the screenshot as a static image.

The final application must be an actual responsive Next.js + TypeScript interface.

--------------------------------------------------
FINAL QUALITY BAR
--------------------------------------------------

Before finishing, inspect every page at:

375px
768px
1280px
1440px

Verify:

- No horizontal overflow
- No cramped sections
- No broken typography
- No inconsistent spacing
- No excessive cards
- No unnecessary visual elements
- Primary action remains dominant
- Navigation remains understandable
- Mobile is intentionally designed
- Dark mode maintains the same hierarchy
- All interactive controls have visible states

The final result should feel like a real production SaaS product that could ship.

The core experience should immediately communicate:

Paste URL → Shorten → Copy

Everything else should remain subordinate.