import React from 'react';
import Link from 'next/link';

const CookiesPolicy = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4 sm:px-6 lg:px-8 font-josefin">
      <div className="max-w-4xl mx-auto bg-white p-6 sm:p-8 rounded-2xl shadow-xl border border-gray-100">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="bg-gradient-to-r from-[#015575] to-[#01B0F1] rounded-full w-24 h-24 mx-auto mb-6 flex items-center justify-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-14 w-14 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-3 font-lilita">Cookies Policy</h1>
          <div className="h-1.5 bg-gradient-to-r from-[#015575] to-[#01B0F1] w-24 mx-auto mb-4 rounded-full"></div>
          <p className="text-lg text-gray-600">
            Effective Date: <span className="font-semibold">28/10/2025</span>
          </p>
        </div>

        {/* Overview */}
        <div className="bg-[#f8fcff] p-6 rounded-xl mb-10 border-l-4 border-[#015575]">
          <p className="text-lg leading-relaxed text-gray-700">
            This Cookies Policy explains how StudyBuddy Africa (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) uses cookies, browser local storage, and session storage when you visit or use our web platform and learning services. By continuing to use StudyBuddy Africa, you understand how these technologies support secure authentication, learning continuity, and platform reliability.
          </p>
        </div>

        {/* Policy Sections */}
        <div className="space-y-10">
          {/* 1. Effective Date & Overview */}
          <section className="group">
            <div className="flex items-start mb-4">
              <div className="w-2 h-12 bg-[#015575] rounded-full mr-4 transform group-hover:scale-y-125 transition-all"></div>
              <h2 className="text-2xl font-bold text-gray-800 font-lilita">1. Effective Date &amp; Overview</h2>
            </div>
            <div className="ml-6 pl-4 border-l-2 border-gray-200 text-gray-600 space-y-3">
              <p>
                This policy applies to all StudyBuddy Africa surfaces, including our public website, student, teacher, and parent dashboards, onboarding workflows, and live interactive classrooms.
              </p>
              <p>
                We keep our use of browser storage minimal and transparent, prioritizing security for learners, educators, and families across Africa. For broader information about how we handle personal data, please also review our{" "}
                <Link href="/privacy-policy" className="text-[#015575] font-semibold hover:underline">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </section>

          {/* 2. What Are Cookies & Local Storage */}
          <section className="group">
            <div className="flex items-start mb-4">
              <div className="w-2 h-12 bg-[#015575] rounded-full mr-4 transform group-hover:scale-y-125 transition-all"></div>
              <h2 className="text-2xl font-bold text-gray-800 font-lilita">2. What Are Cookies &amp; Local Storage</h2>
            </div>
            <div className="ml-6 pl-4 border-l-2 border-gray-200 text-gray-600 space-y-3">
              <p>
                <strong>Cookies</strong> are small text files stored by your browser to remember preferences or session state across requests.
              </p>
              <p>
                <strong>Browser Storage (localStorage &amp; sessionStorage)</strong> allows web applications to store structured client-side state—such as your cookie consent choice, active onboarding step, or temporary session refresh state—without sending unnecessary data on every network request.
              </p>
            </div>
          </section>

          {/* 3. Types of Cookies/Storage We Use */}
          <section className="group">
            <div className="flex items-start mb-4">
              <div className="w-2 h-12 bg-[#015575] rounded-full mr-4 transform group-hover:scale-y-125 transition-all"></div>
              <h2 className="text-2xl font-bold text-gray-800 font-lilita">3. Types of Cookies &amp; Storage We Use</h2>
            </div>
            <div className="ml-6 pl-4 border-l-2 border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-[#f8fcff] p-5 rounded-lg border border-sky-100">
                  <h3 className="font-semibold text-[#015575] mb-2 font-lilita text-lg">Essential Authentication &amp; Session</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Required to keep you signed in securely, hydrate your session across page reloads, protect role-based routes, and preserve in-progress onboarding steps.
                  </p>
                </div>

                <div className="bg-[#f8fcff] p-5 rounded-lg border border-sky-100">
                  <h3 className="font-semibold text-[#015575] mb-2 font-lilita text-lg">Preference &amp; Consent</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Remembers your cookie consent choice and basic UI preferences so you are not repeatedly prompted on every visit.
                  </p>
                </div>

                <div className="bg-[#f8fcff] p-5 rounded-lg border border-sky-100">
                  <h3 className="font-semibold text-[#015575] mb-2 font-lilita text-lg">Analytics &amp; Performance</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Helps us diagnose errors, measure page performance, and improve lesson delivery. We do not use cookies for third-party behavioral advertising.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 4. Third-Party Services */}
          <section className="group">
            <div className="flex items-start mb-4">
              <div className="w-2 h-12 bg-[#015575] rounded-full mr-4 transform group-hover:scale-y-125 transition-all"></div>
              <h2 className="text-2xl font-bold text-gray-800 font-lilita">4. Third-Party Services</h2>
            </div>
            <div className="ml-6 pl-4 border-l-2 border-gray-200 text-gray-600 space-y-3">
              <p>Certain integrated services may set their own cookies or storage tokens when you interact with those features:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>Firebase Authentication (Google Sign-In):</strong> Used to verify Google OAuth sign-in and account linking.
                </li>
                <li>
                  <strong>JaaS / 8x8 Video Conferencing:</strong> Used to establish and maintain live audio/video classroom sessions.
                </li>
                <li>
                  <strong>Paystack:</strong> Used to securely process tuition, session, and wallet payments without exposing card details to StudyBuddy Africa servers.
                </li>
              </ul>
            </div>
          </section>

          {/* 5. Managing Cookie Preferences & Contact Info */}
          <section className="group">
            <div className="flex items-start mb-4">
              <div className="w-2 h-12 bg-[#015575] rounded-full mr-4 transform group-hover:scale-y-125 transition-all"></div>
              <h2 className="text-2xl font-bold text-gray-800 font-lilita">5. Managing Cookie Preferences &amp; Contact Info</h2>
            </div>
            <div className="ml-6 pl-4 border-l-2 border-gray-200 text-gray-600 space-y-4">
              <p>
                You can clear or block cookies and browser storage at any time through your browser settings. Please note that disabling essential session storage may prevent you from staying signed in or completing onboarding.
              </p>
              <div className="bg-[#F9FAFB] p-5 rounded-lg border border-gray-200">
                <h3 className="font-semibold text-gray-800 mb-3 font-lilita">Questions or Privacy Requests:</h3>
                <ul className="space-y-2 text-sm">
                  <li>Email: support@studybuddy.africa</li>
                  <li>Registered office: IHUB, Jahazi Building</li>
                </ul>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default CookiesPolicy;
