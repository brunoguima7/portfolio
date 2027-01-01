"use client"

import { useEffect, useRef } from "react"

// Logotipo em vetor, no mesmo enquadramento do favicon usado na barra (157 x 157).
const SIZE = 157
const pieces = [
    "M41 74.1V28.7H87.4A28.5 28.5 0 0 1 87.4 85.8H74.8L67.1 69.1H87A11 11 0 0 0 87 47.1H59.1V74.1Z",
    "M41 81.5H59.1V109.6H86.5A11 11 0 0 0 96.9 92.9Q105.5 90.6 112.2 84.8A28.5 28.5 0 0 1 87.4 127.6H41Z",
]
const colors = ["#67e8f9", "#38bdf8", "#60a5fa", "#ffffff"]

// Linha do tempo, em milissegundos.
const GATHER = 1250
const BURST = 1500
const REVEAL = 1650
const LAND = 2350
const END = 3100

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const progress = (time: number, from: number, to: number) => clamp((time - from) / (to - from))
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

// Roda antes da primeira pintura: só na página inicial, uma vez por aba, e nunca com "reduzir movimento".
// Se a página não carregar o restante do código, a abertura é retirada sozinha.
export const introScript = `try{var d=document.documentElement;if(location.pathname==="/"&&!location.hash&&!sessionStorage.getItem("intro")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="wait";setTimeout(function(){if(d.dataset.intro==="wait")delete d.dataset.intro},4000)}}catch(e){}`

export default function Intro() {
    const background = useRef<HTMLDivElement>(null)
    const canvas = useRef<HTMLCanvasElement>(null)
    const logo = useRef<SVGSVGElement>(null)

    useEffect(() => {
        const root = document.documentElement
        const context = canvas.current?.getContext("2d")
        if (!root.dataset.intro) return
        if (!context || !canvas.current || !logo.current || !background.current) {
            delete root.dataset.intro
            return
        }
        root.dataset.intro = "play"

        const surface = canvas.current
        const mark = logo.current
        const backdrop = background.current
        const outlines = Array.from(mark.querySelectorAll<SVGPathElement>("[data-outline]"))
        const fill = mark.querySelector<SVGGElement>("[data-fill]")!

        const width = window.innerWidth
        const height = window.innerHeight
        const ratio = Math.min(window.devicePixelRatio || 1, 2)
        surface.width = width * ratio
        surface.height = height * ratio
        context.scale(ratio, ratio)
        context.lineCap = "round"

        const size = Math.min(width * 0.85, height * 0.6, 420)
        const scale = size / SIZE
        const left = (width - size) / 2
        const top = (height - size) / 2
        mark.style.width = mark.style.height = `${size}px`

        // Sorteia pontos dentro do desenho do logotipo; cada partícula vem de fora e encaixa em um deles.
        const shapes = pieces.map((piece) => new Path2D(piece))
        const probe = document.createElement("canvas").getContext("2d")!
        const reach = Math.hypot(width, height) / 2
        const particles = Array.from({ length: width < 768 ? 700 : 1400 }, () => {
            let x = 0
            let y = 0
            do {
                x = 41 + Math.random() * 75
                y = 28 + Math.random() * 100
            } while (!shapes.some((shape) => probe.isPointInPath(shape, x, y)))
            const angle = Math.random() * Math.PI * 2
            const push = 120 + Math.random() * 620
            return {
                x: (x - SIZE / 2) * scale,
                y: (y - SIZE / 2) * scale,
                angle,
                distance: reach * (0.25 + Math.random() * 0.85),
                spin: 1.1 + Math.random() * 1.3,
                delay: Math.random() * 380,
                pushX: Math.cos(angle) * push,
                pushY: Math.sin(angle) * push,
                size: 1 + Math.random() * 1.8,
                lastX: NaN,
                lastY: NaN,
                color: colors[Math.floor(Math.random() * colors.length)],
            }
        })

        let frame = 0
        let start = 0
        let previous = 0
        let skipped = false

        const finish = () => {
            cancelAnimationFrame(frame)
            try {
                sessionStorage.setItem("intro", "1")
            } catch {
                // Armazenamento bloqueado: a abertura só volta a tocar na próxima visita.
            }
            delete root.dataset.intro
        }

        const drawParticles = (time: number, delta: number) => {
            // Apaga aos poucos para deixar o rastro.
            context.globalCompositeOperation = "destination-out"
            context.globalAlpha = 1 - Math.exp(-delta / 70)
            context.fillRect(0, 0, width, height)
            context.globalCompositeOperation = "lighter"
            const burst = progress(time, BURST, BURST + 800)
            const spread = 1 - Math.pow(1 - burst, 3)
            for (const particle of particles) {
                const arrival = easeInOut(progress(time, particle.delay, GATHER))
                const away = 1 - arrival
                const angle = particle.angle + particle.spin * away
                const x = width / 2 + Math.cos(angle) * particle.distance * away + particle.x * arrival + particle.pushX * spread
                const y = height / 2 + Math.sin(angle) * particle.distance * away + particle.y * arrival + particle.pushY * spread
                context.globalAlpha = progress(time, 0, 250) * (0.75 + 0.2 * arrival) * (1 - burst)
                // Um traço entre a posição anterior e a atual: quanto mais rápida, mais comprido o rastro.
                context.strokeStyle = particle.color
                context.lineWidth = particle.size
                context.beginPath()
                context.moveTo(Number.isNaN(particle.lastX) ? x : particle.lastX, Number.isNaN(particle.lastY) ? y : particle.lastY)
                context.lineTo(x + 0.01, y)
                context.stroke()
                particle.lastX = x
                particle.lastY = y
            }
        }

        const tick = (now: number) => {
            if (!start) start = previous = now
            const time = now - start
            const delta = now - previous
            previous = now

            if (time < BURST + 850) drawParticles(time, delta)
            else surface.style.opacity = "0"

            const drawn = easeInOut(progress(time, 450, 1350))
            outlines.forEach((outline) => {
                outline.style.strokeDashoffset = String(1 - drawn)
                outline.style.opacity = String(drawn > 0 ? 1 - progress(time, BURST, REVEAL + 300) : 0)
            })
            fill.style.opacity = String(progress(time, GATHER - 50, BURST))

            // Depois de formado, o logotipo voa até o lugar dele na barra.
            const flight = easeInOut(progress(time, REVEAL - 50, LAND))
            const target = document.querySelector("header img")?.getBoundingClientRect()
            const pulse = 1 + 0.05 * Math.sin(Math.PI * progress(time, GATHER, REVEAL))
            const endScale = target ? target.width / size : 0
            const currentScale = pulse + (endScale - pulse) * flight
            const x = left - ((pulse - 1) * size) / 2
            const y = top - ((pulse - 1) * size) / 2
            mark.style.transform = `translate(${x + ((target?.left ?? left) - x) * flight}px, ${y + ((target?.top ?? top) - y) * flight}px) scale(${currentScale})`
            backdrop.style.opacity = String(1 - easeInOut(progress(time, REVEAL, LAND)))

            if (time >= REVEAL && root.dataset.intro === "play") root.dataset.intro = "reveal"
            if (time >= LAND && root.dataset.intro === "reveal") root.dataset.intro = "landed"
            if (time >= END) return finish()
            frame = requestAnimationFrame(tick)
        }

        // Quem não quer esperar: qualquer clique, tecla ou rolagem pula direto para a revelação do site.
        const skip = () => {
            if (skipped || !start) return
            skipped = true
            const elapsed = performance.now() - start
            if (elapsed < REVEAL - 50) start -= REVEAL - 50 - elapsed
        }
        const events = ["pointerdown", "keydown", "wheel", "touchmove"]
        events.forEach((event) => window.addEventListener(event, skip, { passive: true }))
        window.addEventListener("resize", finish)
        frame = requestAnimationFrame(tick)

        return () => {
            cancelAnimationFrame(frame)
            events.forEach((event) => window.removeEventListener(event, skip))
            window.removeEventListener("resize", finish)
        }
    }, [])

    return (
        <div aria-hidden="true" className="intro">
            <div ref={background} className="intro-background" />
            <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
            <svg ref={logo} viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute left-0 top-0 origin-top-left overflow-visible will-change-transform">
                <g data-fill fill="#fff" opacity="0">
                    {pieces.map((piece) => <path key={piece} d={piece} />)}
                </g>
                {pieces.map((piece) => <path key={piece} data-outline d={piece} pathLength={1} fill="none" stroke="#67e8f9" strokeWidth="0.9" strokeDasharray="1" strokeDashoffset="1" opacity="0" />)}
            </svg>
        </div>
    )
}
