import { Link } from 'react-router-dom';
import ToolCard from '../components/ToolCard';
import { Wrench, Gauge, Calculator, Brain, Shield, Zap, Smartphone, Network } from 'lucide-react';

export default function Home() {
  return (
    <div>
      <section className="relative bg-gradient-to-br from-[#0078AE] via-[#0078AE] to-[#006494] text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
            backgroundSize: '40px 40px'
          }} />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
          <div className="max-w-4xl">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              AI-Powered Tools for HVAC Contractors
            </h1>
            <p className="text-xl sm:text-2xl mb-8 text-blue-100">
              A growing suite of intelligent tools built to save time, win more jobs, and modernize every workflow.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/tools"
                className="inline-block px-8 py-4 bg-[#A4D65E] text-gray-900 rounded-lg font-semibold text-lg hover:bg-[#93c54d] transition-colors text-center"
              >
                Explore Tools
              </Link>
              <a
                href="https://p3hvacsoftware.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-8 py-4 bg-white text-[#0078AE] rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors text-center"
              >
                Learn About P3 HVAC Software
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Available Tools
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Professional AI tools designed specifically for HVAC contractors to streamline operations and boost efficiency.
            </p>
          </div>

          <div className="max-w-md mx-auto mb-12">
            <ToolCard
              title="P3 ID Pro"
              description="Identify any HVAC equipment instantly with AI-powered image recognition. Snap a photo, get complete specs."
              link="/idpro"
              icon={<Brain className="w-6 h-6 text-white" />}
            />
          </div>

          <div className="border-t-2 border-gray-300 pt-12">
            <div className="text-center mb-8">
              <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
                P3 HVAC Software
              </h3>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                The complete business management platform that connects all your tools into one powerful ecosystem.
              </p>
            </div>
            <div className="max-w-3xl mx-auto">
              <ToolCard
                title="P3 HVAC Software"
                description="Complete end-to-end business management software for HVAC contractors. Scheduling, dispatch, invoicing, customer management, and more."
                link="https://p3hvacsoftware.com"
                icon={<Wrench className="w-6 h-6 text-white" />}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Coming Soon
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Part of the expanding P3 Tool Box suite
            </p>
          </div>

          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
            <ToolCard
              title="Repair vs Replace"
              description="Instant analysis to help homeowners make informed decisions about repairing or replacing their HVAC system."
              icon={<Calculator className="w-6 h-6 text-white" />}
              comingSoon
            />
            <ToolCard
              title="P3 Stat Pro"
              description="Advanced thermostat diagnostic and setup tool to troubleshoot and configure systems with confidence."
              icon={<Gauge className="w-6 h-6 text-white" />}
              comingSoon
            />
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24 bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Why P3 Tool Box?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#0078AE] rounded-full flex items-center justify-center mx-auto mb-4">
                <Wrench className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Built for HVAC Pros</h3>
              <p className="text-gray-600">
                Every tool is designed by HVAC experts who understand your daily challenges and workflows.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#A4D65E] rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-gray-900" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Powered by Real-Time AI</h3>
              <p className="text-gray-600">
                Get instant results with cutting-edge artificial intelligence and machine learning technology.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#ED1C24] rounded-full flex items-center justify-center mx-auto mb-4">
                <Smartphone className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Works on Any Device</h3>
              <p className="text-gray-600">
                Access all tools from your phone, tablet, or desktop. No downloads required.
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#0078AE] rounded-full flex items-center justify-center mx-auto mb-4">
                <Network className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Part of P3 Ecosystem</h3>
              <p className="text-gray-600">
                Seamlessly integrates with P3 HVAC Software for a complete business solution.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-gradient-to-br from-[#0078AE] to-[#006494] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Ready to Modernize Your HVAC Business?
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Join thousands of contractors using P3 tools to work smarter, not harder.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/tools"
              className="inline-block px-8 py-4 bg-[#A4D65E] text-gray-900 rounded-lg font-semibold text-lg hover:bg-[#93c54d] transition-colors"
            >
              Get Started Free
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
