'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Mail, Linkedin, Building2, Clock, MapPin } from 'lucide-react';

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#fcf9f8] text-[#1c1b1b]">
      {/* Header */}
      <header className="fixed top-0 w-full bg-[#fcf9f8] z-40 border-b border-[#e5e2e1]">
        <div className="flex items-center justify-between px-4 sm:px-6 h-16 w-full max-w-screen-xl mx-auto">
          <Link href="/" className="flex items-center gap-2 text-[#747686] hover:text-[#1c1b1b] transition-colors">
            <ArrowLeft size={20} />
            <span className="font-medium">Back to App</span>
          </Link>
          <h1 className="font-bold text-lg">Contact Us</h1>
          <div className="w-24" /> {/* Spacer */}
        </div>
      </header>

      <main className="pt-24 pb-16 px-4 sm:px-6 max-w-4xl mx-auto">
        {/* Hero Section */}
        <section className="text-center mb-12">
          <Image
            src="/logo.png"
            alt="Interpreter Logo"
            width={80}
            height={80}
            className="mx-auto mb-4"
          />
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-[#003499]">
            Get in Touch
          </h2>
          <p className="text-lg text-[#747686] max-w-2xl mx-auto">
            We'd love to hear from you. Whether you have questions, feedback, or partnership inquiries, our team is here to help.
          </p>
        </section>

        {/* Company Info Card */}
        <section className="mb-8 bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-[#e5e2e1]">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-[#003499] rounded-xl flex items-center justify-center">
              <Building2 className="text-white" size={32} />
            </div>
            <div>
              <h3 className="text-2xl font-bold">NDN Analytics Inc.</h3>
              <p className="text-[#747686]">Innovating for Accessibility</p>
            </div>
          </div>

          <p className="text-[#434654] mb-6">
            NDN Analytics Inc. is a technology company focused on developing AI-powered solutions that improve accessibility and communication for underserved communities. Our mission is to leverage cutting-edge artificial intelligence to create tools that bridge communication gaps and empower individuals.
          </p>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-4 bg-[#f8f6f5] rounded-xl">
              <MapPin className="text-[#003499] flex-shrink-0" size={20} />
              <div>
                <p className="font-medium">Location</p>
                <p className="text-sm text-[#747686]">United States</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-[#f8f6f5] rounded-xl">
              <Clock className="text-[#003499] flex-shrink-0" size={20} />
              <div>
                <p className="font-medium">Business Hours</p>
                <p className="text-sm text-[#747686]">Mon - Fri: 9AM - 5PM EST</p>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Methods */}
        <section className="grid sm:grid-cols-2 gap-6 mb-8">
          {/* Email Card */}
          <a
            href="mailto:nkefua@ndnanlytics.com"
            className="block bg-white rounded-2xl p-6 shadow-sm border border-[#e5e2e1] hover:shadow-md hover:border-[#003499]/30 transition-all group"
          >
            <div className="w-14 h-14 bg-[#003499]/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-[#003499]/20 transition-colors">
              <Mail className="text-[#003499]" size={28} />
            </div>
            <h3 className="text-xl font-bold mb-2">Email Us</h3>
            <p className="text-[#747686] mb-3">
              For general inquiries, support, or feedback, send us an email.
            </p>
            <span className="text-[#003499] font-semibold text-lg">
              nkefua@ndnanlytics.com
            </span>
          </a>

          {/* LinkedIn Card */}
          <a
            href="https://www.linkedin.com/company/ndn-analytics-inc/"
            target="_blank"
            rel="noopener noreferrer"
            className="block bg-white rounded-2xl p-6 shadow-sm border border-[#e5e2e1] hover:shadow-md hover:border-[#003499]/30 transition-all group"
          >
            <div className="w-14 h-14 bg-[#0077b5]/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-[#0077b5]/20 transition-colors">
              <Linkedin className="text-[#0077b5]" size={28} />
            </div>
            <h3 className="text-xl font-bold mb-2">Connect on LinkedIn</h3>
            <p className="text-[#747686] mb-3">
              Follow us for company updates, industry insights, and career opportunities.
            </p>
            <span className="text-[#0077b5] font-semibold">
              linkedin.com/company/ndn-analytics-inc/
            </span>
          </a>
        </section>

        {/* Contact Form Preview */}
        <section className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-[#e5e2e1] mb-8">
          <h3 className="text-xl font-bold mb-6">Quick Contact</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Email Address</label>
              <a
                href="mailto:nkefua@ndnanlytics.com"
                className="flex items-center gap-3 p-4 bg-[#f8f6f5] rounded-xl hover:bg-[#e5e2e1] transition-colors"
              >
                <Mail size={20} className="text-[#003499]" />
                <span className="font-medium">nkefua@ndnanlytics.com</span>
              </a>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Social Media</label>
              <a
                href="https://www.linkedin.com/company/ndn-analytics-inc/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 bg-[#f8f6f5] rounded-xl hover:bg-[#e5e2e1] transition-colors"
              >
                <Linkedin size={20} className="text-[#0077b5]" />
                <div className="flex-1">
                  <p className="font-medium">NDN Analytics Inc.</p>
                  <p className="text-sm text-[#747686]">LinkedIn Company Page</p>
                </div>
                <ArrowLeft size={16} className="text-[#747686] rotate-180" />
              </a>
            </div>
          </div>

          <div className="mt-6 p-4 bg-[#003499]/5 rounded-lg border border-[#003499]/20">
            <h4 className="font-semibold mb-2">What to Include in Your Message</h4>
            <ul className="text-sm text-[#434654] space-y-1">
              <li>• Your name and contact information</li>
              <li>• Subject of your inquiry (support, partnership, feedback)</li>
              <li>• Detailed description of your question or concern</li>
              <li>• Any relevant screenshots or documentation</li>
            </ul>
          </div>
        </section>

        {/* Back Link */}
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-[#003499] text-white rounded-full font-semibold hover:bg-[#002477] transition-colors">
            <ArrowLeft size={18} />
            Return to App
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#e5e2e1] py-8 px-4">
        <div className="max-w-screen-xl mx-auto text-center">
          <p className="text-sm text-[#747686]">
            © {new Date().getFullYear()} NDN Analytics Inc. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}