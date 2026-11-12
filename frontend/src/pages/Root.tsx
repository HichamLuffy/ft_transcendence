import type { CSSProperties } from "react";
import { ArrowRight, CalendarCheck, MapPinned, Users, Wallet } from "lucide-react";
import { Link } from "react-router";

const features = [
  {
    icon: MapPinned,
    title: "Plan the route together",
    text: "Drop places on a shared map, drag them into order and see the whole trip day by day.",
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

// TODO: replace the placeholder entries with the real teammates
const team = [
  { name: "Ayoub Alahyane", role: "Tech Lead", img_url: "https://avatars.githubusercontent.com/u/145575343?v=4" },
  { name: "Ayoub Alahyane", role: "Tech Lead", img_url: "https://avatars.githubusercontent.com/u/145575343?v=4" },
  { name: "Ayoub Alahyane", role: "Tech Lead", img_url: "https://avatars.githubusercontent.com/u/145575343?v=4" },
  { name: "Ayoub Alahyane", role: "Tech Lead", img_url: "https://avatars.githubusercontent.com/u/145575343?v=4" },
];

const delay = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

export default function Root() {
  return (
    <main className="wp bg-background text-foreground font-[Figtree,system-ui,sans-serif] max-w-[1500px] mx-auto">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Figtree:wght@400;500;700&display=swap');
        .wp .display { font-family: 'Bricolage Grotesque', Figtree, system-ui, sans-serif; letter-spacing: -0.035em; }
        @keyframes wp-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
        .wp-in { opacity: 0; animation: wp-in .7s ease-out var(--d, 0s) forwards; }
        @media (prefers-reduced-motion: reduce) {
            .wp-in { animation: none; opacity: 1; transform: none; }
        }
      `}</style>
      <nav className="sticky top-0 z-50 flex items-center justify-between px-6 lg:px-10 h-16 bg-background/85 backdrop-blur-md border-b border-border">
        <div className="flex items-center gap-8">
          <a href="#top" aria-label="Waypoint home" className="block size-20 shrink-0">
            <img src="/logo-figma.png" alt="" className="size-full object-contain" />
          </a>
          <a href="#features" className="hidden sm:block hover:underline underline-offset-4">
            Features
          </a>
          <a href="#how-it-works" className="hidden sm:block hover:underline underline-offset-4">
            How it works
          </a>
          <a href="#about" className="hidden sm:block hover:underline underline-offset-4">
            About
          </a>
        </div>
        <Link
          to="/home"
          className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2 rounded-full font-bold hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Get started
          <ArrowRight size={18} />
        </Link>
      </nav>

      <section id="top" className="grid lg:grid-cols-12 gap-14 items-center px-6 lg:px-10 pt-14 pb-24 lg:pt-20 lg:pb-32">
        <div className="lg:col-span-6">
          <h1 className="display wp-in text-[clamp(3rem,7.5vw,6.5rem)] leading-[0.95] font-extrabold" style={delay(0.05)}>
            Plan the trip, not the group chat.
          </h1>
          <p className="wp-in mt-6 text-xl lg:text-2xl text-muted-foreground max-w-lg leading-snug" style={delay(0.2)}>
            One shared map, one itinerary and one running tab for everyone coming along.
          </p>
          <div className="wp-in mt-9 flex flex-wrap items-center gap-3" style={delay(0.35)}>
            <Link
              to="/home"
              className="flex items-center gap-2 bg-secondary text-secondary-foreground px-7 py-3.5 rounded-full font-bold text-lg hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Plan your first trip
              <ArrowRight size={20} />
            </Link>
            <a
              href="#how-it-works"
              className="px-7 py-3.5 rounded-full font-semibold text-lg border border-foreground/30 hover:bg-foreground/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              See how it works
            </a>
          </div>
        </div>

        <div className="lg:col-span-6 relative mb-10 lg:mb-0">
          <div className="relative mx-auto w-full max-w-[560px] -rotate-3">
            <span
              aria-hidden="true"
              className="absolute -top-4 -left-5 z-10 h-9 w-24 -rotate-[38deg] bg-secondary/70 shadow-sm backdrop-blur-[1px]"
              style={{
                clipPath:
                  "polygon(0 8%, 6% 0, 12% 8%, 18% 0, 100% 0, 100% 100%, 18% 100%, 12% 92%, 6% 100%, 0 92%)",
              }}
            />
            <span
              aria-hidden="true"
              className="absolute -top-4 -right-5 z-10 h-9 w-24 rotate-[38deg] bg-secondary/70 shadow-sm backdrop-blur-[1px]"
              style={{
                clipPath:
                  "polygon(0 0, 82% 0, 88% 8%, 94% 0, 100% 8%, 100% 92%, 94% 100%, 88% 92%, 82% 100%, 0 100%)",
              }}
            />
            <div className="relative aspect-4/5 sm:aspect-5/4 overflow-hidden rounded-xl bg-primary/20 border-[6px] border-card shadow-xl">
              <img
                src="/friends.png"
                alt="A group of friends traveling together"
                className="absolute inset-0 w-full h-full object-cover"
              />
            </div>
          </div>

          {/* <aside
            className="wp-in absolute left-4 right-4 sm:right-auto sm:w-80 -bottom-10 lg:-left-10 rounded-3xl bg-card text-card-foreground p-5 shadow-xl border border-border"
            style={delay(0.7)}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="display text-xl font-extrabold">Lisbon with the crew</p>
                <p className="text-sm text-muted-foreground">Jun 12 to 17, 4 travelers</p>
              </div>
              <div className="flex -space-x-2" aria-hidden="true">
                {["A", "M", "S", "K"].map((n) => (
                  <span
                    key={n}
                    className="size-8 rounded-full bg-muted text-sm font-bold grid place-items-center border-2 border-card"
                  >
                    {n}
                  </span>
                ))}
              </div>
            </div>
            <ul className="mt-3 space-y-1.5 text-sm">
              <li><span className="font-bold">Day 1</span> Alfama walk and sunset at Miradouro</li>
              <li><span className="font-bold">Day 2</span> Day trip to Sintra</li>
              <li><span className="font-bold">Day 3</span> Seafood dinner in Cais do Sodré</li>
            </ul>
          </aside> */}
        </div>
      </section>

      <section id="features" className="px-6 lg:px-10 py-24 lg:py-36 grid lg:grid-cols-[1fr_1.3fr] gap-12 lg:gap-24">
        <h2 className="display text-4xl lg:text-6xl font-extrabold leading-[1.02] lg:sticky lg:top-28 self-start">
          Everything your group needs to get from "we should go" to gone.
        </h2>
        <div>
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-5 py-8 border-t border-border last:border-b">
              <div className="shrink-0 size-12 rounded-full bg-muted grid place-items-center">
                <Icon size={22} />
              </div>
              <div>
                <h3 className="display text-2xl font-extrabold">{title}</h3>
                <p className="mt-2 text-lg text-muted-foreground max-w-md">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="px-6 lg:px-10 py-24 lg:py-36 bg-muted rounded-[2rem] mx-3">
        <h2 className="display text-4xl lg:text-6xl font-extrabold max-w-3xl leading-[1.02]">
          Three steps from idea to itinerary.
        </h2>

        <ol className="relative mt-20 grid gap-14 lg:grid-cols-3 lg:gap-10">
          <div
            className="hidden lg:block absolute left-0 right-0 top-[15px] border-t-2 border-dashed border-foreground/40"
            aria-hidden="true"
          />
          {steps.map((step, i) => (
            <li key={step.title} className="relative">
              <span className="relative z-10 grid size-8 place-items-center rounded-full bg-secondary ring-2 ring-foreground text-sm font-extrabold">
                {i + 1}
              </span>
              <h3 className="display mt-6 text-2xl lg:text-3xl font-extrabold">{step.title}</h3>
              <p className="mt-3 text-lg text-muted-foreground max-w-sm">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        id="about"
        className="scroll-mt-16 px-6 lg:px-10 py-24 lg:py-36 grid lg:grid-cols-[1fr_1.3fr] gap-12 lg:gap-24"
      >
        <div className="lg:sticky lg:top-28 self-start">
          <h2 className="display text-4xl lg:text-6xl font-extrabold leading-[1.02]">
            Built by five people who love to travel.
          </h2>
          <p className="mt-6 text-lg text-muted-foreground max-w-md">
            Waypoint is our final project of the 42 Network common core, ft_transcendence. We started
            building it in August 2026 and finished in November 2026.
          </p>
        </div>

        <ul className="grid grid-cols-2 gap-x-5 gap-y-10 sm:gap-x-8">
          {team.map((member, i) => (
            <li key={`${member.name}-${i}`}>
              <div className="aspect-square rounded-3xl overflow-hidden bg-muted">
                <img
                  src={member.img_url}
                  alt={`Portrait of ${member.name}`}
                  loading="lazy"
                  className="size-full object-cover"
                />
              </div>
              <h3 className="display mt-4 text-xl lg:text-2xl font-extrabold">{member.name}</h3>
              <p className="text-muted-foreground">{member.role}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-3 mt-3 rounded-[2rem] bg-primary text-primary-foreground px-6 lg:px-14 py-20 lg:py-28 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-10">
        <div>
          <h2 className="display text-4xl sm:text-6xl lg:text-7xl font-extrabold leading-[1] max-w-2xl">
            Your next trip starts here.
          </h2>
          <p className="mt-6 text-xl text-primary-foreground/70 max-w-md">
            Create a trip in under a minute and invite your friends.
          </p>
        </div>
        <Link
          to="/home"
          className="self-start lg:self-auto inline-flex items-center gap-3 bg-secondary text-secondary-foreground px-8 py-4 rounded-full text-xl font-bold hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Get started
          <ArrowRight size={22} />
        </Link>
      </section>

      <footer className="px-6 lg:px-10 py-8 mt-6 flex flex-col sm:flex-row gap-4 justify-between items-center text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Waypoint. All rights reserved.</p>
        <Link to="/legals/privacy-policy" className="hover:underline">
          Privacy policy
        </Link>
      </footer>
    </main>
  );
}