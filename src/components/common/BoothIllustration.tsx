import { motion, useReducedMotion } from 'framer-motion'

/** Mesin photobooth vintage. Satu momen animasi: strip foto keluar dari slot saat halaman dibuka. */
export default function BoothIllustration() {
  const reduce = useReducedMotion()
  return (
    <div className="booth" role="img" aria-label="Illustration of a vintage photobooth printing a photo strip">
      <svg viewBox="0 0 320 440" xmlns="http://www.w3.org/2000/svg">
        <rect x="30" y="20" width="260" height="400" rx="22" fill="#481812" />
        <rect x="30" y="20" width="260" height="400" rx="22" fill="none" stroke="#350F0C" strokeWidth="6" />
        <rect x="52" y="40" width="216" height="46" rx="10" fill="#F6E7C8" />
        <text x="160" y="71" textAnchor="middle" fontFamily="Playfair Display, serif" fontWeight="800" fontSize="22" fill="#481812">YOUNTBOOTH</text>
        <rect x="58" y="104" width="204" height="196" rx="12" fill="#350F0C" />
        <path d="M70 112h90v180H70z" fill="#C9213A" />
        <path d="M160 112h90v180h-90z" fill="#a81a30" />
        <path d="M100 112q8 80-6 180M130 112q6 80-2 180M190 112q-6 80 2 180M220 112q-8 80 6 180" stroke="#350F0C" strokeOpacity=".35" strokeWidth="3" fill="none" />
        <rect x="140" y="112" width="40" height="180" fill="#350F0C" opacity=".0" />
        <circle cx="160" cy="330" r="16" fill="#F6E7C8" />
        <circle cx="160" cy="330" r="9" fill="#C9213A" />
        <rect x="96" y="360" width="128" height="14" rx="7" fill="#350F0C" />
        <circle cx="62" cy="330" r="5" fill="#E8B9BE" />
        <circle cx="258" cy="330" r="5" fill="#E8B9BE" />
        <rect x="50" y="420" width="20" height="14" rx="3" fill="#350F0C" />
        <rect x="250" y="420" width="20" height="14" rx="3" fill="#350F0C" />
      </svg>
      <motion.div
        className="booth-strip"
        initial={reduce ? false : { y: -150, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1.1, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
      >
        <i /><i /><i /><i />
      </motion.div>
    </div>
  )
}
