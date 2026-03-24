import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Phone, Mail, MapPin, Clock } from 'lucide-react'
import { propertyAPI } from '../lib/api'
import toast from 'react-hot-toast'

const ENQUIRY_TYPES = [
  { v: 'rent', l: 'Looking to rent' },
  { v: 'buy', l: 'Looking to buy' },
  { v: 'list', l: 'List my property' },
  { v: 'fitout', l: 'Fit-out services' },
  { v: 'other', l: 'Other' },
]

const CONTACT_INFO = [
  { icon: Phone, label: 'Phone', value: '+91-86575-80000', sub: 'Mon–Sat, 9 AM to 6 PM IST' },
  { icon: Mail, label: 'Email', value: 'info@propelite.com', sub: '24-hour response time' },
  { icon: MapPin, label: 'Office', value: 'No. 1, Rajiv Gandhi Salai', sub: 'OMR, Chennai — 600 096' },
  { icon: Clock, label: 'Hours', value: 'Mon–Sat: 9 AM – 7 PM', sub: 'Sunday: By appointment' },
]

export default function ContactPage() {
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm()
  const [enquiryType, setEnquiryType] = useState('rent')

  const onSubmit = async (data) => {
    try {
      await propertyAPI.submitEnquiry(null, { ...data, intent: enquiryType })
      toast.success("Message sent! We'll get back to you within 24 hours.")
      reset()
    } catch {
      toast.error('Failed to send. Please try again.')
    }
  }

  return (
    <div className="min-h-screen pt-20 bg-gray-50">
      {/* Header */}
      <div className="bg-dark-900 py-16 px-4 text-center">
        <h1 className="font-display text-4xl text-white mb-3">Contact Us</h1>
        <p className="text-gray-400">Our advisory team is ready to help you find the right space.</p>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

          {/* Contact Info */}
          <div className="space-y-6">
            <div>
              <h3 className="font-display text-xl text-dark-800 mb-4">Get in Touch</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Our team of commercial real estate experts is available to help you navigate your property needs.
              </p>
            </div>
            {CONTACT_INFO.map(({ icon: Icon, label, value, sub }) => (
              <div key={label} className="flex gap-4">
                <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center shrink-0">
                  <Icon size={18} className="text-primary-700" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-gray-800">{value}</p>
                  <p className="text-xs text-gray-400">{sub}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Form */}
          <div className="lg:col-span-2 bg-white border border-gray-100 p-8 rounded-2xl shadow-sm">
            <h3 className="font-display text-xl text-dark-800 mb-6">Send us a Message</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

              {/* Enquiry type pills */}
              <div className="flex flex-wrap gap-2 mb-2">
                {ENQUIRY_TYPES.map(o => (
                  <button key={o.v} type="button" onClick={() => setEnquiryType(o.v)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
                      enquiryType === o.v
                        ? 'bg-primary-700 text-white border-primary-700'
                        : 'border-gray-200 text-gray-600 hover:border-primary-400'
                    }`}>
                    {o.l}
                  </button>
                ))}
              </div>

              {/* Name row */}
              <div className="grid grid-cols-3 gap-3">
                <select {...register('salutation')} className="input-field">
                  <option value="">Salutation</option>
                  {['Ms.', 'Mrs.', 'Mr.', 'Miss', 'Dr.'].map(s => <option key={s}>{s}</option>)}
                </select>
                <input {...register('first_name', { required: true })} placeholder="First Name *" className="input-field" />
                <input {...register('last_name', { required: true })} placeholder="Last Name *" className="input-field" />
              </div>

              {/* Contact row */}
              <div className="grid grid-cols-2 gap-3">
                <input {...register('email', { required: true })} type="email" placeholder="Email *" className="input-field" />
                <input {...register('phone', { required: true })} placeholder="Telephone *" className="input-field" />
              </div>

              {/* Company / City */}
              <div className="grid grid-cols-2 gap-3">
                <input {...register('company')} placeholder="Company" className="input-field" />
                <input {...register('city')} placeholder="City" className="input-field" />
              </div>

              {/* Message */}
              <textarea {...register('message')} rows={4}
                placeholder="Leave a message..."
                className="input-field w-full resize-none" />

              {/* Comms opt-in */}
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register('wants_communications')} className="w-4 h-4 accent-primary-600" />
                <span className="text-xs text-gray-500">I would like to receive PropElite Communications.</span>
              </label>

              <button type="submit" disabled={isSubmitting}
                className="btn-primary w-full py-3 font-semibold disabled:opacity-50">
                {isSubmitting ? 'Sending...' : 'Submit'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}