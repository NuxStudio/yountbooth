import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Camera, Heart, Link2, Upload, Users, Video } from 'lucide-react'
import BoothIllustration from '@/components/common/BoothIllustration'
import TemplateCanvas from '@/components/templates/TemplateCanvas'
import { getTemplate } from '@/templates'
import type { TemplateConfig } from '@/types/template'
import { downloadBlob } from '@/engine/exportImage'

const featuredIds = ['seoul-diary', 'cherry-crush', 'old-cinema', 'two-hearts']
const featuredTemplates = featuredIds.map(getTemplate).filter((t): t is TemplateConfig => Boolean(t))

const steps = [
  'Pick Real-Time or LDR and allow your camera.',
  'Choose a strip template, shots, and countdown.',
  'Smile. The booth counts down and takes the photos.',
  'Edit the strip, then download it as PNG or JPG.',
]

export default function Home() {
  const [donation, setDonation] = useState(10000)

  const donationMessages: Record<number, string> = {
    1000: 'Sedikit kopi hangat untuk semangatku membuat YountBooth ☕',
    5000: 'Cukup untuk satu senyum kecil yang membantu YountBooth tetap tersenyum ✨',
    10000: 'Terima kasih sudah membantu YountBooth tumbuh dan menyimpan lebih banyak kenangan 🤍',
    25000: 'Kebaikanmu membantu kami membuat fitur baru yang lebih seru dan cantik 🎀',
  }

  const downloadQris = async () => {
    try {
      const response = await fetch('https://files.catbox.moe/zq80vu.jpg')
      if (!response.ok) throw new Error('QRIS download failed')
      downloadBlob(await response.blob(), 'YountBooth-QRIS.jpg')
    } catch {
      window.open('https://files.catbox.moe/zq80vu.jpg', '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <h1 className="display hero-title">YountBooth</h1>
          <p className="tagline">Little Moments, Forever Memories.</p>
          <p className="lead">
            Take photos with your own camera, dress up your photo strip, or step into the same booth with someone far away.
          </p>
          <div className="hero-actions">
            <Link to="/real-time" className="btn btn-primary">Start Your Booth</Link>
            <Link to="/templates" className="btn btn-ghost">Explore Templates</Link>
          </div>
        </div>
        <BoothIllustration />
      </section>

      <section className="modes" aria-labelledby="modes-title">
        <h2 id="modes-title" className="section-title">Choose your booth</h2>

        <article className="mode mode-solo">
          <div>
            <h3>Real-Time Photobooth</h3>
            <p className="mode-line">Your camera, your moment, your memories.</p>
            <Link to="/real-time" className="btn btn-cream">Open Real-Time</Link>
          </div>
          <ul>
            <li><Camera size={18} /> Use your live camera</li>
            <li><Upload size={18} /> Upload a photo instead</li>
            <li><Heart size={18} /> Choose a template, then shoot</li>
          </ul>
        </article>

        <article className="mode mode-ldr">
          <ul>
            <li><Link2 size={18} /> Create or join a room by link</li>
            <li><Video size={18} /> Live video with each other</li>
            <li><Users size={18} /> Shared countdown, one shared strip</li>
          </ul>
          <div>
            <h3>LDR Photobooth</h3>
            <p className="mode-line">Different places, one beautiful memory.</p>
            <Link to="/ldr" className="btn btn-cream">Open LDR Booth</Link>
          </div>
        </article>
      </section>

      <section className="featured" aria-labelledby="feat-title">
        <div className="featured-head">
          <h2 id="feat-title" className="section-title">Featured templates</h2>
          <Link to="/templates" className="text-link">See all templates</Link>
        </div>
        <div className="strip-row">
          {featuredTemplates.map((t) => (
            <Link key={t.id} to="/templates" className="strip-card">
              <TemplateCanvas template={t} count={3} scale={0.3} />
              <span>{t.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="how" aria-labelledby="how-title">
        <h2 id="how-title" className="section-title">How it works</h2>
        <ol>
          {steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </section>

      <section className="about-band">
        <h2 className="section-title">About YountBooth</h2>
        <p className="lead">
          YountBooth is a small photobooth that lives in your browser. Photos stay on your device unless you choose to save them.
        </p>
        <Link to="/about" className="text-link">Read more</Link>
      </section>

      <section id="donation" className="donation" aria-labelledby="donation-title">
        <div className="donation-card">
          <div className="donation-copy">
            <span className="donation-kicker">Dukung YountBooth</span>
            <h2 id="donation-title" className="section-title">A little kindness goes a long way</h2>
            <p className="lead">YountBooth dibuat untuk menyimpan momen kecil yang berarti. Kalau YountBooth pernah membuat harimu sedikit lebih hangat, dukungan tulusmu akan sangat berarti.</p>
            <div className="donation-options" aria-label="Choose donation amount">
              {[1000, 5000, 10000, 25000].map((amount) => (
                <button
                  key={amount}
                  type="button"
                  className={`donation-option ${donation === amount ? 'active' : ''}`}
                  onClick={() => {
                    setDonation(amount)
                  }}
                >Rp {amount.toLocaleString('id-ID')}</button>
              ))}
            </div>
            <p className="donation-note">{donationMessages[donation!]}</p>
            <p className="donation-note">Tidak ada nominal yang terlalu kecil. Yang penting, diberikan dengan tulus. 🤍</p>
          </div>
          <div className="donation-qr">
            <a href="https://files.catbox.moe/zq80vu.jpg" target="_blank" rel="noopener noreferrer" aria-label="Open QRIS image in full size">
              <img src="https://files.catbox.moe/zq80vu.jpg" alt="QRIS donation YountBooth" />
            </a>
            <button type="button" className="donation-download" onClick={() => void downloadQris()}>Download QRIS</button>
            <span>Pindai atau unduh QRIS untuk mendukung YountBooth</span>
          </div>
        </div>
      </section>
    </>
  )
}
