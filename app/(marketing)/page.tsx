import Link from 'next/link'
import { ArrowRight, BookOpenCheck, Check, Clock, MessageSquareText, Swords, Users, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EXAM_BOARDS } from '@/lib/constants/exams'

const FEATURES = [
  {
    icon: Clock,
    title: 'CBT-style timed exams',
    body: 'One minute per question, a question palette, and auto-submit when time runs out, just like the real JAMB CBT.',
  },
  {
    icon: BookOpenCheck,
    title: 'Every answer explained',
    body: 'Practice mode shows the right answer and why straight after you pick. Ask for a deeper explanation any time.',
  },
  {
    icon: MessageSquareText,
    title: 'A tutor that shows its working',
    body: 'Stuck on moles or quadratic equations? Ask the AI tutor and get step-by-step help in plain English.',
  },
  {
    icon: Swords,
    title: 'Live quiz rooms',
    body: 'Create a room, share the 6-letter code on WhatsApp, and race your friends on the same questions.',
  },
  {
    icon: Users,
    title: 'Progress parents can see',
    body: 'Students share a private code so a parent or teacher can follow scores, streaks and weak topics.',
  },
]

const STEPS = [
  {
    title: 'Pick your exam',
    body: 'Choose JAMB, WAEC, NECO and more, then a subject and, if you like, a specific topic.',
  },
  {
    title: 'Practise or sit a mock',
    body: 'Learn as you go in practice mode, or test yourself under real exam timing.',
  },
  {
    title: 'Fix your weak spots',
    body: 'Your results break down every topic, so you know exactly what to revise next.',
  },
]

const FAQ = [
  {
    q: 'Are these real past questions?',
    a: 'Both. You can practise real past questions from JAMB, WAEC, NECO and Post-UTME papers, each labelled with its exam and year, or fresh AI-written questions on any syllabus topic. Mix them if you like. Every answer can be explained step by step by the AI tutor.',
  },
  {
    q: 'How much does StudyHQ cost?',
    a: 'StudyHQ is free while we grow. There is a fair-use daily limit on new tests and tutor messages to keep the service fast for everyone.',
  },
  {
    q: 'Does it work on my phone?',
    a: 'Yes. StudyHQ is built mobile-first and works in any modern browser, including on low-end Android phones.',
  },
  {
    q: 'Can the AI make mistakes?',
    a: 'Occasionally, yes. If an explanation looks wrong, check your textbook or ask the tutor to show its working. You can report problems through the contact page.',
  },
]

function ProductPreview() {
  const options = [
    { letter: 'A', text: 'Ribosome', state: 'idle' },
    { letter: 'B', text: 'Mitochondrion', state: 'correct' },
    { letter: 'C', text: 'Golgi apparatus', state: 'idle' },
    { letter: 'D', text: 'Nucleus', state: 'wrong' },
  ] as const
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div
        aria-hidden="true"
        className="from-highlight/20 via-primary/10 absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br to-transparent blur-2xl"
      />
      <div
        className="bg-card shadow-primary/5 rounded-2xl border p-5 shadow-xl sm:p-6"
        role="img"
        aria-label="Example practice question with feedback"
      >
        <div className="text-muted-foreground flex items-center justify-between text-xs">
          <span className="font-medium">WAEC Biology · Question 7 of 20</span>
          <span className="bg-muted inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono tabular-nums">
            <Clock className="size-3" /> 12:48
          </span>
        </div>
        <div className="bg-muted mt-3 h-1.5 overflow-hidden rounded-full">
          <div className="bg-primary h-full w-[35%] rounded-full" />
        </div>
        <p className="mt-5 leading-snug font-medium">
          Which organelle releases energy from glucose during aerobic respiration?
        </p>
        <ul className="mt-4 space-y-2">
          {options.map((o) => (
            <li
              key={o.letter}
              className={
                'flex items-center gap-3 rounded-lg border px-3 py-2.5 text-sm ' +
                (o.state === 'correct'
                  ? 'border-success/50 bg-success-soft'
                  : o.state === 'wrong'
                    ? 'border-danger/40 bg-danger-soft'
                    : '')
              }
            >
              <span className="bg-background grid size-6 shrink-0 place-items-center rounded-md border text-xs font-semibold">
                {o.letter}
              </span>
              <span className="flex-1">{o.text}</span>
              {o.state === 'correct' && <Check className="text-success size-4" />}
              {o.state === 'wrong' && <X className="text-danger size-4" />}
            </li>
          ))}
        </ul>
        <p className="bg-muted text-muted-foreground mt-4 rounded-lg p-3 text-xs leading-relaxed">
          <span className="text-foreground font-semibold">Why: </span>
          The mitochondrion is the site of the Krebs cycle and oxidative phosphorylation, where most ATP is made.
        </p>
      </div>
    </div>
  )
}

export default function HomePage() {
  return (
    <>
      <section className="container-page grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-7">
          <p className="bg-card text-muted-foreground inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium">
            <span className="bg-highlight size-1.5 rounded-full" />
            Free for JAMB, WAEC &amp; NECO candidates
          </p>
          <h1 className="text-4xl leading-[1.05] font-semibold sm:text-5xl lg:text-6xl">
            Practise smarter.
            <br />
            <span className="text-primary">Walk into your exam ready.</span>
          </h1>
          <p className="text-muted-foreground max-w-xl text-lg">
            Unlimited syllabus-based questions, real exam timing, and an AI tutor that explains every answer, so each
            mistake turns into a mark you won’t lose again.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="h-12 px-6 text-base">
              <Link href="/auth/signup">
                Start practising free <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 px-6 text-base">
              <Link href="#how-it-works">See how it works</Link>
            </Button>
          </div>
          <p className="text-muted-foreground text-sm">No card needed. Takes under a minute to sign up.</p>
        </div>
        <ProductPreview />
      </section>

      <section aria-label="Supported exams" className="bg-card/50 border-y">
        <div className="container-page flex flex-wrap items-center justify-center gap-x-8 gap-y-3 py-6">
          {EXAM_BOARDS.map((b) => (
            <span key={b.value} className="text-muted-foreground text-sm font-semibold tracking-wide">
              {b.label}
            </span>
          ))}
        </div>
      </section>

      <section id="features" className="container-page scroll-mt-20 py-20 sm:py-28">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold sm:text-4xl">Everything you need between now and exam day</h2>
          <p className="text-muted-foreground mt-4 text-lg">
            Built around how Nigerian students actually prepare: short sessions on a phone, lots of questions, and clear
            explanations.
          </p>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <article
              key={f.title}
              className={
                'bg-card rounded-xl border p-6 ' + (i === 0 ? 'sm:col-span-2' : '')
              }
            >
              <div className="bg-primary/10 text-primary grid size-10 place-items-center rounded-lg">
                <f.icon className="size-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{f.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="bg-card/50 scroll-mt-20 border-y py-20 sm:py-28">
        <div className="container-page">
          <h2 className="text-3xl font-semibold sm:text-4xl">Three steps to your first score</h2>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative">
                <span className="text-highlight font-mono text-sm font-semibold">0{i + 1}</span>
                <h3 className="mt-2 text-xl font-semibold">{s.title}</h3>
                <p className="text-muted-foreground mt-2">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="faq" className="container-page scroll-mt-20 py-20 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="text-3xl font-semibold sm:text-4xl">Questions students ask</h2>
            <p className="text-muted-foreground mt-4">
              Something else on your mind?{' '}
              <Link href="/contact" className="text-primary font-medium underline-offset-4 hover:underline">
                Get in touch
              </Link>
              .
            </p>
          </div>
          <div className="bg-card divide-y rounded-xl border">
            {FAQ.map((f) => (
              <details key={f.q} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {f.q}
                  <span className="text-muted-foreground transition-transform group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="text-muted-foreground mt-3 text-sm leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page pb-24">
        <div className="bg-primary text-primary-foreground rounded-2xl px-6 py-14 text-center sm:px-12">
          <h2 className="text-3xl font-semibold sm:text-4xl">Your next 20 questions are waiting</h2>
          <p className="mx-auto mt-3 max-w-lg opacity-85">
            Sign up, pick a subject, and see where you stand in about ten minutes.
          </p>
          <Button asChild size="lg" variant="secondary" className="mt-8 h-12 px-6 text-base">
            <Link href="/auth/signup">
              Create my free account <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
    </>
  )
}
