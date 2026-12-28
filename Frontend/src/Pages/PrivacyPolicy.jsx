import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../Components/common/Navbar";
import Footer from "../Components/common/Footer";

const PrivacyPolicy = () => {
  return (
    <div className="bg-paper min-h-screen flex flex-col">
      <Navbar />
      <main className="w-[92%] max-w-3xl mx-auto my-10 bg-white border border-line rounded-3xl p-6 sm:p-10 shadow-sm flex-1">
        <h1 className="font-display text-3xl font-semibold text-ink">Privacy Policy</h1>
        <p className="text-sm text-ink-soft mt-2">Last updated: December 2026</p>

        <section className="mt-6 space-y-5 text-sm text-ink-soft leading-relaxed font-sans">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink mb-1">1. Information We Collect</h2>
            <p>
              When you create a StowRack Study account, we collect your name, email address, role
              (student or teacher), and any study materials, subjects, chapters, tasks, or quizzes
              you choose to create or upload.
            </p>
          </div>

          <div>
            <h2 className="font-display text-lg font-semibold text-ink mb-1">2. How We Use Your Data</h2>
            <p>
              We use your information strictly to provide and improve your study workspace —
              including authentication, organizing subjects and classes, storing study files, and
              generating AI summaries, quizzes, and flashcards when requested by you.
            </p>
          </div>

          <div>
            <h2 className="font-display text-lg font-semibold text-ink mb-1">3. Third-Party Services</h2>
            <p>
              We use trusted infrastructure providers to run StowRack Study, including MongoDB for
              database storage, ImageKit for uploaded study files, and Google Gemini AI for
              on-demand summarization and quiz generation. We never sell your personal data.
            </p>
          </div>

          <div>
            <h2 className="font-display text-lg font-semibold text-ink mb-1">4. Data Security</h2>
            <p>
              Passwords are encrypted using industry-standard hashing (bcrypt), and sessions are
              protected with signed JWT tokens stored securely on your device.
            </p>
          </div>

          <div>
            <h2 className="font-display text-lg font-semibold text-ink mb-1">5. Account & Data Deletion</h2>
            <p>
              You can permanently delete your account at any time from inside the StowRack Study
              mobile app (Profile &amp; Settings &rarr; Delete Account) or from your web dashboard
              settings. Once deleted, your account is permanently removed from our database.
            </p>
          </div>

          <div>
            <h2 className="font-display text-lg font-semibold text-ink mb-1">6. Contact</h2>
            <p>
              If you have questions about this Privacy Policy or data deletion requests, please
              reach out through the StowRack Study support channel.
            </p>
          </div>
        </section>

        <div className="mt-8 pt-6 border-t border-line">
          <Link to="/" className="text-violet font-semibold text-sm hover:underline">
            &larr; Back to StowRack Study
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
