"use client"

import { useEffect, useRef } from "react"

// Logotipo em vetor, no mesmo enquadramento do favicon usado na barra (157 x 157).
const SIZE = 157
const pieces = [
    "M41 74.1V28.7H87.4A28.5 28.5 0 0 1 87.4 85.8H74.8L67.1 69.1H87A11 11 0 0 0 87 47.1H59.1V74.1Z",
    "M41 81.5H59.1V109.6H86.5A11 11 0 0 0 96.9 92.9Q105.5 90.6 112.2 84.8A28.5 28.5 0 0 1 87.4 127.6H41Z",
]

// Faixas de luz no mesmo degradê dos botões: azul na cauda (blue-600), ciano na ponta (sky-400).
const TAIL = 340
const STEPS = 9

// Linha do tempo, em milissegundos.
const GATHER = 1500
const BURST = 1700
const REVEAL = 1800
const LAND = 2550
const END = 3300

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const progress = (time: number, from: number, to: number) => clamp((time - from) / (to - from))
const easeSoft = (t: number) => (1 - Math.cos(Math.PI * t)) / 2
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
        context.lineJoin = "round"

        const size = Math.min(width * 0.85, height * 0.6, 420)
        const scale = size / SIZE
        const left = (width - size) / 2
        const top = (height - size) / 2
        mark.style.width = mark.style.height = `${size}px`

        // Cada faixa vem de fora, em curva, e termina em um ponto sorteado dentro do logotipo.
        const shapes = pieces.map((piece) => new Path2D(piece))
        const probe = document.createElement("canvas").getContext("2d")!
        const reach = Math.hypot(width, height) / 2
        const total = width < 768 ? 170 : 320
        const ribbons = Array.from({ length: total }, (_, index) => {
            let x = 0
            let y = 0
            do {
                x = 41 + Math.random() * 75
                y = 28 + Math.random() * 100
            } while (!shapes.some((shape) => probe.isPointInPath(shape, x, y)))
            return {
                x: (x - SIZE / 2) * scale,
                y: (y - SIZE / 2) * scale,
                // Ângulos distribuídos por igual, para o desenho ficar limpo e equilibrado.
                angle: ((index + Math.random() * 0.6) / total) * Math.PI * 2,
                distance: reach * (0.35 + Math.random() * 0.8),
                spin: 1.7 + Math.random() * 0.5,
                // Negativo: a faixa já está em movimento quando a tela aparece.
                delay: Math.random() * 500 - 400,
                exit: Math.atan2(y - SIZE / 2, x - SIZE / 2) + (Math.random() - 0.5) * 0.5,
                push: reach * (0.45 + Math.random() * 0.5),
                width: 1.2 + Math.random() * 1.8,
                opacity: 0.55 + Math.random() * 0.45,
            }
        })

        let frame = 0
        let start = 0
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

        const position = (ribbon: typeof ribbons[number], time: number) => {
            const arrival = easeSoft(progress(time, ribbon.delay, GATHER))
            const away = (1 - arrival) * ribbon.distance
            const angle = ribbon.angle + ribbon.spin * (1 - arrival)
            const spread = 1 - Math.pow(1 - progress(time, BURST, BURST + 1300), 2)
            const exit = ribbon.exit - 0.7 * spread
            return [
                width / 2 + Math.cos(angle) * away + ribbon.x * arrival + Math.cos(exit) * ribbon.push * spread,
                height / 2 + Math.sin(angle) * away + ribbon.y * arrival + Math.sin(exit) * ribbon.push * spread,
            ]
        }

        const drawRibbons = (time: number) => {
            context.clearRect(0, 0, width, height)
            const fade = progress(time, 0, 300) * (1 - easeSoft(progress(time, BURST, BURST + 1000)))
            for (const ribbon of ribbons) {
                const [tailX, tailY] = position(ribbon, time - TAIL)
                const [headX, headY] = position(ribbon, time)
                if (Math.hypot(headX - tailX, headY - tailY) < 1) continue
                const gradient = context.createLinearGradient(tailX, tailY, headX, headY)
                gradient.addColorStop(0, "rgba(37, 99, 235, 0)")
                gradient.addColorStop(0.5, "rgba(37, 99, 235, 0.75)")
                gradient.addColorStop(1, "rgba(56, 189, 248, 1)")
                context.globalAlpha = fade * ribbon.opacity
                context.strokeStyle = gradient
                context.lineWidth = ribbon.width
                context.beginPath()
                context.moveTo(tailX, tailY)
                for (let step = 1; step <= STEPS; step++) {
                    const [x, y] = position(ribbon, time - TAIL * (1 - step / STEPS))
                    context.lineTo(x, y)
                }
                context.stroke()
            }
        }

        const tick = (now: number) => {
            if (!start) start = now
            const time = now - start

            if (time < BURST + 1000) drawRibbons(time)
            else surface.style.opacity = "0"

            const drawn = easeInOut(progress(time, 650, 1550))
            outlines.forEach((outline) => {
                outline.style.strokeDashoffset = String(1 - drawn)
                outline.style.opacity = String(drawn > 0 ? 1 - progress(time, BURST, REVEAL + 300) : 0)
            })
            fill.style.opacity = String(progress(time, GATHER - 250, BURST))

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
                <defs>
                    <linearGradient id="intro-gradient" gradientUnits="userSpaceOnUse" x1="41" y1="0" x2="116" y2="0">
                        <stop stopColor="#2563eb" />
                        <stop offset="1" stopColor="#38bdf8" />
                    </linearGradient>
                </defs>
                <g data-fill fill="#fff" opacity="0">
                    {pieces.map((piece) => <path key={piece} d={piece} />)}
                </g>
                {pieces.map((piece) => <path key={piece} data-outline d={piece} pathLength={1} fill="none" stroke="url(#intro-gradient)" strokeWidth="0.9" strokeDasharray="1" strokeDashoffset="1" opacity="0" />)}
            </svg>
        </div>
    )
}
