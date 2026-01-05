import ToolCard from '../components/ToolCard';
import { Brain, Calculator, Gauge, Wrench } from 'lucide-react';

export default function Tools() {
  return (
    <div>
      <section className="bg-gradient-to-br from-[#0078AE] to-[#006494] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">All Tools</h1>
          <p className="text-xl text-blue-100 max-w-3xl">
            Explore the complete suite of AI-powered HVAC tools designed to streamline your workflow and grow your business.
          </p>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
              Available Now
            </h2>
            <p className="text-lg text-gray-600">
              Professional tools ready to use today
            </p>
          </div>

          <div className="max-w-md">
            <ToolCard
              title="P3 ID Pro"
              description="Identify any HVAC equipment instantly with AI-powered image recognition. Simply snap a photo and get complete equipment specifications, model numbers, and technical details in seconds."
              link="/idpro"
              icon={<Brain className="w-6 h-6 text-white" />}
            />
          </div>
        </div>
      </section>

      <section className="py-16 bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
              Complete Business Platform
            </h2>
            <p className="text-lg text-gray-600">
              Connect all your tools to a unified business management system
            </p>
          </div>

          <div className="max-w-3xl">
            <ToolCard
              title="P3 HVAC Software"
              description="The complete end-to-end business management platform for HVAC contractors. Manage scheduling, dispatch, invoicing, customer relationships, inventory, and more. Seamlessly integrates with all P3 Tool Box applications for a unified workflow."
              link="https://p3hvacsoftware.com"
              icon={<Wrench className="w-6 h-6 text-white" />}
            />
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
              Coming Soon
            </h2>
            <p className="text-lg text-gray-600">
              More powerful tools in development
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <ToolCard
              title="Repair vs Replace"
              description="Help homeowners make informed decisions about repairing or replacing their HVAC system with instant AI-powered cost-benefit analysis and recommendations."
              comingSoon
            />
            <ToolCard
              title="P3 Stat Pro"
              description="Advanced thermostat diagnostic and setup tool. Troubleshoot common issues, configure settings, and optimize performance with step-by-step guidance and AI recommendations."
              comingSoon
            />
            <ToolCard
              title="Leak Detection AI"
              description="AI-powered leak detection and diagnostic assistant. Quickly identify refrigerant leak sources, severity, and recommended repair procedures with intelligent analysis and guided troubleshooting."
              comingSoon
            />
            <ToolCard
              title="Smart Diagnostics Assistant"
              description="Interactive troubleshooting guide powered by artificial intelligence. Diagnose common HVAC problems in real-time with step-by-step guidance, visual aids, and expert recommendations."
              comingSoon
            />
            <ToolCard
              title="AI Call Review Assistant"
              description="Analyze customer service calls for quality assurance and training. Get insights on customer satisfaction, identify coaching opportunities, and improve service delivery with AI-powered analysis."
              comingSoon
            />
            <ToolCard
              title="Load Calculation Tool"
              description="Automated load calculation tool for accurate system sizing. Input building parameters and get precise heating and cooling load calculations following industry standards."
              comingSoon
            />
            <ToolCard
              title="Duct Design Assistant"
              description="Design optimal ductwork layouts with AI assistance. Calculate proper sizing, airflow, and pressure drops while ensuring code compliance and energy efficiency."
              comingSoon
            />
            <ToolCard
              title="Quote Generator Pro"
              description="Create professional, detailed quotes in minutes. Pull pricing, equipment specs, and labor estimates automatically with customizable templates and branding."
              comingSoon
            />
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-br from-[#0078AE] to-[#006494] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Have a Tool Idea?
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            We're always building new tools based on contractor feedback. Let us know what would help your business.
          </p>
          <a
            href="/contact"
            className="inline-block px-8 py-4 bg-[#A4D65E] text-gray-900 rounded-lg font-semibold text-lg hover:bg-[#93c54d] transition-colors"
          >
            Share Your Ideas
          </a>
        </div>
      </section>
    </div>
  );
}
