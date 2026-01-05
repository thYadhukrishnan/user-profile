import { Link } from 'react-router-dom';
import { Facebook, Twitter, Linkedin, Youtube } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <img src="/p3_hvac_logo_blue.png" alt="P3" className="h-8 w-auto brightness-0 invert" />
              <span className="text-xl font-bold text-white">P3 Tool Box</span>
            </div>
            <p className="text-sm text-gray-400">
              AI-Powered Tools for HVAC Contractors
            </p>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Tools</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/idpro" className="hover:text-[#A4D65E] transition-colors">
                  P3 ID Pro
                </Link>
              </li>
              <li>
                <Link to="/repair-replace" className="hover:text-[#A4D65E] transition-colors">
                  Repair vs Replace
                </Link>
              </li>
              <li>
                <Link to="/statpro" className="hover:text-[#A4D65E] transition-colors">
                  P3 Stat Pro
                </Link>
              </li>
              <li>
                <Link to="/tools" className="hover:text-[#A4D65E] transition-colors">
                  View All Tools
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Company</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/about" className="hover:text-[#A4D65E] transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#A4D65E] transition-colors">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-[#A4D65E] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-[#A4D65E] transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Connect</h3>
            <div className="flex space-x-4">
              <a href="#" className="hover:text-[#A4D65E] transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="hover:text-[#A4D65E] transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="hover:text-[#A4D65E] transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
              <a href="#" className="hover:text-[#A4D65E] transition-colors">
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 text-center text-sm text-gray-400">
          <p>&copy; {new Date().getFullYear()} P3 HVAC Software. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
