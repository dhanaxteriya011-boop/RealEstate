import { Link } from 'react-router-dom'
import { MapPin, Phone, Mail } from 'lucide-react'
import { FaLinkedin, FaTwitter, FaFacebook, FaInstagram } from 'react-icons/fa'

const footerLinks = {
  'Services': ['Office Leasing', 'Property Sales', 'Investment Advisory', 'Property Management', 'Fit-Out Services', 'Research & Insights'],
  'Property Types': ['Office Spaces', 'Commercial', 'Retail', 'Industrial', 'Residential', 'Land & Development'],
  'Company': ['About PropElite', 'Our Team', 'Careers', 'News & Insights', 'Contact Us', 'Privacy Policy'],
}

const socialIcons = [FaFacebook, FaLinkedin, FaTwitter, FaInstagram]

export default function Footer() {
  return (
    <footer className="bg-dark-900 text-gray-300">
      {/* CTA Band */}
      <div className="bg-primary-800 py-10 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="font-display text-2xl text-white mb-1">Find Your Perfect Commercial Space</h3>
            <p className="text-primary-200 text-sm">Over 500+ premium properties across major Indian cities</p>
          </div>
          <div className="flex gap-3">
            <Link to="/properties/rent" className="bg-white text-primary-800 px-6 py-3 text-sm font-semibold hover:bg-gray-100 transition-colors whitespace-nowrap">
              Browse Properties
            </Link>
            <Link to="/contact" className="border border-white text-white px-6 py-3 text-sm font-semibold hover:bg-white hover:text-primary-800 transition-colors whitespace-nowrap">
              Talk to an Advisor
            </Link>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="font-display text-3xl text-white mb-4 block">
              Prop<span className="text-accent-400">Elite</span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              India's leading commercial real estate firm offering Grade A office spaces, retail, and industrial properties across major cities.
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-gray-400"><MapPin size={14} /> Chennai, Tamil Nadu — 600 002</div>
              <div className="flex items-center gap-2 text-gray-400"><Phone size={14} /> +91-86575-80000</div>
              <div className="flex items-center gap-2 text-gray-400"><Mail size={14} /> info@propelite.com</div>
            </div>
            <div className="flex gap-3 mt-6">
              {socialIcons.map((Icon, i) => (
                <a key={i} href="#" className="w-8 h-8 border border-gray-600 flex items-center justify-center hover:border-primary-500 hover:text-primary-400 transition-colors">
                  <Icon size={14} />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 className="text-white font-semibold text-sm mb-4 tracking-wider uppercase">{title}</h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-gray-400 text-sm hover:text-white transition-colors">{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div className="border-t border-gray-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} PropElite Real Estate Pvt. Ltd. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-gray-300">Terms of Use</a>
            <a href="#" className="hover:text-gray-300">Privacy Policy</a>
            <a href="#" className="hover:text-gray-300">Cookie Policy</a>
          </div>
        </div>
      </div>
    </footer>
  )
}