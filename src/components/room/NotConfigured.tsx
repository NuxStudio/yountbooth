import { Link } from 'react-router-dom'

export default function NotConfigured({ what }: { what: string }) {
  return (
    <section className="page-narrow">
      <h1 className="display">{what}</h1>
      <p className="lead">This feature needs the online backend, which is not set up on this copy of YountBooth yet.</p>
      <ol className="steps">
        <li>Create a Supabase project and run <code>supabase/migrations/0001_init.sql</code>.</li>
        <li>Copy <code>.env.example</code> to <code>.env</code> and fill in <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>.</li>
        <li>Restart <code>npm run dev</code>.</li>
      </ol>
      <p className="muted">Full steps are in DEPLOYMENT.md. The Real-Time booth and editor keep working without a backend.</p>
      <Link to="/real-time" className="btn btn-ghost">Open Real-Time Booth</Link>
    </section>
  )
}
