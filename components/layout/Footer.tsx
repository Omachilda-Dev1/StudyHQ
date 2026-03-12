'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { BookOpen, Mail, Linkedin, Twitter } from 'lucide-react'

export function Footer() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.1 },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  }

  const footerLinks = [
    {
      category: 'Product',
      links: [
        { name: 'Features', href: '/#features' },
        { name: 'Pricing', href: '/#pricing' },
        { name: 'Practice', href: '/practice/setup' },
      ],
    },
    {
      category: 'Learn',
      links: [
        { name: 'AI Tutor', href: '/tutor' },
        { name: 'Study Arena', href: '/arena' },
        { name: 'Dashboard', href: '/dashboard' },
      ],
    },
    {
      category: 'Company',
      links: [
        { name: 'About', href: '/about' },
        { name: 'Contact', href: '/contact' },
        { name: 'Careers', href: '/contact' },
      ],
    },
    {
      category: 'Legal',
      links: [
        { name: 'Privacy', href: '/privacy' },
        { name: 'Terms', href: '/terms' },
        { name: 'Contact', href: '/contact' },
      ],
    },
  ]

  return (
    <footer className="border-t border-border/40 bg-background/50 backdrop-blur-sm mt-20 sm:mt-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-4 gap-8 sm:gap-12 mb-12"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {footerLinks.map((section) => (
            <motion.div key={section.category} variants={itemVariants}>
              <h3 className="font-semibold text-foreground mb-4 text-sm uppercase tracking-wider">{section.category}</h3>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </motion.div>

        {/* Divider */}
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="h-px bg-gradient-to-r from-transparent via-border to-transparent mb-8"
        />

        {/* Bottom Section */}
        <motion.div
          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <motion.div variants={itemVariants} className="flex items-center gap-3">
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center flex-shrink-0"
            >
              <BookOpen className="w-4 h-4 text-accent-foreground" />
            </motion.div>
            <div>
              <p className="font-bold text-foreground">StudyHQ</p>
              <p className="text-xs text-muted-foreground">Exam Preparation Platform</p>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="text-sm text-muted-foreground">
            © 2026 StudyHQ. All rights reserved.
          </motion.div>

          <motion.div variants={itemVariants} className="flex items-center gap-4">
            {[
              { icon: Mail, href: '/contact', label: 'Email' },
              { icon: Twitter, href: 'https://twitter.com/studyhq', label: 'Twitter' },
              { icon: Linkedin, href: 'https://linkedin.com/company/studyhq', label: 'LinkedIn' },
            ].map((social) => {
              const Icon = social.icon
              return (
                <motion.a
                  key={social.label}
                  href={social.href}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-2 rounded-lg bg-muted hover:bg-accent/20 text-muted-foreground hover:text-accent transition-colors duration-200"
                  aria-label={social.label}
                >
                  <Icon className="w-4 h-4" />
                </motion.a>
              )
            })}
          </motion.div>
        </motion.div>
      </div>
    </footer>
  )
}
