import type { Metadata } from 'next'
import Link from 'next/link'
import { PageIntro, LegalBody } from '@/components/site/PageIntro'

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'What StudyHQ collects, why, and the choices you have.',
}

export default function PrivacyPage() {
  return (
    <>
      <PageIntro eyebrow="Legal" title="Privacy policy">
        Last updated 2 December 2026.
      </PageIntro>
      <LegalBody>
        <p>
          This policy explains what StudyHQ collects when you use the service, how we use it, and your rights under the
          Nigeria Data Protection Act 2023.
        </p>

        <h2>What we collect</h2>
        <ul>
          <li>
            <strong>Account details:</strong> your name, email address and password (stored only as a secure hash by our
            authentication provider).
          </li>
          <li>
            <strong>Study profile:</strong> your class level, target exam and subjects, if you choose to add them.
          </li>
          <li>
            <strong>Learning activity:</strong> the tests you take, your answers, scores, time taken, XP and streaks.
          </li>
          <li>
            <strong>Tutor conversations:</strong> messages you send to the AI tutor are processed to generate a reply.
            We do not store tutor chat history on our servers.
          </li>
          <li>
            <strong>Contact messages:</strong> anything you send through our contact form.
          </li>
          <li>
            <strong>Usage analytics:</strong> anonymous, aggregated page-view statistics (no advertising trackers).
          </li>
        </ul>

        <h2>How we use it</h2>
        <ul>
          <li>To run your account, grade your tests and show your progress.</li>
          <li>To generate questions and explanations with our AI providers.</li>
          <li>To show a shortened version of your name (for example “Chioma O.”) on leaderboards and in quiz rooms.</li>
          <li>To share your progress with a parent or teacher, only if you give them your parent code.</li>
          <li>To keep the service secure and prevent abuse, such as enforcing daily usage limits.</li>
        </ul>
        <p>We do not sell your personal data or use it for advertising.</p>

        <h2>Who we share it with</h2>
        <p>We use carefully chosen service providers to operate StudyHQ:</p>
        <ul>
          <li>Supabase, for our database and sign-in.</li>
          <li>Vercel, for hosting and anonymous analytics.</li>
          <li>
            Groq and Google (Gemini), to generate questions and tutor replies. We send the text of your question or
            message, not your name or email.
          </li>
        </ul>

        <h2>Children</h2>
        <p>
          Many of our users are secondary-school students. If you are under 18, please use StudyHQ with the knowledge of
          a parent or guardian. Parents can follow a student’s progress using the student’s parent code.
        </p>

        <h2>Your rights</h2>
        <p>
          You can view and edit your profile in Settings, revoke a parent’s access at any time, and ask us to export or
          delete your data by <Link href="/contact">contacting us</Link>. Deleting your account removes your profile and
          test history.
        </p>

        <h2>Security</h2>
        <p>
          Data is encrypted in transit. Access to your records is restricted at the database level so that other users
          cannot read them.
        </p>

        <h2>Changes</h2>
        <p>If we make significant changes to this policy, we will tell you in the app before they take effect.</p>
      </LegalBody>
    </>
  )
}
