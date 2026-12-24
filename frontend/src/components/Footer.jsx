import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../lib/api'

export default function Footer() {
  const [settings, setSettings] = useState({})

  useEffect(() => {
    api.get('/api/settings').then((res) => {
      if (res.data?.data) {
        setSettings(res.data.data)
      }
    })
  }, [])

  return (
    <footer className="bg-gray-900 text-gray-400 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-3">
            {settings.logo_url ? (
              <img
                src={settings.logo_url}
                alt="Logo HO2K Garage"
                className="h-9 w-9 rounded-lg object-cover"
              />
            ) : (
              <span className="text-2xl">🏍️</span>
            )}
            <span className="text-white font-bold text-lg">
              <span className="text-orange-400">HO2K</span> Garage
            </span>
          </div>
          <p className="text-sm leading-relaxed">
            {settings.footer_desc ||
              'Platform e-commerce bengkel motor terpadu. Spare parts ori & servis motor profesional.'}
          </p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Layanan</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/products" className="hover:text-orange-400 transition-colors">Spare Parts Motor</Link></li>
            <li><Link to="/services" className="hover:text-orange-400 transition-colors">Booking Servis</Link></li>
            <li><Link to="/register" className="hover:text-orange-400 transition-colors">Daftar Akun</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Kontak</h4>
          <ul className="space-y-2 text-sm">
            <li>📍 {settings.contact_address || 'Surabaya, Jawa Timur'}</li>
            <li>📞 {settings.contact_phone || '0812-0000-0001'}</li>
            <li>✉️ {settings.contact_email || 'admin@ho2kgarage.com'}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-800 py-4 text-center text-xs">
        © 2026 HO2K Garage. All rights reserved.
      </div>
    </footer>
  )
}
