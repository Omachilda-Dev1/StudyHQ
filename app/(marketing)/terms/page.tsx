import type { Metadata } from 'next'
import Link from 'next/link'
import { PageIntro, LegalBody } from '@/components/site/PageIntro'

export const metadata: Metadata = {
  title: 'Terms of service',
  description: 'The rules for using StudyHQ.',
}

export default function TermsPage() {
  return (
    <>
      <PageIntro eyebrow="Legal" title="Terms of service">
        Last updated 2 December 2026.
      </PageIntro>
      <LegalBody>
        <p>By creating an account or using StudyHQ, you agree to these terms.</p>

        <h2>The service</h2>
        <p>
          StudyHQ provides practice questions, explanations, an AI tutor and quiz rooms to help you prepare for
          examinations. StudyHQ is an independent study tool and is not affiliated with, endorsed by, or a source of
          official material from JAMB, WAEC, NECO or any other examination body.
        </p>

        <h2>AI-generated content</h2>
        <p>
          Questions, answers and explanations are generated with artificial intelligence. We work to keep them accurate,
          but they may sometimes contain errors. Use StudyHQ alongside your textbooks and teachers. We do not guarantee
          any examination result.
        </p>

        <h2>Your account</h2>
        <ul>
          <li>Keep your password private. You are responsible for activity on your account.</li>
          <li>Give accurate information when you sign up.</li>
          <li>If you are under 18, use StudyHQ with a parent or guardian’s permission.</li>
        </ul>

        <h2>Acceptable use</h2>
        <ul>
          <li>Do not use StudyHQ to cheat in a live examination or assessment.</li>
          <li>Do not harass other users or use offensive names in quiz rooms.</li>
          <li>
            Do not attempt to break, overload, scrape or reverse-engineer the service, or get around usage limits.
          </li>
        </ul>
        <p>We may suspend accounts that break these rules.</p>

        <h2>Fair use</h2>
        <p>
          StudyHQ is free while we grow. To keep it fast for everyone, there are daily limits on new tests and tutor
          messages. We may change these limits or introduce paid plans in future, with notice.
        </p>

        <h2>Liability</h2>
        <p>
          StudyHQ is provided “as is”. To the extent permitted by law, we are not liable for indirect losses arising
          from your use of the service.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about these terms? <Link href="/contact">Contact us</Link>.
        </p>
      </LegalBody>
    </>
  )
}
