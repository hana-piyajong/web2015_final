import { Link } from 'react-router-dom';

import { Button } from '../../components/ui/Button/Button';

export function LandingPage() {
  return (
    <div className="min-h-screen overflow-y-auto px-5 py-6 text-[var(--text-primary)] md:px-8">
      <header className="mx-auto flex w-full max-w-[1320px] items-center justify-between gap-4 rounded-[28px] border border-white/8 bg-[rgba(12,15,26,0.82)] px-5 py-4 backdrop-blur md:px-6">
        <div className="flex items-center gap-3 text-lg font-bold">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#6d7cff_0%,#43e7ad_100%)] text-lg font-extrabold text-white">
            P
          </span>
          <strong>Pulsecord</strong>
        </div>

        <nav className="flex items-center gap-3">
          <Link className="text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]" to="/login">
            Log in
          </Link>
          <Link to="/app">
            <Button>Open Demo</Button>
          </Link>
        </nav>
      </header>

      <main className="mx-auto mt-6 grid w-full max-w-[1320px] gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(420px,0.9fr)]">
        <section className="rounded-[36px] border border-white/8 bg-[linear-gradient(180deg,rgba(17,21,35,0.96),rgba(9,11,18,0.94))] p-6 shadow-[0_22px_90px_rgba(0,0,0,0.28)] md:p-8">
          <p className="inline-flex rounded-full border border-[#7d80ff]/25 bg-[#7d80ff]/12 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-[#b8beff]">
            Web Development Final Round
          </p>
          <h1 className="mt-5 max-w-[12ch] text-5xl font-black leading-[1.02] tracking-[-0.04em] md:text-7xl">
            Build your community in one fluid realtime workspace.
          </h1>
          <p className="mt-5 max-w-[62ch] text-base leading-8 text-[var(--text-secondary)] md:text-lg">
            A Discord-inspired collaboration interface focused on fast navigation,
            chat-first teamwork, server discovery, and room-based voice/video flow.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/app">
              <Button>Launch Dashboard</Button>
            </Link>
            <Link to="/login">
              <Button variant="secondary">Enter with Invite</Button>
            </Link>
          </div>

          <div className="mt-8 grid gap-3 md:grid-cols-3">
            <article className="rounded-[22px] border border-white/6 bg-white/4 p-4">
              <strong>Realtime</strong>
              <span className="mt-2 block text-sm text-[var(--text-muted)]">Socket-ready chat architecture</span>
            </article>
            <article className="rounded-[22px] border border-white/6 bg-white/4 p-4">
              <strong>Responsive</strong>
              <span className="mt-2 block text-sm text-[var(--text-muted)]">Built to adapt from mobile to desktop</span>
            </article>
            <article className="rounded-[22px] border border-white/6 bg-white/4 p-4">
              <strong>Scalable</strong>
              <span className="mt-2 block text-sm text-[var(--text-muted)]">Feature folders ready for backend wiring</span>
            </article>
          </div>

          <div className="mt-8 grid gap-3 md:grid-cols-2">
            <article className="rounded-[26px] bg-white/4 p-5">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">01</span>
              <strong>Servers + Channels</strong>
              <p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">Browse guilds, switch rooms instantly, and join through invite flow.</p>
            </article>
            <article className="rounded-[26px] bg-white/4 p-5">
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">02</span>
              <strong>Chat + Presence</strong>
              <p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">Realtime-style messaging, status management, activity log, and search.</p>
            </article>
          </div>
        </section>

        <section className="rounded-[36px] border border-white/8 bg-[linear-gradient(180deg,rgba(14,17,29,0.95),rgba(8,10,17,0.95))] p-6 shadow-[0_22px_90px_rgba(0,0,0,0.24)] md:p-8">
          <div className="rounded-[30px] border border-white/8 bg-white/4 p-5">
            <div className="flex items-center justify-between gap-4">
              <span className="inline-flex rounded-full border border-[#43e7ad]/20 bg-[#43e7ad]/14 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.18em] text-[#68f0b8]">
                LIVE
              </span>
              <span>General voice connected</span>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3">
              <div className="rounded-[22px] bg-[rgba(11,14,24,0.7)] p-4">
                <strong className="block text-3xl font-black">12</strong>
                <span className="mt-1 block text-sm text-[var(--text-muted)]">channels mapped</span>
              </div>
              <div className="rounded-[22px] bg-[rgba(11,14,24,0.7)] p-4">
                <strong className="block text-3xl font-black">4</strong>
                <span className="mt-1 block text-sm text-[var(--text-muted)]">core flows demo-ready</span>
              </div>
              <div className="rounded-[22px] bg-[rgba(11,14,24,0.7)] p-4">
                <strong className="block text-3xl font-black">SPA</strong>
                <span className="mt-1 block text-sm text-[var(--text-muted)]">fast room switching</span>
              </div>
            </div>

            <div className="mt-6 grid gap-4 lg:grid-cols-[88px_minmax(0,1fr)]">
              <div className="flex flex-row gap-3 lg:flex-col">
                <span className="inline-flex h-16 w-16 items-center justify-center rounded-[22px] bg-[linear-gradient(135deg,#6d7cff_0%,#43e7ad_100%)] text-xl font-extrabold">P</span>
                <span className="inline-flex h-16 w-16 items-center justify-center rounded-[22px] bg-[linear-gradient(135deg,#ff7a59_0%,#ffd166_100%)] text-xl font-extrabold">F</span>
                <span className="inline-flex h-16 w-16 items-center justify-center rounded-[22px] bg-[linear-gradient(135deg,#a855f7_0%,#4cc9f0_100%)] text-xl font-extrabold">D</span>
              </div>
              <div className="grid gap-4">
                <div className="rounded-[24px] bg-[rgba(11,14,24,0.72)] p-5">
                <strong># general-chat</strong>
                <p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">Design handoff, message history, invite join flow, and online status.</p>
                <ul className="mt-4 grid gap-2 text-sm text-[var(--text-muted)]">
                  <li>Unread badges clear on open</li>
                  <li>Search filters channels and messages</li>
                  <li>Voice/video panel updates live context</li>
                </ul>
              </div>
              <div className="grid gap-3 rounded-[24px] bg-[rgba(11,14,24,0.72)] p-5">
                <div className="h-4 w-4/5 rounded-full bg-white/8" />
                <div className="h-4 w-full rounded-full bg-white/6" />
                <div className="h-4 w-3/5 rounded-full bg-white/6" />
              </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
