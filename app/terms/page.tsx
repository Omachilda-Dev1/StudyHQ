'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { ArrowLeft } from 'lucide-react'

export default function TermsPage() {
  const router = useRouter()

  return (
    <main className="min-h-screen flex flex-col bg-muted/20">
      <Header />

      <div className="flex-1 px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Back Button */}
          <Button
            variant="outline"
            onClick={() => router.back()}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </Button>

          {/* Header */}
          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl font-bold">Terms of Service</h1>
            <p className="text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
          </div>

          {/* Content */}
          <Card className="p-8 space-y-6">
            <section>
              <h2 className="text-2xl font-bold mb-3">1. Acceptance of Terms</h2>
              <p className="text-muted-foreground leading-relaxed">
                By accessing and using StudyHQ, you accept and agree to be bound by these Terms of Service. 
                If you do not agree to these terms, please do not use our service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">2. Description of Service</h2>
              <p className="text-muted-foreground leading-relaxed">
                StudyHQ provides an AI-powered exam preparation platform that includes practice tests, study materials, 
                performance analytics, and educational tools. We reserve the right to modify, suspend, or discontinue 
                any part of our service at any time.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">3. User Accounts</h2>
              <p className="text-muted-foreground leading-relaxed mb-3">
                To use certain features of StudyHQ, you must create an account. You agree to:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li>Provide accurate and complete information</li>
                <li>Maintain the security of your account credentials</li>
                <li>Notify us immediately of any unauthorized access</li>
                <li>Be responsible for all activities under your account</li>
                <li>Not share your account with others</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">4. Acceptable Use</h2>
              <p className="text-muted-foreground leading-relaxed mb-3">
                You agree not to:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-2 ml-4">
                <li>Use the service for any illegal or unauthorized purpose</li>
                <li>Attempt to gain unauthorized access to our systems</li>
                <li>Interfere with or disrupt the service</li>
                <li>Copy, modify, or distribute our content without permission</li>
                <li>Use automated systems to access the service</li>
                <li>Harass, abuse, or harm other users</li>
                <li>Share or sell test questions or answers</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">5. Intellectual Property</h2>
              <p className="text-muted-foreground leading-relaxed">
                All content on StudyHQ, including text, graphics, logos, and software, is the property of StudyHQ 
                or its licensors and is protected by copyright and other intellectual property laws. You may not 
                use our content without explicit permission.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">6. User Content</h2>
              <p className="text-muted-foreground leading-relaxed">
                You retain ownership of any content you submit to StudyHQ. By submitting content, you grant us a 
                worldwide, non-exclusive license to use, reproduce, and display your content in connection with 
                operating and improving our service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">7. Pricing and Payment</h2>
              <p className="text-muted-foreground leading-relaxed">
                StudyHQ is currently free to use. We reserve the right to introduce paid features in the future. 
                If we do, we will provide advance notice and clear pricing information.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">8. Disclaimers</h2>
              <p className="text-muted-foreground leading-relaxed">
                StudyHQ is provided "as is" without warranties of any kind. We do not guarantee that our service 
                will be uninterrupted, secure, or error-free. We are not responsible for the accuracy of AI-generated 
                content and recommend verifying information with official sources.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">9. Limitation of Liability</h2>
              <p className="text-muted-foreground leading-relaxed">
                To the maximum extent permitted by law, StudyHQ shall not be liable for any indirect, incidental, 
                special, or consequential damages arising from your use of our service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">10. Termination</h2>
              <p className="text-muted-foreground leading-relaxed">
                We reserve the right to suspend or terminate your account at any time for violation of these terms 
                or for any other reason. You may also terminate your account at any time by contacting us.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">11. Changes to Terms</h2>
              <p className="text-muted-foreground leading-relaxed">
                We may update these Terms of Service from time to time. Continued use of StudyHQ after changes 
                constitutes acceptance of the new terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">12. Governing Law</h2>
              <p className="text-muted-foreground leading-relaxed">
                These terms shall be governed by and construed in accordance with the laws of Nigeria.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold mb-3">13. Contact Information</h2>
              <p className="text-muted-foreground leading-relaxed">
                If you have any questions about these Terms of Service, please contact us at:
              </p>
              <p className="text-muted-foreground mt-2">
                Email: legal@studyhq.com<br />
                Address: Lagos, Nigeria
              </p>
            </section>
          </Card>
        </div>
      </div>

      <Footer />
    </main>
  )
}
