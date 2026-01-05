import { useState } from 'react';
import { Gauge, Settings, CheckCircle, AlertTriangle, Thermometer, Wind } from 'lucide-react';

type DiagnosticStep = 'select' | 'issue' | 'solution';

export default function StatPro() {
  const [step, setStep] = useState<DiagnosticStep>('select');
  const [thermostatType, setThermostatType] = useState('');
  const [issue, setIssue] = useState('');

  const thermostatTypes = [
    { value: 'programmable', label: 'Programmable Thermostat' },
    { value: 'smart', label: 'Smart/WiFi Thermostat' },
    { value: 'manual', label: 'Manual Thermostat' },
    { value: 'heat-pump', label: 'Heat Pump Thermostat' },
  ];

  const commonIssues = [
    { value: 'no-power', label: 'No Power / Blank Screen' },
    { value: 'not-heating', label: 'Not Heating' },
    { value: 'not-cooling', label: 'Not Cooling' },
    { value: 'wrong-temp', label: 'Wrong Temperature Reading' },
    { value: 'wifi', label: 'WiFi Connection Issues' },
    { value: 'schedule', label: 'Schedule Not Working' },
  ];

  const handleStartDiagnostic = () => {
    if (thermostatType) {
      setStep('issue');
    }
  };

  const handleSelectIssue = () => {
    if (issue) {
      setStep('solution');
    }
  };

  const handleReset = () => {
    setStep('select');
    setThermostatType('');
    setIssue('');
  };

  return (
    <div>
      <section className="bg-gradient-to-br from-[#0078AE] to-[#006494] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">P3 Stat Pro</h1>
          <p className="text-xl text-blue-100 max-w-3xl">
            Advanced thermostat diagnostic and setup tool with step-by-step guidance
          </p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-2xl p-8 shadow-lg">
            {step === 'select' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
                  Select Thermostat Type
                </h2>
                <div className="space-y-4">
                  {thermostatTypes.map((type) => (
                    <button
                      key={type.value}
                      onClick={() => setThermostatType(type.value)}
                      className={`w-full p-4 border-2 rounded-lg text-left transition-all ${
                        thermostatType === type.value
                          ? 'border-[#0078AE] bg-blue-50'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-semibold text-gray-900">{type.label}</span>
                        {thermostatType === type.value && (
                          <CheckCircle className="w-6 h-6 text-[#0078AE]" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleStartDiagnostic}
                  disabled={!thermostatType}
                  className="w-full mt-6 px-6 py-4 bg-[#0078AE] text-white rounded-lg font-semibold text-lg hover:bg-[#006494] transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Continue to Diagnostic
                </button>
              </div>
            )}

            {step === 'issue' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
                  What Issue Are You Experiencing?
                </h2>
                <div className="space-y-4">
                  {commonIssues.map((iss) => (
                    <button
                      key={iss.value}
                      onClick={() => setIssue(iss.value)}
                      className={`w-full p-4 border-2 rounded-lg text-left transition-all ${
                        issue === iss.value
                          ? 'border-[#0078AE] bg-blue-50'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-semibold text-gray-900">{iss.label}</span>
                        {issue === iss.value && (
                          <CheckCircle className="w-6 h-6 text-[#0078AE]" />
                        )}
                      </div>
                    </button>
                  ))}
                </div>
                <div className="flex gap-4 mt-6">
                  <button
                    onClick={() => setStep('select')}
                    className="flex-1 px-6 py-4 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleSelectIssue}
                    disabled={!issue}
                    className="flex-1 px-6 py-4 bg-[#0078AE] text-white rounded-lg font-semibold text-lg hover:bg-[#006494] transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                  >
                    Get Solution
                  </button>
                </div>
              </div>
            )}

            {step === 'solution' && (
              <div>
                <div className="bg-blue-50 border-2 border-[#0078AE] rounded-lg p-6 mb-6">
                  <div className="flex items-start space-x-3">
                    <Gauge className="w-8 h-8 text-[#0078AE] flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">
                        Diagnostic Solution
                      </h3>
                      <p className="text-gray-700 mb-4">
                        <strong>Thermostat Type:</strong> {thermostatTypes.find(t => t.value === thermostatType)?.label}
                        <br />
                        <strong>Issue:</strong> {commonIssues.find(i => i.value === issue)?.label}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
                    <h4 className="font-bold text-lg text-gray-900 mb-3 flex items-center">
                      <AlertTriangle className="w-5 h-5 text-[#ED1C24] mr-2" />
                      Common Causes
                    </h4>
                    <ul className="space-y-2 text-gray-700">
                      <li>• Dead batteries or tripped breaker</li>
                      <li>• Loose wiring connections at thermostat or furnace</li>
                      <li>• Blown fuse on control board</li>
                      <li>• Faulty thermostat requiring replacement</li>
                    </ul>
                  </div>

                  <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
                    <h4 className="font-bold text-lg text-gray-900 mb-3 flex items-center">
                      <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                      Step-by-Step Solution
                    </h4>
                    <ol className="space-y-3 text-gray-700">
                      <li className="flex">
                        <span className="font-bold mr-2">1.</span>
                        <span>Check if the thermostat display is completely blank. If so, check batteries or flip the breaker.</span>
                      </li>
                      <li className="flex">
                        <span className="font-bold mr-2">2.</span>
                        <span>Remove the thermostat from the wall plate and inspect wire connections for looseness.</span>
                      </li>
                      <li className="flex">
                        <span className="font-bold mr-2">3.</span>
                        <span>Check the furnace for a blown fuse on the control board (typically 3-5 amp).</span>
                      </li>
                      <li className="flex">
                        <span className="font-bold mr-2">4.</span>
                        <span>Test with a known working thermostat to confirm if original unit is faulty.</span>
                      </li>
                      <li className="flex">
                        <span className="font-bold mr-2">5.</span>
                        <span>If all checks pass, verify 24V power is present at the thermostat using a multimeter.</span>
                      </li>
                    </ol>
                  </div>

                  <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6">
                    <h4 className="font-bold text-lg text-gray-900 mb-3">
                      Pro Tips
                    </h4>
                    <ul className="space-y-2 text-gray-700">
                      <li>• Always take a photo of wire connections before removing old thermostat</li>
                      <li>• Label wires with tape if needed for easy reinstallation</li>
                      <li>• Keep spare thermostat on truck for quick troubleshooting</li>
                    </ul>
                  </div>
                </div>

                <button
                  onClick={handleReset}
                  className="w-full mt-6 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                >
                  Start New Diagnostic
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">
            How It Works
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-16">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#0078AE] text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                1
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Select Type</h3>
              <p className="text-gray-600">
                Choose the thermostat type you're working with
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#0078AE] text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                2
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Identify Issue</h3>
              <p className="text-gray-600">
                Select the problem you're experiencing
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#0078AE] text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                3
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Get Guidance</h3>
              <p className="text-gray-600">
                Receive step-by-step troubleshooting instructions
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#0078AE] text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                4
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Resolve Fast</h3>
              <p className="text-gray-600">
                Fix the issue quickly with expert recommendations
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <Settings className="w-12 h-12 text-[#0078AE] mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Expert Diagnostics
              </h3>
              <p className="text-gray-600">
                Access professional troubleshooting knowledge for all major thermostat brands and models.
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <Thermometer className="w-12 h-12 text-[#A4D65E] mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Step-by-Step Guidance
              </h3>
              <p className="text-gray-600">
                Follow clear, detailed instructions to diagnose and resolve issues with confidence.
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <Wind className="w-12 h-12 text-[#ED1C24] mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Reduce Callbacks
              </h3>
              <p className="text-gray-600">
                Get it right the first time with comprehensive diagnostic tools and pro tips.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-br from-[#0078AE] to-[#006494] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Troubleshoot with Confidence
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Save time on every service call with AI-powered diagnostic guidance.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="px-8 py-4 bg-[#A4D65E] text-gray-900 rounded-lg font-semibold text-lg hover:bg-[#93c54d] transition-colors">
              Create Free Account
            </button>
            <button className="px-8 py-4 bg-white text-[#0078AE] rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors">
              Explore More Tools
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
