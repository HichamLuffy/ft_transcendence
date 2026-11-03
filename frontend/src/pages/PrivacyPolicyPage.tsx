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
    id: 'who-we-are',
    title: 'Who we are',
    body: (
      <>
        <p>
          {APP_NAME} is a travel social platform where you log places you have
          actually visited, get personalized recommendations, form trip groups,
          chat in real time and build shared itineraries with other travelers.
        </p>
        <p>
          {APP_NAME} was built as the <em>ft_transcendence</em> final project
          at 1337 / 42 Khouribga. It is an educational project run by students,
          not a commercial service. This policy explains what data we collect,
          why we collect it and what control you have over it.
        </p>
      </>
    ),
  },
  {
    id: 'data-we-collect',
    title: 'Data we collect',
    body: (
      <>
        <h3>From your Google account</h3>
        <p>
          You sign in with Google. When you do, Google shares your name, email
          address and profile picture with us. We do not receive your Google
          password, and we do not access your Gmail, Drive, Calendar, contacts
          or any other Google service.
        </p>

        <h3>What you add to Waypoint</h3>
        <ul>
          <li>
            Profile details, such as your display name, bio, avatar and travel
            preferences.
          </li>
          <li>
            Places you log as visited, including the place name, location, date,
            ratings, notes and photos you choose to add.
          </li>
          <li>
            Trip groups you create or join (Solo, Traveling Together or Trip
            Crew) and the list of members in each group.
          </li>
          <li>Messages you send in group chats.</li>
          <li>Itineraries you create or edit, alone or with your group.</li>
        </ul>

        <h3>Collected automatically</h3>
        <ul>
          <li>
            Session information needed to keep you signed in, such as an
            authentication token stored in a cookie.
          </li>
          <li>
            Basic technical data, such as browser type, IP address and error
            logs, used to keep the service secure and working.
          </li>
          <li>
            Your device location, only if you grant permission in your browser.
            You can refuse or revoke this at any time and still use Waypoint.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'how-we-use-data',
    title: 'How we use your data',
    body: (
      <>
        <ul>
          <li>To create your account and sign you in.</li>
          <li>
            To show your visited places on your profile and map, and to suggest
            new places based on where you have been and what you rated highly.
          </li>
          <li>
            To let you form trip groups, chat in real time and plan itineraries
            together.
          </li>
          <li>To send notifications about activity in your groups.</li>
          <li>To protect the platform against abuse and fix bugs.</li>
        </ul>
        <p>
          We do not sell your data, and we do not use it for third-party
          advertising.
        </p>
      </>
    ),
  },
  {
    id: 'who-sees-what',
    title: 'Who can see what',
    body: (
      <>
        <ul>
          <li>
            <strong>Group members</strong> can see your display name, avatar,
            the messages you send in that group and the itineraries you
            contribute to.
          </li>
          <li>
            <strong>Other users</strong> can see the profile information and
            logged places you set as public. Anything you mark as private is
            visible only to you.
          </li>
          <li>
            <strong>Your email address</strong> is never shown to other users.
          </li>
        </ul>
        <p>
          Anything you post in a group can be seen by everyone in it, so share
          only what you are comfortable with. Members can copy or screenshot
          messages, and we cannot prevent that.
        </p>
      </>
    ),
  },
  {
    id: 'third-parties',
    title: 'Third-party services',
    body: (
      <>
        <p>We rely on a small number of outside services to run Waypoint:</p>
        <ul>
          <li>
            <strong>Google Sign-In</strong> for authentication. Google handles
            your login under its own{' '}
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy Policy
            </a>
            .
          </li>
          <li>
            <strong>Map and place data providers</strong> to search for places
            and display maps. Place searches may be sent to these providers.
          </li>
          <li>
            <strong>Hosting infrastructure</strong> where our servers and
            database run.
          </li>
        </ul>
        <p>
          We share data with these services only as needed to provide the
          features above. We may also disclose data if the law requires it.
        </p>
      </>
    ),
  },
  {
    id: 'cookies',
    title: 'Cookies and local storage',
    body: (
      <p>
        We use cookies and browser storage only for essential purposes: keeping
        you signed in, remembering your session and saving basic interface
        preferences. We do not use advertising or cross-site tracking cookies.
        You can clear cookies in your browser settings, but you will be signed
        out.
      </p>
    ),
  },
  {
    id: 'retention',
    title: 'How long we keep your data',
    body: (
      <p>
        We keep your data while your account is active. If you delete your
        account, we remove your profile, logged places and personal settings.
        Messages you sent in groups and itinerary edits may be removed or
        anonymized so that other members' conversations stay intact. Backups and
        server logs are deleted on a regular schedule.
      </p>
    ),
  },
  {
    id: 'your-rights',
    title: 'Your choices and rights',
    body: (
      <>
        <p>You can, at any time:</p>
        <ul>
          <li>View and edit your profile and logged places.</li>
          <li>Change the visibility of places and profile details.</li>
          <li>Leave a trip group or delete content you created.</li>
          <li>Request a copy of the personal data we hold about you.</li>
          <li>Delete your account and the data tied to it.</li>
          <li>
            Revoke Waypoint's access from your{' '}
            <a
              href="https://myaccount.google.com/permissions"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google account permissions
            </a>
            .
          </li>
        </ul>
        <p>
          To request a data copy or account deletion, email us at{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </>
    ),
  },
  {
    id: 'security',
    title: 'Security',
    body: (
      <p>
        We protect your data with HTTPS, access controls and secure session
        handling. No online service can guarantee perfect security. If we learn
        of a breach that affects your data, we will notify affected users
        promptly.
      </p>
    ),
  },
  {
    id: 'children',
    title: 'Age requirement',
    body: (
      <p>
        {APP_NAME} is intended for people aged 13 and older. We do not knowingly
        collect data from younger children. If you believe a child has created
        an account, contact us and we will remove it.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to this policy',
    body: (
      <p>
        We may update this policy as Waypoint evolves. When we make meaningful
        changes, we will update the date at the top of this page and, where
        appropriate, notify you in the app.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact us',
    body: (
      <p>
        Questions about this policy or your data? Email{' '}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    ),
  },
]

function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-white text-slate-800">
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        <header className="border-b border-slate-200 pb-8">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600">
            What {APP_NAME} collects, why, and how you stay in control of it.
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
                <div className="policy-body mt-4 space-y-4 leading-relaxed text-slate-700 [&_a]:text-sky-700 [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-sky-900 [&_h3]:mt-6 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-slate-900 [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-slate-900 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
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

export default PrivacyPolicyPage