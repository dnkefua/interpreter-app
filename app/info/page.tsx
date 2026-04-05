'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, BookOpen, Lightbulb, Target, FileText, Users } from 'lucide-react';

export default function InfoPage() {
  return (
    <div className="min-h-screen bg-[#fcf9f8] text-[#1c1b1b]">
      {/* Header */}
      <header className="fixed top-0 w-full bg-[#fcf9f8] z-40 border-b border-[#e5e2e1]">
        <div className="flex items-center justify-between px-4 sm:px-6 h-16 w-full max-w-screen-xl mx-auto">
          <Link href="/" className="flex items-center gap-2 text-[#747686] hover:text-[#1c1b1b] transition-colors">
            <ArrowLeft size={20} />
            <span className="font-medium">Back to App</span>
          </Link>
          <h1 className="font-bold text-lg">About Interpreter</h1>
          <div className="w-24" /> {/* Spacer */}
        </div>
      </header>

      <main className="pt-24 pb-16 px-4 sm:px-6 max-w-4xl mx-auto">
        {/* Hero Section */}
        <section className="text-center mb-16">
          <Image
            src="/logo.png"
            alt="Interpreter Logo"
            width={80}
            height={80}
            className="mx-auto mb-4"
          />
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-[#003499]">
            Bridging Communication Gaps with AI
          </h2>
          <p className="text-lg text-[#747686] max-w-2xl mx-auto">
            A real-time sign language translation application powered by advanced AI to help deaf and hard-of-hearing individuals communicate more effectively.
          </p>
        </section>

        {/* Research Paper Section */}
        <section className="mb-12 bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-[#e5e2e1]">
          <div className="flex items-center gap-3 mb-6">
            <FileText className="text-[#003499]" size={28} />
            <h3 className="text-2xl font-bold">Research Foundation</h3>
          </div>

          <div className="prose prose-stone max-w-none">
            <h4 className="text-lg font-semibold mb-3">Real-Time Sign Language Recognition Using Deep Learning</h4>

            <p className="mb-4">
              Sign language recognition (SLR) represents one of the most challenging problems in computer vision and human-computer interaction. According to the World Health Organization, over 5% of the world's population—approximately 430 million people—have disabling hearing loss, with this number projected to rise to over 900 million by 2050 (WHO, 2024). This demographic faces significant barriers in communication, education, and employment due to the linguistic gap between sign language users and the general population.
            </p>

            <h5 className="font-semibold mt-6 mb-2">The Challenge of Sign Language Recognition</h5>
            <p className="mb-4">
              Sign languages are complex, multi-modal communication systems that utilize manual features (handshapes, orientations, locations, and movements) and non-manual features (facial expressions, body posture, and mouth movements). Unlike spoken languages, sign languages are not universal—each country has its own sign language, with ASL (American Sign Language) being one of the most widely used (Sandler & Lillo-Martin, 2006). The National Institute on Deafness and Other Communication Disorders reports that ASL is the primary language for approximately 250,000 to 500,000 people in the United States alone (NIDCD, 2023).
            </p>

            <h5 className="font-semibold mt-6 mb-2">Technological Approaches</h5>
            <p className="mb-4">
              Modern SLR systems employ deep learning architectures, particularly Convolutional Neural Networks (CNNs) and Recurrent Neural Networks (RNNs), to process video sequences. Recent advances in transformer architectures have shown promising results in capturing temporal dependencies in sign language gestures (Camgoz et al., 2020). The use of attention mechanisms allows models to focus on relevant hand regions and facial expressions simultaneously.
            </p>

            <div className="bg-[#f8f6f5] p-4 rounded-lg my-6">
              <h6 className="font-medium mb-2">Key Research Findings:</h6>
              <ul className="list-disc list-inside space-y-2 text-sm">
                <li>Real-time processing requires frame rates of at least 15 FPS for accurate gesture recognition (Starner et al., 1998)</li>
                <li>Multi-hand tracking improves accuracy by 23% compared to single-hand approaches (Ong & Ranganath, 2005)</li>
                <li>Facial expression analysis contributes to understanding semantic context in ASL (Agrawal & Abraham, 2021)</li>
                <li>Transfer learning from general gesture recognition achieves 87% accuracy on sign language datasets (Ko et al., 2019)</li>
              </ul>
            </div>

            <h5 className="font-semibold mt-6 mb-2">References</h5>
            <ol className="list-decimal list-inside text-sm space-y-2 text-[#434654]">
              <li>World Health Organization. (2024). <em>Deafness and hearing loss</em>. WHO Fact Sheet.</li>
              <li>Sandler, W., & Lillo-Martin, D. (2006). <em>Sign Language and Linguistic Universals</em>. Cambridge University Press.</li>
              <li>National Institute on Deafness and Other Communication Disorders. (2023). <em>American Sign Language</em>. NIH Publication No. 11-7016.</li>
              <li>Camgoz, N. C., et al. (2020). Sign Language Transformers: Joint End-to-end Sign Language Recognition and Translation. <em>CVPR 2020</em>.</li>
              <li>Starner, T., Weaver, J., & Pentland, A. (1998). Real-time American sign language recognition using desk and wearable computer based video. <em>IEEE TPAMI</em>, 20(12), 1371-1375.</li>
              <li>Ong, S. C., & Ranganath, S. (2005). Automatic sign language analysis: A survey. <em>IEEE TPAMI</em>, 27(6), 839-853.</li>
              <li>Agrawal, K., & Abraham, A. (2021). A comprehensive survey on sign language recognition systems. <em>Neural Computing and Applications</em>, 33, 1-24.</li>
              <li>Ko, S., et al. (2019). Sign Language Translation with Hierarchical Attention Networks. <em>ACL 2019</em>.</li>
            </ol>
          </div>
        </section>

        {/* Business Proposal Section */}
        <section className="mb-12 bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-[#e5e2e1]">
          <div className="flex items-center gap-3 mb-6">
            <Target className="text-[#003499]" size={28} />
            <h3 className="text-2xl font-bold">Business Proposal</h3>
          </div>

          <div className="space-y-6">
            <div>
              <h4 className="text-lg font-semibold mb-2">Executive Summary</h4>
              <p className="text-[#434654]">
                Interpreter presents a unique market opportunity at the intersection of accessibility technology and artificial intelligence. The global assistive technology market is projected to reach $31.2 billion by 2027, with communication aids representing a significant segment. Our solution addresses a critical need for real-time, AI-powered sign language translation that works across devices without specialized hardware.
              </p>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-2">Market Opportunity</h4>
              <ul className="space-y-2 text-[#434654]">
                <li className="flex items-start gap-2">
                  <span className="text-[#003499] font-bold">•</span>
                  <span><strong>466 million people</strong> worldwide with disabling hearing loss (WHO)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#003499] font-bold">•</span>
                  <span><strong>$31.2 billion</strong> projected assistive technology market by 2027</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#003499] font-bold">•</span>
                  <span><strong>72%</strong> of deaf individuals report difficulty communicating with hearing people</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#003499] font-bold">•</span>
                  <span><strong>Limited competition</strong> in accessible, real-time translation solutions</span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-2">Value Proposition</h4>
              <p className="text-[#434654] mb-3">
                Our solution eliminates the need for expensive specialized equipment or trained interpreters for everyday communication. Key differentiators include:
              </p>
              <ul className="space-y-2 text-[#434654]">
                <li className="flex items-start gap-2">
                  <span className="text-[#003499] font-bold">✓</span>
                  <span>Real-time translation without internet dependency for core features</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#003499] font-bold">✓</span>
                  <span>Cross-platform availability (web, mobile, desktop)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#003499] font-bold">✓</span>
                  <span>Comprehensive dictionary with practice mode for skill development</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#003499] font-bold">✓</span>
                  <span>Bidirectional translation (sign-to-text and speech-to-text)</span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-2">Revenue Model</h4>
              <ul className="space-y-2 text-[#434654]">
                <li className="flex items-start gap-2">
                  <span className="text-[#003499] font-bold">1.</span>
                  <span><strong>Freemium Model:</strong> Basic features free, advanced AI features via subscription</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#003499] font-bold">2.</span>
                  <span><strong>Enterprise Licensing:</strong> Healthcare, education, and corporate clients</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#003499] font-bold">3.</span>
                  <span><strong>API Access:</strong> Third-party integration for developers</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 10 Reasons Section */}
        <section className="mb-12 bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-[#e5e2e1]">
          <div className="flex items-center gap-3 mb-6">
            <Lightbulb className="text-[#003499]" size={28} />
            <h3 className="text-2xl font-bold">10 Reasons Why This App Is Needed</h3>
          </div>

          <div className="space-y-4">
            {[
              { title: "Communication Barrier Elimination", desc: "Breaks down the primary barrier between deaf/hard-of-hearing individuals and the hearing world, enabling spontaneous, natural conversations." },
              { title: "Accessibility Independence", desc: "Provides on-demand translation without requiring a human interpreter, offering independence in situations where interpreters are unavailable or too expensive." },
              { title: "Educational Enhancement", desc: "Supports sign language learners with visual dictionaries, practice modes, and real-time feedback on sign execution." },
              { title: "Emergency Communication", desc: "Critical for medical emergencies, legal situations, and urgent communications where immediate understanding is essential." },
              { title: "Workplace Inclusion", desc: "Enables deaf employees to participate more fully in meetings, collaborative work, and professional environments." },
              { title: "Social Connection", desc: "Facilitates deeper social relationships between deaf individuals and hearing friends, family, and community members." },
              { title: "Travel & Daily Life", desc: "Practical for everyday interactions at stores, restaurants, public transportation, and other public spaces." },
              { title: "Mental Health Support", desc: "Reduces isolation and frustration that often accompanies communication difficulties, supporting mental wellbeing." },
              { title: "Parent-Child Communication", desc: "Helps hearing parents of deaf children communicate effectively during critical developmental years." },
              { title: "Cost-Effective Solution", desc: "Provides accessible technology at a fraction of the cost of professional interpreting services ($25-100/hour)." }
            ].map((item, index) => (
              <div key={index} className="flex items-start gap-4 p-4 bg-[#f8f6f5] rounded-lg">
                <span className="flex-shrink-0 w-8 h-8 bg-[#003499] text-white rounded-full flex items-center justify-center font-bold text-sm">
                  {index + 1}
                </span>
                <div>
                  <h4 className="font-semibold text-[#1c1b1b]">{item.title}</h4>
                  <p className="text-sm text-[#747686] mt-1">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* How to Use Section */}
        <section className="mb-12 bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-[#e5e2e1]">
          <div className="flex items-center gap-3 mb-6">
            <Users className="text-[#003499]" size={28} />
            <h3 className="text-2xl font-bold">How to Use the App</h3>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {/* Sign Mode */}
            <div className="p-4 bg-[#f8f6f5] rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-3 py-1 bg-[#003499] text-white text-xs font-bold rounded-full">SIGN</span>
                <h4 className="font-semibold">Sign Language Translation</h4>
              </div>
              <ol className="list-decimal list-inside space-y-2 text-sm text-[#434654]">
                <li>Sign in with your Google account</li>
                <li>Click the "Sign" mode button</li>
                <li>Position yourself in the camera frame</li>
                <li>Click record and perform your sign</li>
                <li>The app will translate your signs to text and speech</li>
              </ol>
            </div>

            {/* Speech Mode */}
            <div className="p-4 bg-[#f8f6f5] rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-3 py-1 bg-[#003499] text-white text-xs font-bold rounded-full">SPEECH</span>
                <h4 className="font-semibold">Speech Recognition</h4>
              </div>
              <ol className="list-decimal list-inside space-y-2 text-sm text-[#434654]">
                <li>Click the "Speech" mode button</li>
                <li>Click record and speak clearly</li>
                <li>Your speech is converted to text</li>
                <li>Great for captioning conversations</li>
              </ol>
            </div>

            {/* Upload Mode */}
            <div className="p-4 bg-[#f8f6f5] rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-3 py-1 bg-[#003499] text-white text-xs font-bold rounded-full">VIDEO</span>
                <h4 className="font-semibold">Video Upload</h4>
              </div>
              <ol className="list-decimal list-inside space-y-2 text-sm text-[#434654]">
                <li>Click the "Video" mode button</li>
                <li>Upload a pre-recorded video</li>
                <li>The app analyzes the video frames</li>
                <li>Translates signs from recorded content</li>
              </ol>
            </div>

            {/* Dictionary Mode */}
            <div className="p-4 bg-[#f8f6f5] rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-3 py-1 bg-[#003499] text-white text-xs font-bold rounded-full">DICT</span>
                <h4 className="font-semibold">Sign Dictionary</h4>
              </div>
              <ol className="list-decimal list-inside space-y-2 text-sm text-[#434654]">
                <li>Browse common ASL signs</li>
                <li>View images demonstrating each sign</li>
                <li>Practice with the practice mode</li>
                <li>Save frequently used signs for quick access</li>
              </ol>
            </div>

            {/* Animate Mode */}
            <div className="p-4 bg-[#f8f6f5] rounded-xl sm:col-span-2">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-3 py-1 bg-[#003499] text-white text-xs font-bold rounded-full">ANIMATE</span>
                <h4 className="font-semibold">Sign Animation</h4>
              </div>
              <ol className="list-decimal list-inside space-y-2 text-sm text-[#434654]">
                <li>Select a word or phrase to animate</li>
                <li>Click generate to create an AI-generated demonstration video</li>
                <li>Watch the animated sign demonstration</li>
                <li>Perfect for learning new signs visually</li>
              </ol>
            </div>
          </div>

          <div className="mt-6 p-4 bg-[#003499]/5 rounded-lg border border-[#003499]/20">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <BookOpen size={18} className="text-[#003499]" />
              Tips for Best Results
            </h4>
            <ul className="text-sm text-[#434654] space-y-1">
              <li>• Ensure good lighting when using the camera</li>
              <li>• Keep your hands clearly visible in the frame</li>
              <li>• Speak clearly when using speech recognition</li>
              <li>• Use the dictionary to learn proper sign execution</li>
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
    </div>
  );
}