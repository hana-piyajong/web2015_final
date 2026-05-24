import { Link } from 'react-router-dom';

import { Button } from '../../components/ui/Button/Button';

export function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center overflow-y-auto px-5 py-6 md:px-8">
      <section className="grid w-full max-w-[1080px] gap-6 rounded-[36px] border border-white/8 bg-[linear-gradient(180deg,rgba(14,17,29,0.95),rgba(8,10,17,0.95))] p-6 shadow-[0_22px_90px_rgba(0,0,0,0.28)] lg:grid-cols-[minmax(0,0.95fr)_minmax(380px,0.9fr)] md:p-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">Member access</p>
          <h1 className="mt-3 text-4xl font-black leading-tight tracking-[-0.03em] md:text-5xl">Log in to join your rooms.</h1>
          <p className="mt-4 max-w-[56ch] text-base leading-8 text-[var(--text-secondary)]">
            This screen is ready for real authentication, invite code entry, and
            server join confirmation in the next step.
          </p>
          <div className="mt-6 grid gap-3">
            <article className="rounded-[24px] border border-white/6 bg-white/4 p-5">
              <strong>Invite-ready access</strong>
              <span className="mt-2 block text-sm leading-7 text-[var(--text-muted)]">Enter a code and move straight into the matching server flow.</span>
            </article>
            <article className="rounded-[24px] border border-white/6 bg-white/4 p-5">
              <strong>Competition-friendly UX</strong>
              <span className="mt-2 block text-sm leading-7 text-[var(--text-muted)]">Clear inputs, fast CTA, and strong visual hierarchy for demo day.</span>
            </article>
          </div>
        </div>

        <form className="rounded-[30px] border border-white/8 bg-white/4 p-5">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold text-[var(--text-secondary)]">Email</span>
            <input className="rounded-2xl border border-white/8 bg-white/5 px-4 py-4 text-[var(--text-primary)] placeholder:text-[var(--text-muted)]" placeholder="you@example.com" type="email" />
          </label>

          <label className="mt-4 flex flex-col gap-2">
            <span className="text-sm font-semibold text-[var(--text-secondary)]">Password</span>
            <input className="rounded-2xl border border-white/8 bg-white/5 px-4 py-4 text-[var(--text-primary)] placeholder:text-[var(--text-muted)]" placeholder="Enter your password" type="password" />
          </label>

          <label className="mt-4 flex flex-col gap-2">
            <span className="text-sm font-semibold text-[var(--text-secondary)]">Invite Code</span>
            <input className="rounded-2xl border border-white/8 bg-white/5 px-4 py-4 text-[var(--text-primary)] placeholder:text-[var(--text-muted)]" placeholder="PULSE-FINAL-2026" type="text" />
          </label>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--text-muted)]">
            <span>Sample invite: `FINAL-2026`</span>
            <span>Backend auth can plug in later</span>
          </div>

          <Link className="mt-5 block" to="/app">
            <Button fullWidth type="button">
              Continue to Dashboard
            </Button>
          </Link>
        </form>
      </section>
    </div>
  );
}
