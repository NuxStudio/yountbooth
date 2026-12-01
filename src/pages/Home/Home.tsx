import { Link } from 'react-router-dom'
import { Camera, Heart, Link2, Upload, Users, Video } from 'lucide-react'
import BoothIllustration from '@/components/common/BoothIllustration'
import TemplateCanvas from '@/components/templates/TemplateCanvas'
import { getTemplate } from '@/templates'
import type { TemplateConfig } from '@/types/template'

const featuredIds = ['seoul-diary', 'cherry-crush', 'old-cinema', 'two-hearts']
const featuredTemplates = featuredIds.map(getTemplate).filter((t): t is TemplateConfig => Boolean(t))

const steps = [
  'Pick Real-Time or LDR and allow your camera.',
  'Choose a strip template, shots, and countdown.',
  'Smile. The booth counts down and takes the photos.',
  'Edit the strip, then download it as PNG or JPG.',
]

export default function Home() {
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
    </>
  )
}
