import { Link } from 'react-router-dom'
import { CheckCircle } from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="min-h-screen pt-20">
      {/* Hero */}
      <div className="bg-dark-900 py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-accent-400 text-xs font-semibold tracking-[0.3em] uppercase mb-4">About PropElite</p>
          <h1 className="font-display text-5xl text-white mb-6">
            India's Most Trusted Commercial Real Estate Platform
          </h1>
          <p className="text-gray-300 leading-relaxed max-w-2xl mx-auto">
            Founded in 2009, PropElite has been connecting businesses with premium Grade A
            commercial spaces across India's major business cities.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-primary-700 py-10">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            ['15+', 'Years Experience'],
            ['500+', 'Properties Listed'],
            ['2,400+', 'Clients Served'],
            ['12', 'Cities Covered'],
          ].map(([v, l]) => (
            <div key={l} className="text-white">
              <div className="font-display text-4xl mb-1">{v}</div>
              <div className="text-primary-200 text-sm">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Mission */}
      <section className="py-20 px-4 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="font-display text-3xl text-dark-800 mb-4">Our Mission</h2>
            <p className="text-gray-600 leading-relaxed mb-6">
              We simplify commercial real estate by providing transparent information, expert advisory,
              and seamless transaction support — helping businesses find spaces that fuel their growth.
            </p>
            {[
              'Grade A verified properties only',
              'Transparent pricing, no hidden fees',
              'Expert advisory at every step',
              'End-to-end support from search to move-in',
              'Dedicated after-lease support',
            ].map(item => (
              <div key={item} className="flex items-center gap-3 mb-3">
                <CheckCircle size={16} className="text-primary-600 shrink-0" />
                <span className="text-gray-700 text-sm">{item}</span>
              </div>
            ))}
          </div>
          <img
            src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=600"
            alt="About PropElite"
            className="w-full h-72 object-cover rounded-2xl"
          />
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gray-50 py-16 px-4 text-center">
        <h2 className="font-display text-3xl text-dark-800 mb-4">Ready to Find Your Space?</h2>
        <p className="text-gray-500 mb-8">Our advisors are ready to help you find the perfect commercial property.</p>
        <div className="flex gap-4 justify-center">
          <Link to="/properties" className="btn-primary">Browse Properties</Link>
          <Link to="/contact" className="btn-outline">Contact Us</Link>
        </div>
      </section>
    </div>
  )
}