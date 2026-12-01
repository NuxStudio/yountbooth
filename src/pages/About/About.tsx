import { Link } from 'react-router-dom'

export default function About() {
  return (
    <section className="page-narrow">
      <h1 className="display">About YountBooth</h1>
      <p className="tagline">Little Moments, Forever Memories.</p>
      <p className="lead">YountBooth is an online photobooth. Take photos with your own camera, dress up the strip, or step into the same booth with someone far away.</p>
      <h2 className="section-title">How your photos are handled</h2>
      <ul className="plain">
        <li><strong>Real-Time booth:</strong> photos are made and edited in your browser. They are not uploaded anywhere.</li>
        <li><strong>LDR rooms:</strong> your camera is shared live with the people in the room. The photos taken are stored privately, visible only to the room, and deleted when the room expires (after 6 hours).</li>
        <li><strong>My Gallery:</strong> only if you sign in and press Save. Your strips are private to your account and you can delete them any time.</li>
      </ul>
      <div className="btn-row">
        <Link to="/real-time" className="btn btn-primary">Start Your Booth</Link>
        <Link to="/templates" className="btn btn-ghost">Explore Templates</Link>
      </div>
      <p className="muted"><strong>Created by:</strong> IbnuStudio</p>
    </section>
  )
}
