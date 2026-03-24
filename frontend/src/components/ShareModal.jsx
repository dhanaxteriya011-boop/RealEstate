import { X, Copy, Check, MessageCircle, Mail } from 'lucide-react'
import { FaFacebook, FaLinkedin } from 'react-icons/fa'
import { useState } from 'react'
import toast from 'react-hot-toast'

export function ShareModal({ property, onClose }) {
  const [copied, setCopied] = useState(false)
  const url = window.location.href
  const text = encodeURIComponent(`Check out this property: ${property.title}`)

  const copyLink = () => {
    navigator.clipboard.writeText(url)
    setCopied(true)
    toast.success('Link copied!')
    setTimeout(() => setCopied(false), 2000)
  }

  const shareOptions = [
    { label: 'Facebook', icon: FaFacebook, color: 'bg-blue-600', href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}` },
    { label: 'LinkedIn', icon: FaLinkedin, color: 'bg-blue-700', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}` },
    { label: 'WhatsApp', icon: MessageCircle, color: 'bg-green-500', href: `https://wa.me/?text=${text}%20${encodeURIComponent(url)}` },
    { label: 'Email', icon: Mail, color: 'bg-gray-600', href: `mailto:?subject=${text}&body=${encodeURIComponent(url)}` },
  ]

  return (
    <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white w-full max-w-sm" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800">Share Property</h3>
          <button onClick={onClose}><X size={20} className="text-gray-400" /></button>
        </div>
        <div className="p-6">
          <p className="text-sm text-gray-500 mb-4 font-medium truncate">{property.title}</p>
          <div className="grid grid-cols-4 gap-3 mb-6">
            {shareOptions.map(({ label, icon: Icon, color, href }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                className={`${color} text-white flex flex-col items-center gap-1.5 py-3 hover:opacity-90 transition-opacity`}>
                <Icon size={18} />
                <span className="text-xs">{label}</span>
              </a>
            ))}
          </div>
          <div className="flex gap-2">
            <input value={url} readOnly className="flex-1 text-xs border border-gray-200 px-3 py-2 bg-gray-50 text-gray-600 truncate" />
            <button onClick={copyLink}
              className={`px-4 py-2 text-sm font-medium transition-colors ${copied ? 'bg-green-600 text-white' : 'bg-primary-700 text-white hover:bg-primary-800'}`}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}