import React from 'react'

const APP_NAME = 'Waypoint'
const CONTACT_EMAIL = 'ayoubcluster@gmail.com'
const LAST_UPDATED = 'November 20, 2026'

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
          {APP_NAME} is a travel social platform where you plan trips with
          friends, build day-by-day itineraries together, chat in real time,
          share trip photos, review places and cities and keep a bucket list of
          where you want to go next.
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
        <h3>Your account</h3>
        <ul>
          <li>
            <strong>Email and password sign-up:</strong> your email address,
            your full name and your password. We store only a secure (Argon2)
            hash of your password, never the password itself.
          </li>
          <li>
            <strong>Google sign-in:</strong> Google shares your name, email
            address and Google account ID with us. We do not receive your Google
            password, and we do not access your Gmail, Drive, Calendar, contacts
            or any other Google service.
          </li>
          <li>
            <strong>Two-factor authentication:</strong> if you turn it on, we
            store short-lived one-time codes that we email to you. Password
            reset links are also single-use and expire after a few minutes.
          </li>
          <li>
            <strong>API key:</strong> if you generate one for the public API,
            we store it so we can check your requests.
          </li>
        </ul>

        <h3>What you add to Waypoint</h3>
        <ul>
          <li>
            Profile details: display name, bio, country, up to three travel
            styles and an optional avatar image.
          </li>
          <li>
            Trips you create or join: name, dates, destination city, theme,
            whether the trip is public or private, and its members, invitations
            and join requests.
          </li>
          <li>
            Trip activities you add to an itinerary (day, time, place, notes and
            tags) and photos you upload to a trip, with their captions.
          </li>
          <li>Friend requests and your friends list.</li>
          <li>Messages you send in direct and trip group chats.</li>
          <li>Ratings and comments you leave on places and cities.</li>
          <li>Places and cities you save to your bucket list.</li>
        </ul>
        <p>
          Your visited places and cities are not entered separately. They are
          worked out from the trips you have been part of and the places in
          their itineraries.
        </p>

        <h3>Collected automatically</h3>
        <ul>
          <li>
            A sign-in token stored in a secure, HttpOnly cookie to keep you
            logged in.
          </li>
          <li>
            The time you were last active, used to show your friends whether you
            are online.
          </li>
          <li>
            Notifications we create for you, such as friend requests, trip
            invitations and new messages.
          </li>
          <li>
            Basic technical data, such as IP address and server logs, used to
            keep the service secure and working.
          </li>
        </ul>
        <p>
          We do not ask for or collect your device location.
        </p>
      </>
    ),
  },
  {
    id: 'how-we-use-data',
    title: 'How we use your data',
    body: (
      <>
        <ul>
          <li>To create your account, sign you in and keep it secure.</li>
          <li>
            To send you emails you need: two-factor codes and password reset
            links.
          </li>
          <li>
            To let you add friends, plan trips together, chat in real time and
            share trip photos.
          </li>
          <li>
            To show your profile, travel stats, visited places and calendar of
            trips.
          </li>
          <li>To show ratings and reviews on places and cities.</li>
          <li>To send you in-app notifications about activity that involves you.</li>
          <li>To protect the platform against abuse and fix bugs.</li>
        </ul>
        <p>
          We do not sell your data, and we do not use it for advertising.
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
            <strong>Any signed-in user</strong> can see your profile: display
            name, avatar, bio, country, travel styles and your number of
            friends and trips. Basic profile data is also available through
            our public API.
          </li>
          <li>
            <strong>Public trips</strong> can be found and viewed by anyone on{' '}
            {APP_NAME}. Places and cities from your public trips appear as
            visited on your profile.
          </li>
          <li>
            <strong>Private trips</strong> are visible only to their members.
            Members see each other's names, avatars, activities, photos and
            group messages.
          </li>
          <li>
            <strong>Your friends</strong> can see when you were last online.
          </li>
          <li>
            <strong>Reviews</strong> you leave are public and show your name
            and avatar.
          </li>
          <li>
            <strong>Direct messages</strong> are visible only to you and the
            other person.
          </li>
          <li>
            <strong>Your email address</strong> is never shown to other users.
          </li>
        </ul>
        <p>
          Anything you post in a trip or chat can be seen by the people in it,
          so share only what you are comfortable with. They can copy or
          screenshot it, and we cannot prevent that.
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
            <strong>Google Sign-In</strong>, if you choose it. Google handles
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
            <strong>An email (SMTP) provider</strong> to deliver two-factor
            codes and password reset emails to your address.
          </li>
          <li>
            <strong>Unsplash</strong>, which hosts some of the city and place
            photos. Your browser loads these images directly from Unsplash.
          </li>
        </ul>
        <p>
          Your profile, trips, messages and uploaded photos are stored on our
          own servers. We share data with outside services only as needed for
          the features above, and we may disclose data if the law requires it.
        </p>
      </>
    ),
  },
  {
    id: 'cookies',
    title: 'Cookies and local storage',
    body: (
      <p>
        We use one essential cookie, <code>access_token</code>, to keep you
        signed in. We also use your browser's local and session storage for
        small things like remembering that you still need to finish onboarding
        and the resend timer on the two-factor code page. We do not use
        analytics, advertising or cross-site tracking cookies. If you clear
        cookies in your browser, you will be signed out.
      </p>
    ),
  },
  {
    id: 'retention',
    title: 'How long we keep your data',
    body: (
      <p>
        We keep your data while your account exists. Content you delete, such
        as a trip, activity, photo, review, bucket list item, notification,
        friend or your avatar, is removed from our database. If your account is
        deleted, we remove your profile, settings, friendships, trip
        memberships and bucket list. Messages you sent and content you added to
        shared trips may be kept or anonymized so other members' conversations
        and plans stay intact.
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
          <li>View and edit your profile, or remove your avatar.</li>
          <li>Make your trips public or private.</li>
          <li>
            Leave a trip, remove friends, and delete trips, activities, photos,
            reviews, bucket list items and notifications you own.
          </li>
          <li>Turn two-factor authentication on or off.</li>
          <li>Generate or delete your API key.</li>
          <li>
            Revoke Waypoint's access from your{' '}
            <a
              href="https://myaccount.google.com/permissions"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google account permissions
            </a>{' '}
            if you signed in with Google.
          </li>
          <li>Ask for a copy of the personal data we hold about you.</li>
          <li>Ask us to delete your account and the data tied to it.</li>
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
        We protect your data with HTTPS, Argon2 password hashing, HttpOnly
        sign-in cookies, optional two-factor authentication, file type and size
        checks on uploads and rate limits on the public API. No online service
        can guarantee perfect security. If we learn of a breach that affects
        your data, we will notify affected users promptly.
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