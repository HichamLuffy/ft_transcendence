import type { CSSProperties } from "react";
import { ArrowRight, CalendarCheck, MapPin, MapPinned, Users, Wallet } from "lucide-react";
import { Link } from "react-router";

const features = [
  {
    icon: MapPinned,
    title: "Plan the route together",
    text: "Drop places on a shared map, drag them into order, and see the whole trip day by day.",
  },
  {
    icon: Users,
    title: "Bring everyone in",
    text: "Invite friends with a link. Everyone can add ideas, vote on options and see what's decided.",
  },
  {
    icon: CalendarCheck,
    title: "Keep every detail in one place",
    text: "Flights, stays and reservations sit next to the stops they belong to, not buried in chat threads.",
  },
  {
    icon: Wallet,
    title: "Split costs without the maths",
    text: "Log what you spend as you go. Waypoint shows who owes whom when the trip ends.",
  },
];

const steps = [
  {
    title: "Start a trip",
    text: "Name it, pick your dates and invite the people coming with you.",
  },
  {
    title: "Add places and plans",
    text: "Everyone suggests stops. Vote, reorder and lock in what the group agrees on.",
  },
  {
    title: "Go, and stay in sync",
    text: "Open the day's plan on your phone. Changes show up for everyone straight away.",
  },
];

export default function Root() {
  return (
    <main className="bg-white text-neutral-900 relative">
      <style>{`
        @keyframes wp-zoom { from { transform: scale(1.08); } to { transform: scale(1); } }
        @keyframes wp-rise { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
        .wp-zoom { animation: wp-zoom 1.8s ease-out both; }
        .wp-rise { animation: wp-rise 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) both; animation-delay: var(--d, 0s); }
        @media (prefers-reduced-motion: reduce) { .wp-zoom, .wp-rise { animation: none; } }
      `}</style>
      <nav
        className="p-2 sticky top-3 mx-6 sm:mx-8 bg-white/70 backdrop-blur-md rounded-full
       border border-white/40 flex justify-between items-center z-50"
      >
        <div className="px-4 flex items-center gap-6">
          <a href="#top" className="font-bold">
            Waypoint.
          </a>
          <a href="#features" className="hidden sm:block hover:underline">
            Features
          </a>
          <a href="#how-it-works" className="hidden sm:block hover:underline">
            How it works
          </a>
        </div>
        <Link
          to="/home"
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-1 rounded-full font-bold"
        >
          <span className="block">Get Started</span>
          <ArrowRight size={18} />
        </Link>
      </nav>

      {/* Hero */}
      <section id="top" className="relative -mt-[60px] mx-3 rounded-[2rem] overflow-hidden bg-black">
        <img
          src="/friends.png"
          alt="A group of friends traveling together"
          className="wp-zoom absolute inset-0 w-full h-full object-cover object-[center_30%]"
        />
        {/* Darken the bottom for text, and the top slightly so the nav stays readable */}
        <div className="absolute inset-0 bg-linear-to-t from-black/90 via-black/30 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-black/30 to-transparent" />

        <div className="relative z-10 min-h-[100svh] flex flex-col justify-end gap-10 lg:flex-row lg:items-end lg:justify-between px-6 pb-8 pt-40 sm:px-10 sm:pb-12 lg:px-14 lg:pb-16 text-white">
          <div className="max-w-4xl">
            <h1
              className="wp-rise text-[clamp(4rem,14vw,11rem)] leading-[0.9] font-bold tracking-tight"
              style={{ "--d": "0.1s" } as CSSProperties}
            >
              Waypoint.
            </h1>
            <p
              className="wp-rise mt-5 text-2xl sm:text-4xl lg:text-5xl leading-tight text-secondary max-w-2xl"
              style={{ "--d": "0.3s" } as CSSProperties}
            >
              Explore, Connect and Organize trips.
            </p>
            <div
              className="wp-rise mt-8 flex flex-wrap items-center gap-3"
              style={{ "--d": "0.5s" } as CSSProperties}
            >
              <Link
                to="/home"
                className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-full font-bold text-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Plan your first trip</span>
                <ArrowRight size={20} />
              </Link>
              <a
                href="#how-it-works"
                className="px-6 py-3 rounded-full font-semibold text-lg border border-white/40 backdrop-blur-sm hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                See how it works
              </a>
            </div>
          </div>

          {/* Trip preview card */}
          <aside
            className="wp-rise w-full max-w-sm rounded-3xl bg-white/15 backdrop-blur-xl border border-white/25 p-5"
            style={{ "--d": "0.7s" } as CSSProperties}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xl font-bold">Lisbon with the crew</p>
                <p className="text-sm text-white/70">Jun 12 to 17 · 4 travelers</p>
              </div>
              <div className="flex -space-x-2" aria-hidden="true">
                {["A", "M", "S", "K"].map((n) => (
                  <span
                    key={n}
                    className="size-8 rounded-full bg-white text-black text-sm font-bold grid place-items-center border-2 border-black/30"
                  >
                    {n}
                  </span>
                ))}
              </div>
            </div>
            <ul className="mt-4 space-y-3">
              {[
                ["Day 1", "Alfama walk and sunset at Miradouro"],
                ["Day 2", "Day trip to Sintra"],
                ["Day 3", "Seafood dinner in Cais do Sodré"],
              ].map(([day, plan]) => (
                <li key={day} className="flex items-start gap-3">
                  <MapPin size={18} className="mt-0.5 shrink-0 text-secondary" />
                  <p className="text-sm">
                    <span className="font-bold">{day}:</span> {plan}
                  </p>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 lg:px-10 py-24 lg:py-40">
        <h2 className="text-4xl lg:text-7xl font-bold max-w-4xl">
          Everything your group needs to get from "we should go" to gone.
        </h2>

        <div className="mt-16 grid gap-x-12 gap-y-14 sm:grid-cols-2">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-5">
              <div className="shrink-0 size-12 rounded-2xl bg-primary text-primary-foreground grid place-items-center">
                <Icon size={24} />
              </div>
              <div>
                <h3 className="text-xl lg:text-2xl font-bold">{title}</h3>
                <p className="mt-2 text-neutral-600 text-lg max-w-md">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="px-6 lg:px-10 py-24 lg:py-40 bg-neutral-950 text-white"
      >
        <h2 className="text-4xl lg:text-7xl font-bold max-w-3xl">
          Three steps from idea to itinerary.
        </h2>

        <ol className="mt-16 grid gap-10 lg:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step.title} className="border-t border-white/20 pt-6">
              <span className="text-secondary font-bold text-xl">Step {i + 1}</span>
              <h3 className="mt-3 text-2xl lg:text-3xl font-bold">{step.title}</h3>
              <p className="mt-3 text-white/70 text-lg max-w-sm">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Final CTA */}
      <section className="px-6 lg:px-10 py-24 lg:py-40 text-center">
        <h2 className="text-4xl sm:text-6xl lg:text-8xl font-bold">
          Your next trip starts here.
        </h2>
        <p className="mt-6 text-xl text-neutral-600 max-w-xl mx-auto">
          Create a trip in under a minute and invite your friends.
        </p>
        <Link
          to="/home"
          className="mt-10 inline-flex items-center gap-3 bg-primary text-primary-foreground px-8 py-4 rounded-full text-xl font-bold"
        >
          <span>Get Started</span>
          <ArrowRight size={22} />
        </Link>
      </section>

      {/* Footer */}
      <footer className="px-6 lg:px-10 py-8 border-t flex flex-col sm:flex-row gap-4 justify-between items-center text-neutral-600">
        <p>&copy; {new Date().getFullYear()} Waypoint. All rights reserved.</p>
        <Link to="/legals/privacy-policy" className="hover:underline">
          Privacy policy
        </Link>
      </footer>
    </main>
  );
}