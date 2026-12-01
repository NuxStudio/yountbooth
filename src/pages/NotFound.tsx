import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="page-narrow">
      <h1 className="display">Page not found</h1>
      <p className="lead">Alamat ini tidak ada di YountBooth.</p>
      <Link to="/" className="btn btn-primary">Back to home</Link>
    </section>
  )
}
