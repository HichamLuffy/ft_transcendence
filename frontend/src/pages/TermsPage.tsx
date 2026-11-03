import React from 'react'

const APP_NAME = 'Waypoint'
const CONTACT_EMAIL = 'ayoubcluster@gmail.com'
const LAST_UPDATED = 'November 3, 2026'

type Section = {
  id: string
  title: string
  body: React.ReactNode
}

const sections: Section[] = [
  {
    id: 'agreement',
    title: 'Agreement to these terms',
    body: (
      <>
        <p>
          By creating an account or using {APP_NAME}, you agree to these Terms
          of Service. If you do not agree, please do not use the service.
        </p>
        <p>
          {APP_NAME} is a travel social platform where users log places they
          have visited, get personalized recommendations, form trip groups, chat
          in real time and build shared itineraries. It was built as the{' '}
          <em>ft_transcendence</em> final project at 1337 / 42 Khouribga, so it
          is an educational project run by students and not a commercial
          service.
        </p>
      </>
    ),
  },
  {
    id: 'eligibility',
    title: 'Who can use Waypoint',
    body: (
      <>
        <ul>
          <li>You must be at least 13 years old.</li>
          <li>
            You need a Google account to sign in. You are responsible for
            keeping that account secure.
          </li>
          <li>
            You must provide accurate information and may keep only one account.
          </li>
        </ul>
        <p>
          If you are under the age of majority where you live, you confirm that
          a parent or guardian is aware you are using {APP_NAME}.
        </p>
      </>
    ),
  },
  {
    id: 'your-account',
    title: 'Your account',
    body: (
      <>
        <p>
          You sign in through Google, and we do not see your password. You are
          responsible for everything that happens under your account. If you
          think someone else has accessed it, secure your Google account and let
          us know.
        </p>
        <p>
          You can delete your account at any time. See our{' '}
          <a href="/privacy">Privacy Policy</a> for what happens to your data
          afterwards.
        </p>
      </>
    ),
  },
  {
    id: 'trip-groups',
    title: 'Trip groups',
    body: (
      <>
        <p>
          Every trip group works the same way. A group with one member is a
          Solo trip, a small group is Traveling Together and a larger group is
          a Trip Crew. Only the number of members differs.
        </p>
        <ul>
          <li>
            Members of a group can read its chat and see and edit its shared
            itineraries.
          </li>
          <li>
            Group creators may remove members and manage the group, as the app
            allows.
          </li>
          <li>
            Leaving a group removes your access to it. Content you already
            shared there may remain visible to the other members.
          </li>
          <li>
            Plans made in a group are suggestions between travelers.{' '}
            {APP_NAME} does not book travel or guarantee that anyone will follow
            a plan.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'your-content',
    title: 'Your content',
    body: (
      <>
        <p>
          You keep ownership of what you post, including logged places, notes,
          photos, messages and itineraries. By posting, you give {APP_NAME} a
          limited license to store, display and process that content so we can
          run the service. For example, we show your public places on your
          profile and deliver your messages to your group.
        </p>
        <p>
          You are responsible for your content. Only post things you have the
          right to share, and only log places you have actually visited.
        </p>
      </>
    ),
  },
  {
    id: 'acceptable-use',
    title: 'Acceptable use',
    body: (
      <>
        <p>Please do not use {APP_NAME} to:</p>
        <ul>
          <li>Harass, threaten, bully or discriminate against others.</li>
          <li>
            Post illegal, hateful, sexually explicit or violent content, or
            spam.
          </li>
          <li>
            Share other people's private information, including their exact
            location or travel dates, without their consent.
          </li>
          <li>Impersonate another person or log places to mislead others.</li>
          <li>
            Attempt to access accounts or data that are not yours, or interfere
            with the service, for example through scraping, flooding the chat or
            exploiting bugs.
          </li>
          <li>Use the service for anything that breaks the law.</li>
        </ul>
        <p>
          We may remove content or suspend accounts that break these rules.
        </p>
      </>
    ),
  },
  {
    id: 'safety',
    title: 'Travel safety and meeting people',
    body: (
      <p>
        {APP_NAME} connects travelers, but we cannot verify who people are or
        how they will behave. Use good judgment when planning trips with people
        you met on the platform: meet in public places first, tell someone you
        trust about your plans and never feel pressured to share personal
        details. Recommendations and itineraries are for inspiration. Check
        opening hours, entry rules, local laws and safety advice before you
        travel.
      </p>
    ),
  },
  {
    id: 'recommendations',
    title: 'Recommendations and place data',
    body: (
      <p>
        Recommendations are generated automatically from the places you log and
        rate, and place information may come from third-party providers. It can
        be incomplete, outdated or wrong. We do not guarantee that a place
        exists, is open, is safe or suits your needs.
      </p>
    ),
  },
  {
    id: 'service-availability',
    title: 'Service availability',
    body: (
      <p>
        {APP_NAME} is a student project provided as is. It may go down, change
        or lose features without notice, and we cannot promise it will always be
        available or free of bugs. Keep your own copy of anything important,
        such as a final itinerary.
      </p>
    ),
  },
  {
    id: 'liability',
    title: 'Disclaimer and limitation of liability',
    body: (
      <>
        <p>
          To the fullest extent permitted by law, {APP_NAME} is provided
          without warranties of any kind, and its creators are not liable for
          indirect or consequential losses, lost data, or problems that arise
          from trips, meetings or plans you make through the service.
        </p>
        <p>
          Nothing in these terms limits rights you have under the law that
          cannot be waived.
        </p>
      </>
    ),
  },
  {
    id: 'termination',
    title: 'Ending your use of Waypoint',
    body: (
      <p className='line-through'>
        You may stop using {APP_NAME} and delete your account whenever you like.
        We may suspend or close accounts that break these terms or put other
        users at risk. We will try to explain why when we can.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to these terms',
    body: (
      <p>
        We may update these terms as {APP_NAME} evolves. When we do, we will
        change the date at the top of this page and, for meaningful changes,
        let you know in the app. Continuing to use the service after an update
        means you accept the new terms.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact us',
    body: (
      <p>
        Questions about these terms? Email{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    ),
  },
]

function TermsPage() {
  return (
    <main className="min-h-screen bg-white text-slate-800">
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        <header className="border-b border-slate-200 pb-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Terms of Service
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600">
            The ground rules for using {APP_NAME}, for you and for the people
            you travel with.
          </p>
          <p className="mt-4 text-sm text-slate-500">
            Last updated {LAST_UPDATED}
          </p>
        </header>

        <div className="mt-10 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)]">
          <nav aria-label="Table of contents" className="lg:sticky lg:top-8 lg:self-start">
            <p className="mb-3 text-sm font-semibold text-slate-900">
              On this page
            </p>
            <ol className="space-y-2 text-sm">
              {sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <article className="max-w-[68ch] space-y-12">
            {sections.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-8">
                <h2 className="text-xl font-semibold text-slate-900">
                  {s.title}
                </h2>
                <div className="mt-4 space-y-4 leading-relaxed text-slate-700 [&_a]:text-sky-700 [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-sky-900 [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-slate-900 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                  {s.body}
                </div>
              </section>
            ))}
          </article>
        </div>
      </div>
    </main>
  )
}

export default TermsPage