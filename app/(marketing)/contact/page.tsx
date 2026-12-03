import type { Metadata } from 'next'
import { PageIntro } from '@/components/site/PageIntro'
import { ContactForm } from './ContactForm'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Questions, feedback or a question that looks wrong? Tell the StudyHQ team.',
}

export default function ContactPage() {
  return (
    <>
      <PageIntro eyebrow="Contact" title="Talk to us">
        Found a question that looks wrong, need help with your account, or have an idea? We read every message.
      </PageIntro>
      <div className="container-page max-w-3xl py-12">
        <ContactForm />
      </div>
    </>
  )
}
