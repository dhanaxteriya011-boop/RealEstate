import { X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useState } from 'react'
import { propertyAPI } from '../lib/api'
import toast from 'react-hot-toast'
 
export default function EnquiryModal({ property, onClose }) {
  const { register, handleSubmit, reset, formState: { isSubmitting } } = useForm()
  const [enquiryType, setEnquiryType] = useState('rent')
 
  const onSubmit = async (data) => {
    try {
      await propertyAPI.submitEnquiry(property.id, { ...data, enquiry_type: enquiryType })
      toast.success('Enquiry submitted!')
      onClose()
    } catch { toast.error('Failed. Please try again.') }
  }
 
  return (
    <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        {/* Header with Social Icons (JLL style) */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex gap-2">
            <a href={`https://facebook.com/sharer?u=${window.location.href}`} target="_blank" className="w-8 h-8 bg-blue-600 flex items-center justify-center text-white text-xs font-bold">f</a>
            <a href={`https://linkedin.com/sharing/share-offsite/?url=${window.location.href}`} target="_blank" className="w-8 h-8 bg-blue-700 flex items-center justify-center text-white text-xs">in</a>
            <a href={`https://wa.me/?text=${encodeURIComponent(property.title)}`} target="_blank" className="w-8 h-8 bg-green-500 flex items-center justify-center text-white text-xs">W</a>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
        </div>
        <div className="p-6">
          <h2 className="font-display text-xl text-dark-800 mb-1">Share this property</h2>
          <p className="text-sm text-gray-500 mb-6">Sender information</p>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input {...register('first_name', { required: true })} placeholder="First Name" className="input-field" />
              <input {...register('last_name', { required: true })} placeholder="Last Name" className="input-field" />
            </div>
            <input {...register('email', { required: true })} type="email" placeholder="Sender email" className="input-field w-full" />
 
            <p className="text-sm font-semibold text-gray-700 pt-2">Receiver Information</p>
            <input {...register('receiver_name')} placeholder="Receiver name" className="input-field w-full" />
            <input {...register('receiver_email')} type="email" placeholder="Receiver email" className="input-field w-full" />
 
            <p className="text-sm font-semibold text-gray-700 pt-2">Your message</p>
            <textarea {...register('message')} placeholder="Your message" rows={3} className="input-field w-full resize-none" />
 
            <button type="submit" disabled={isSubmitting}
              className="w-full bg-primary-700 text-white py-3 font-semibold text-sm hover:bg-primary-800 transition-colors">
              {isSubmitting ? 'Sending...' : 'Send & Share'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}