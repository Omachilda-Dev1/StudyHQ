import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { PageIntro, LegalBody } from '@/components/site/PageIntro'

export const metadata: Metadata = {
  title: 'About',
  description: 'Why we built StudyHQ, and how it helps Nigerian students prepare for JAMB, WAEC and NECO.',
}

export default function AboutPage() {
  return (
    <>
      <PageIntro eyebrow="About StudyHQ" title="Good exam prep shouldn’t depend on where you live">
        StudyHQ gives every student the kind of practice and feedback that used to need a private lesson teacher.
      </PageIntro>
      <LegalBody>
        <h2>Why we built it</h2>
        <p>
          Most students prepare for JAMB, WAEC and NECO with photocopied past questions and answer keys that say
          <em> what</em> the answer is but never <em>why</em>. When you get a question wrong, you’re left guessing.
        </p>
        <p>
          StudyHQ fixes that loop. You practise questions written to each board’s syllabus, see an explanation straight
          away, and get a clear picture of which topics still need work.
        </p>
        <h2>What we care about</h2>
        <ul>
          <li>
            <strong>Understanding over memorising.</strong> Every question comes with an explanation that teaches the
            idea behind it.
          </li>
          <li>
            <strong>Built for real conditions.</strong> Light pages that work on mobile data and modest phones.
          </li>
          <li>
            <strong>Honest progress.</strong> Scores are graded on our servers, so the numbers you and your parents see
            are real.
          </li>
          <li>
            <strong>Privacy.</strong> We only collect what we need to run the service. See our{' '}
            <Link href="/privacy">privacy policy</Link>.
          </li>
        </ul>
        <h2>A note on AI</h2>
        <p>
          Our questions and explanations are produced with AI and checked automatically for structure. AI can still make
          mistakes, so use StudyHQ alongside your textbooks and teachers, and <Link href="/contact">tell us</Link> when
          something looks wrong.
        </p>
      </LegalBody>
      <div className="container-page max-w-3xl pb-20">
        <Button asChild size="lg">
          <Link href="/auth/signup">Start practising</Link>
        </Button>
      </div>
    </>
  )
}
