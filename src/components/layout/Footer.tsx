import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer">
      <div>
        <p className="footer-logo">YountBooth</p>
        <p className="muted-light">Little Moments, Forever Memories.</p>
      </div>
      <nav aria-label="Footer">
        <Link to="/real-time">Real-Time</Link>
        <Link to="/ldr">LDR Booth</Link>
        <Link to="/templates">Templates</Link>
        <Link to="/gallery">My Gallery</Link>
        <Link to="/#donation">Donate</Link>
        <Link to="/about">About</Link>
      </nav>
      <p className="muted-light small">© {new Date().getFullYear()} YountBooth · Created by IbnuStudio</p>
    </footer>
  )
}
