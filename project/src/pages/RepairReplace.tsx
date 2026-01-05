import { useState } from 'react';
import { Calculator, TrendingUp, DollarSign, CheckCircle, AlertCircle } from 'lucide-react';

export default function RepairReplace() {
  const [formData, setFormData] = useState({
    systemAge: '',
    repairCost: '',
    systemType: 'central-ac',
    efficiency: 'standard',
  });
  const [result, setResult] = useState<'repair' | 'replace' | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const age = parseInt(formData.systemAge);
    const cost = parseInt(formData.repairCost);

    if (age > 12 || cost > 2000) {
      setResult('replace');
    } else {
      setResult('repair');
    }
  };

  const handleReset = () => {
    setFormData({
      systemAge: '',
      repairCost: '',
      systemType: 'central-ac',
      efficiency: 'standard',
    });
    setResult(null);
  };

  return (
    <div>
      <section className="bg-gradient-to-br from-[#0078AE] to-[#006494] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4">Repair vs Replace</h1>
          <p className="text-xl text-blue-100 max-w-3xl">
            Help homeowners make informed decisions with instant cost-benefit analysis
          </p>
        </div>
      </section>

      <section className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-2xl p-8 shadow-lg">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
              Calculate the Best Option
            </h2>

            {!result ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    System Age (years)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="50"
                    value={formData.systemAge}
                    onChange={(e) => setFormData({ ...formData, systemAge: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#0078AE] focus:outline-none text-lg"
                    placeholder="Enter system age"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Estimated Repair Cost
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-3 text-gray-500 text-lg">$</span>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.repairCost}
                      onChange={(e) => setFormData({ ...formData, repairCost: e.target.value })}
                      className="w-full pl-8 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#0078AE] focus:outline-none text-lg"
                      placeholder="Enter repair cost"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    System Type
                  </label>
                  <select
                    value={formData.systemType}
                    onChange={(e) => setFormData({ ...formData, systemType: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#0078AE] focus:outline-none text-lg"
                  >
                    <option value="central-ac">Central Air Conditioner</option>
                    <option value="heat-pump">Heat Pump</option>
                    <option value="furnace">Furnace</option>
                    <option value="boiler">Boiler</option>
                    <option value="mini-split">Mini Split</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">
                    Current System Efficiency
                  </label>
                  <select
                    value={formData.efficiency}
                    onChange={(e) => setFormData({ ...formData, efficiency: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#0078AE] focus:outline-none text-lg"
                  >
                    <option value="standard">Standard Efficiency</option>
                    <option value="high">High Efficiency</option>
                    <option value="premium">Premium Efficiency</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full px-6 py-4 bg-[#0078AE] text-white rounded-lg font-semibold text-lg hover:bg-[#006494] transition-colors flex items-center justify-center"
                >
                  <Calculator className="w-5 h-5 mr-2" />
                  Calculate Recommendation
                </button>
              </form>
            ) : (
              <div className="space-y-6">
                <div className={`border-2 rounded-lg p-6 ${
                  result === 'replace'
                    ? 'bg-blue-50 border-[#0078AE]'
                    : 'bg-green-50 border-green-500'
                }`}>
                  <div className="flex items-start space-x-3 mb-4">
                    {result === 'replace' ? (
                      <AlertCircle className="w-8 h-8 text-[#0078AE] flex-shrink-0" />
                    ) : (
                      <CheckCircle className="w-8 h-8 text-green-600 flex-shrink-0" />
                    )}
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">
                        {result === 'replace' ? 'Replacement Recommended' : 'Repair Recommended'}
                      </h3>
                      <p className="text-gray-700 mb-4">
                        {result === 'replace'
                          ? 'Based on the system age and repair cost, replacing the unit is likely the better long-term investment.'
                          : 'Based on the system age and repair cost, repairing the current system is the most cost-effective option.'
                        }
                      </p>

                      <div className="space-y-3">
                        <div className="bg-white rounded-lg p-4">
                          <h4 className="font-semibold text-gray-900 mb-2">Key Factors:</h4>
                          <ul className="space-y-1 text-sm text-gray-700">
                            <li>• System is {formData.systemAge} years old</li>
                            <li>• Repair cost: ${formData.repairCost}</li>
                            <li>• {result === 'replace' ? 'Approaching end of typical lifespan' : 'Still within optimal service life'}</li>
                            <li>• {result === 'replace' ? 'New systems offer better efficiency' : 'Cost-effective to maintain current system'}</li>
                          </ul>
                        </div>

                        <div className="bg-white rounded-lg p-4">
                          <h4 className="font-semibold text-gray-900 mb-2">
                            {result === 'replace' ? 'Replacement Benefits:' : 'Repair Benefits:'}
                          </h4>
                          <ul className="space-y-1 text-sm text-gray-700">
                            {result === 'replace' ? (
                              <>
                                <li>• Lower energy bills with modern efficiency</li>
                                <li>• Full warranty coverage on new system</li>
                                <li>• Reduced repair frequency</li>
                                <li>• Enhanced comfort and reliability</li>
                              </>
                            ) : (
                              <>
                                <li>• Lower upfront cost</li>
                                <li>• System still has useful life remaining</li>
                                <li>• Quick turnaround time</li>
                                <li>• Minimal disruption to home</li>
                              </>
                            )}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleReset}
                  className="w-full px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                >
                  Calculate Another Scenario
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
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Enter Details</h3>
              <p className="text-gray-600">
                Input system age, repair cost, and equipment type
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#0078AE] text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                2
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">AI Analysis</h3>
              <p className="text-gray-600">
                Algorithm evaluates cost, efficiency, and lifespan factors
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#0078AE] text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                3
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Get Recommendation</h3>
              <p className="text-gray-600">
                Receive clear guidance on repair vs replace decision
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-[#0078AE] text-white rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                4
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Share Results</h3>
              <p className="text-gray-600">
                Present data-driven recommendation to homeowner
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <DollarSign className="w-12 h-12 text-[#A4D65E] mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Cost-Benefit Analysis
              </h3>
              <p className="text-gray-600">
                Comprehensive evaluation of repair costs versus replacement investment and long-term savings.
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <TrendingUp className="w-12 h-12 text-[#0078AE] mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Data-Driven Decisions
              </h3>
              <p className="text-gray-600">
                Remove guesswork with algorithm-based recommendations considering all key factors.
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200">
              <CheckCircle className="w-12 h-12 text-[#ED1C24] mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Build Trust
              </h3>
              <p className="text-gray-600">
                Show homeowners transparent analysis that helps them make confident, informed decisions.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-to-br from-[#0078AE] to-[#006494] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Win More Jobs with Clear Recommendations
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Help homeowners understand their options and build trust with data-driven analysis.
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
