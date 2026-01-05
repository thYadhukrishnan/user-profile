import { useState } from 'react';
import { Mail, Phone, MapPin, CheckCircle } from 'lucide-react';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleReset = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      company: '',
      message: '',
    });
    setSubmitted(false);
  };

  return (
    <div>
      <section className="bg-gradient-to-br from-[#0078AE] to-[#006494] text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl sm:text-5xl font-bold mb-6">Contact Us</h1>
          <p className="text-xl text-blue-100 max-w-3xl">
            Have questions about P3 Tool Box? We're here to help you find the right solutions for your business.
          </p>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Get in Touch</h2>
              <p className="text-lg text-gray-700 mb-8">
                Whether you have questions about our tools, need technical support, or want to learn more about P3 HVAC Software, our team is ready to assist you.
              </p>

              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-[#0078AE] rounded-lg flex items-center justify-center flex-shrink-0">
                    <Mail className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Email</h3>
                    <a href="mailto:support@p3toolbox.com" className="text-[#0078AE] hover:underline">
                      support@p3toolbox.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-[#A4D65E] rounded-lg flex items-center justify-center flex-shrink-0">
                    <Phone className="w-6 h-6 text-gray-900" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Phone</h3>
                    <a href="tel:1-800-P3-TOOLS" className="text-[#0078AE] hover:underline">
                      1-800-P3-TOOLS
                    </a>
                    <p className="text-gray-600 text-sm mt-1">Monday - Friday, 8am - 6pm EST</p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-[#ED1C24] rounded-lg flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">Headquarters</h3>
                    <p className="text-gray-700">
                      P3 HVAC Software<br />
                      1234 Innovation Drive<br />
                      Tech City, TC 12345
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-12 bg-gradient-to-br from-[#0078AE] to-[#006494] rounded-xl p-6 text-white">
                <h3 className="text-xl font-bold mb-2">Interested in P3 HVAC Software?</h3>
                <p className="text-blue-100 mb-4">
                  Learn how our complete business management platform can transform your operations.
                </p>
                <a
                  href="https://p3hvacsoftware.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-6 py-3 bg-[#A4D65E] text-gray-900 rounded-lg font-semibold hover:bg-[#93c54d] transition-colors"
                >
                  Visit P3 HVAC Software
                </a>
              </div>
            </div>

            <div>
              {!submitted ? (
                <div className="bg-white rounded-xl p-8 shadow-lg border-2 border-gray-200">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Send Us a Message</h2>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#0078AE] focus:outline-none"
                        placeholder="Your full name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#0078AE] focus:outline-none"
                        placeholder="your@email.com"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        Phone
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#0078AE] focus:outline-none"
                        placeholder="(555) 123-4567"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        Company Name
                      </label>
                      <input
                        type="text"
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#0078AE] focus:outline-none"
                        placeholder="Your company name"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-900 mb-2">
                        Message *
                      </label>
                      <textarea
                        required
                        rows={5}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#0078AE] focus:outline-none resize-none"
                        placeholder="Tell us how we can help..."
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full px-6 py-4 bg-[#0078AE] text-white rounded-lg font-semibold text-lg hover:bg-[#006494] transition-colors"
                    >
                      Submit Inquiry
                    </button>
                  </form>
                </div>
              ) : (
                <div className="bg-white rounded-xl p-8 shadow-lg border-2 border-green-200">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="w-10 h-10 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">
                      Thank You!
                    </h2>
                    <p className="text-lg text-gray-700 mb-6">
                      Your message has been received. A member of our team will get back to you within 1-2 business days.
                    </p>
                    <button
                      onClick={handleReset}
                      className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                    >
                      Send Another Message
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Before reaching out, check if your question is answered below.
          </p>

          <div className="space-y-4 text-left">
            <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
              <h3 className="font-bold text-gray-900 mb-2">Are the tools free to use?</h3>
              <p className="text-gray-700">
                Yes! All P3 Tool Box tools are free to use. Create a free account to save your results and access additional features.
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
              <h3 className="font-bold text-gray-900 mb-2">Do I need P3 HVAC Software to use these tools?</h3>
              <p className="text-gray-700">
                No, P3 Tool Box tools work independently. However, they integrate seamlessly with P3 HVAC Software for enhanced workflows.
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
              <h3 className="font-bold text-gray-900 mb-2">Can I use the tools on my mobile device?</h3>
              <p className="text-gray-700">
                Absolutely! All tools are fully responsive and work on phones, tablets, and desktop computers.
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
              <h3 className="font-bold text-gray-900 mb-2">How accurate is the AI equipment identification?</h3>
              <p className="text-gray-700">
                Our AI has been trained on thousands of equipment images and achieves high accuracy. However, always verify critical information with manufacturer specifications.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
