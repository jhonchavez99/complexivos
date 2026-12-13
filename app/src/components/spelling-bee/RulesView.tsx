import { Award, Clock, LifeBuoy, Mic, Scale, Type, Volume2 } from 'lucide-react';

export function RulesView() {
  return (
    <div className="space-y-6 fade-in">
      {/* Practice Highlights Banner */}
      <section className="saas-card p-6 sm:p-8 border-light-primary space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-light-primary">
              7th Grade · Maslow
            </span>
            <h2 className="font-display text-3xl font-bold text-light-on-surface">
              Spelling Bee Contest — Rules
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-primary-container text-light-on-primary-container text-xs font-bold">
              <Clock className="w-3.5 h-3.5" />
              15 seconds / word
            </span>
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-xs font-bold">
              <Type className="w-3.5 h-3.5" />
              No capital letter penalty
            </span>
          </div>
        </div>
      </section>

      {/* Rules Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        {/* 1. Format & Timing */}
        <article className="saas-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
              <Mic className="w-5 h-5" />
            </div>
            <h3 className="font-headline text-lg font-bold text-light-on-surface">
              Format &amp; Timing
            </h3>
          </div>
          <ul className="space-y-2.5 text-sm text-light-on-surface-variant">
            <li>
              <strong className="text-light-on-surface">1.</strong> Each word gives{' '}
              <strong className="text-light-primary">15 seconds</strong> to solve right after the
              UK audio finishes.
            </li>
            <li>
              <strong className="text-light-on-surface">2.</strong> A practice round helps students
              get comfortable with zero eliminations.
            </li>
            <li>
              <strong className="text-light-on-surface">3.</strong> On stage, stand clearly facing
              the judges and spell continuously (pauses over 5 seconds end the turn).
            </li>
            <li>
              <strong className="text-light-on-surface">4.</strong> In online practice, reaching 5
              mistakes finishes the session and generates your report.
            </li>
          </ul>
        </article>

        {/* 2. Procedure & Lifelines */}
        <article className="saas-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <LifeBuoy className="w-5 h-5" />
            </div>
            <h3 className="font-headline text-lg font-bold text-light-on-surface">
              Spelling Procedure &amp; Lifelines
            </h3>
          </div>
          <div className="p-3.5 rounded-md bg-light-background border border-light-outline-variant text-sm font-bold text-light-on-surface">
            Open word / spell word / close word
            <div className="text-xs text-light-primary mt-1">
              Example: dragon / d-r-a-g-o-n / dragon
            </div>
          </div>
          <ul className="space-y-2 text-sm text-light-on-surface-variant">
            <li>
              <strong className="text-light-on-surface">A.</strong> Repeat the word.
            </li>
            <li>
              <strong className="text-light-on-surface">B.</strong> Hear the definition.
            </li>
            <li>
              <strong className="text-light-on-surface">C.</strong> See/hear an example sentence.
            </li>
          </ul>
        </article>

        {/* 3. Double Letters & Special Characters */}
        <article className="saas-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
              <Type className="w-5 h-5" />
            </div>
            <h3 className="font-headline text-lg font-bold text-light-on-surface">
              Double Letters &amp; Special Characters
            </h3>
          </div>
          <ul className="space-y-2.5 text-sm text-light-on-surface-variant">
            <li>
              <strong className="text-light-on-surface">Case-insensitive practice:</strong> Typing
              uppercase or lowercase letters carries{' '}
              <strong className="text-light-secondary">no penalty</strong> in this trainer.
            </li>
            <li>
              <strong className="text-light-on-surface">Double letters:</strong> Say either the
              letter twice or <em>&ldquo;double [letter]&rdquo;</em> (e.g.,{' '}
              <em>g-r-i-double f-i-n</em>).
            </li>
            <li>
              <strong className="text-light-on-surface">Spaces &amp; hyphens:</strong> Mention{' '}
              <em>space</em> (<em>spinal cord</em>) and <em>dash / hyphen</em> (<em>board-game</em>
              ).
            </li>
          </ul>
        </article>

        {/* 4. Pronunciation & Letter Clarity */}
        <article className="saas-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <Volume2 className="w-5 h-5" />
            </div>
            <h3 className="font-headline text-lg font-bold text-light-on-surface">
              Pronunciation &amp; Clarity
            </h3>
          </div>
          <ul className="space-y-2.5 text-sm text-light-on-surface-variant">
            <li>
              <strong className="text-light-on-surface">1.</strong> Pronounce every letter loudly
              and clearly using British alphabet pronunciation (remember <strong>Z = zed</strong>).
            </li>
            <li>
              <strong className="text-light-on-surface">2.</strong> Pay extra attention to{' '}
              <strong>v / b</strong>, <strong>c / z</strong>, <strong>m / n</strong>, and{' '}
              <strong>t / d</strong>.
            </li>
            <li>
              <strong className="text-light-on-surface">3.</strong> If allowed to restart before a
              mistake, repeat the full sequence: open, spell, and close.
            </li>
          </ul>
        </article>

        {/* 5. Elimination & Winners */}
        <article className="saas-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="font-headline text-lg font-bold text-light-on-surface">
              Elimination &amp; Winners
            </h3>
          </div>
          <ul className="space-y-2.5 text-sm text-light-on-surface-variant">
            <li>
              <strong className="text-light-on-surface">1.</strong> Contestants spell words from the
              official 7th Grade list across 4 rounds or until 5 or fewer remain.
            </li>
            <li>
              <strong className="text-light-on-surface">2.</strong> Final rounds use challenging
              words selected by the judges to decide 1st, 2nd, and 3rd place.
            </li>
          </ul>
        </article>

        {/* 6. Judges & Conduct */}
        <article className="saas-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <h3 className="font-headline text-lg font-bold text-light-on-surface">
              Judges &amp; Conduct
            </h3>
          </div>
          <ul className="space-y-2.5 text-sm text-light-on-surface-variant">
            <li>
              <strong className="text-light-on-surface">1.</strong> Judges’ decisions are final and
              all room communication is in English.
            </li>
            <li>
              <strong className="text-light-on-surface">2.</strong> Keep complete silence and avoid
              hints or word lists inside the competition room.
            </li>
          </ul>
        </article>
      </section>
    </div>
  );
}
