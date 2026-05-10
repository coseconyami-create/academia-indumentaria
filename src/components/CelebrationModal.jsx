import { useEffect, useState } from 'react'

const MILESTONE_DATA = {
  1:   { emoji: '🧵', title: '¡Primer proyecto!',       msg: '¡Arrancaste! El viaje de mil proyectos empieza con uno solo.' },
  5:   { emoji: '⭐', title: '¡5 proyectos!',            msg: 'Ya sos una costurera en movimiento. ¡Seguí así!' },
  10:  { emoji: '🎯', title: '¡10 proyectos!',           msg: '¡Dos dígitos! Tu colección está creciendo.' },
  25:  { emoji: '🏅', title: '¡Un cuarto del camino!',  msg: '25 proyectos terminados. ¡Estás volando!' },
  50:  { emoji: '🥈', title: '¡La mitad del camino!',   msg: '50 proyectos. Estás justo en la mitad. ¡No parés!' },
  75:  { emoji: '🥇', title: '¡Casi en la cima!',       msg: '75 proyectos. El final está más cerca que el principio.' },
  100: { emoji: '👑', title: '¡La academia completa!',  msg: '¡INCREÍBLE! Completaste todos los proyectos. Sos una experta.' },
}

const COLORS = ['#be123c', '#f43f5e', '#fb7185', '#fda4af', '#fecdd3', '#fff1f2']

function Confetti() {
  const pieces = Array.from({ length: 30 })
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {pieces.map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: `${Math.random() * 100}%`,
            top: '-10px',
            width: `${6 + Math.random() * 8}px`,
            height: `${6 + Math.random() * 8}px`,
            backgroundColor: COLORS[Math.floor(Math.random() * COLORS.length)],
            borderRadius: Math.random() > 0.5 ? '50%' : '0',
            animation: `confetti ${1.5 + Math.random() * 2}s ${Math.random() * 0.8}s ease-in forwards`,
          }}
        />
      ))}
    </div>
  )
}

export default function CelebrationModal({ count, onClose }) {
  const data = MILESTONE_DATA[count]
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setTimeout(() => setVisible(true), 50)
  }, [])

  if (!data) return null

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <Confetti />
      <div
        className={`relative bg-white rounded-3xl p-8 text-center max-w-sm w-full shadow-2xl transition-all duration-500 ${
          visible ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
        }`}
      >
        <div className="text-7xl mb-4 animate-bounce-in">{data.emoji}</div>
        <h2 className="text-2xl font-black text-brand-700 mb-2">{data.title}</h2>
        <p className="text-gray-600 text-sm leading-relaxed mb-6">{data.msg}</p>
        <div className="bg-brand-50 rounded-2xl py-3 px-4 mb-6">
          <span className="text-3xl font-black text-brand-700">{count}</span>
          <span className="text-gray-500 text-sm"> proyectos completados</span>
        </div>
        <button
          onClick={onClose}
          className="w-full py-3.5 bg-brand-700 text-white font-bold rounded-2xl text-base active:scale-95 transition-transform"
        >
          ¡Gracias! 🎉
        </button>
      </div>
    </div>
  )
}
