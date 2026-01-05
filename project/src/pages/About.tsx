import { Link } from 'react-router-dom';
import { Brain, Zap, Users, Target, TrendingUp, Shield } from 'lucide-react';

export default function About() {
  return (
    <div>
      <section className="bg-gradient-to-br from-[#0078AE] to-[#006494] text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl sm:text-5xl font-bold mb-6">About P3 Tool Box</h1>
          <p className="text-xl text-blue-100 max-w-3xl">
            Building the future of HVAC with AI-powered tools and intelligent automation
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">Our Mission</h2>
          <p className="text-xl text-gray-700 leading-relaxed mb-6">
            At P3 Tool Box, we're on a mission to empower HVAC contractors with cutting-edge AI technology that simplifies complex tasks, saves time, and helps grow their businesses. We believe that modern contractors deserve modern tools.
          </p>
          <p className="text-xl text-gray-700 leading-relaxed">
            Every tool we build is designed with real contractors in mind, solving real problems they face every day in the field. From equipment identification to diagnostic assistance, we're creating a comprehensive suite of intelligent tools that work together seamlessly.
          </p>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">Our Values</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-6 border-2 border-gray-200">
              <Target className="w-12 h-12 text-[#0078AE] mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Contractor-First Design
              </h3>
              <p className="text-gray-600">
                Every feature is built with contractor feedback and real-world field experience guiding our decisions.
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 border-2 border-gray-200">
              <Brain className="w-12 h-12 text-[#A4D65E] mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Innovation & Intelligence
              </h3>
              <p className="text-gray-600">
                We leverage the latest AI and machine learning technology to deliver powerful, intelligent solutions.
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 border-2 border-gray-200">
              <Zap className="w-12 h-12 text-[#ED1C24] mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Speed & Efficiency
              </h3>
              <p className="text-gray-600">
                Time is money. Our tools are designed to give you answers in seconds, not minutes or hours.
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 border-2 border-gray-200">
              <Shield className="w-12 h-12 text-[#0078AE] mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Reliability & Trust
              </h3>
              <p className="text-gray-600">
                You can count on accurate results and dependable performance when it matters most.
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 border-2 border-gray-200">
              <Users className="w-12 h-12 text-[#A4D65E] mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Community Driven
              </h3>
              <p className="text-gray-600">
                We listen to our users and continuously improve based on the needs of the HVAC community.
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 border-2 border-gray-200">
              <TrendingUp className="w-12 h-12 text-[#ED1C24] mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Continuous Growth
              </h3>
              <p className="text-gray-600">
                We're constantly developing new tools and features to stay ahead of industry needs.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            The P3 Ecosystem
          </h2>
          <p className="text-xl text-gray-600 text-center mb-12 max-w-3xl mx-auto">
            P3 Tool Box is part of a complete business ecosystem designed to help HVAC contractors succeed.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-xl p-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">P3 Tool Box</h3>
                <p className="text-gray-700 mb-4">
                  AI-powered tools for field technicians and contractors:
                </p>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-start">
                    <span className="text-[#0078AE] mr-2">•</span>
                    <span>Equipment identification</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-[#0078AE] mr-2">•</span>
                    <span>Diagnostic assistance</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-[#0078AE] mr-2">•</span>
                    <span>Decision support tools</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-[#0078AE] mr-2">•</span>
                    <span>Instant calculations</span>
                  </li>
                </ul>
              </div>
            </div>

            <div>
              <div className="bg-gradient-to-br from-[#0078AE] to-[#006494] text-white rounded-xl p-8">
                <h3 className="text-2xl font-bold mb-4">P3 HVAC Software</h3>
                <p className="text-blue-100 mb-4">
                  Complete business management platform:
                </p>
                <ul className="space-y-2 text-blue-100">
                  <li className="flex items-start">
                    <span className="text-[#A4D65E] mr-2">•</span>
                    <span>Scheduling & dispatch</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-[#A4D65E] mr-2">•</span>
                    <span>Customer relationship management</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-[#A4D65E] mr-2">•</span>
                    <span>Invoicing & payments</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-[#A4D65E] mr-2">•</span>
                    <span>Inventory management</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-[#A4D65E] mr-2">•</span>
                    <span>Reporting & analytics</span>
                  </li>
                </ul>
                <a
                  href="https://p3hvacsoftware.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-6 px-6 py-3 bg-[#A4D65E] text-gray-900 rounded-lg font-semibold hover:bg-[#93c54d] transition-colors"
                >
                  Learn More
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 text-center">
            <p className="text-lg text-gray-700 mb-6">
              Together, P3 Tool Box and P3 HVAC Software provide a complete solution for modern HVAC contractors—from the field to the office.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-br from-[#0078AE] to-[#006494] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Ready to Join Us?
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Let's talk about how P3 Tool Box and P3 HVAC Software can transform your business.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/tools"
              className="inline-block px-8 py-4 bg-[#A4D65E] text-gray-900 rounded-lg font-semibold text-lg hover:bg-[#93c54d] transition-colors"
            >
              Try the Tools
            </Link>
            <Link
              to="/contact"
              className="inline-block px-8 py-4 bg-white text-[#0078AE] rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors"
            >
              Talk to a Specialist
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
