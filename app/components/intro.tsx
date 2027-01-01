"use client"

import { useEffect, useRef } from "react"
import { createScene, END, FORMED, LAND, REVEAL, TRACE, TRACED } from "./intro-scene"

// Logotipo em vetor, no mesmo enquadramento do favicon usado na barra (157 x 157).
const SIZE = 157
// Quantas luzes desenham cada uma das duas peças.
const SEGMENTS = 7
const pieces = [
    "M41 74.1V28.7H87.4A28.5 28.5 0 0 1 87.4 85.8H74.8L67.1 69.1H87A11 11 0 0 0 87 47.1H59.1V74.1Z",
    "M41 81.5V127.6H87.4A28.5 28.5 0 0 0 112.2 84.8Q105.5 90.6 96.9 92.9A11 11 0 0 1 86.5 109.6H59.1V81.5Z",
]

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const progress = (time: number, from: number, to: number) => clamp((time - from) / (to - from))
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeSoft = (t: number) => (1 - Math.cos(Math.PI * t)) / 2

// Luzes do fundo: tempo, posição na tela (0 a 1), tamanho e intensidade.
// Apagam antes de o logotipo se formar: ele aparece sobre um fundo liso.
const moods = [
    [[0, 0.5, 0.5, 0.3, 0], [700, 0.45, 0.4, 0.5, 0.45], [2200, 0.75, 0.5, 1, 0.8], [3600, 0.25, 0.8, 1, 0.6], [4700, 0.6, 0.5, 0.9, 0.45], [5600, 0.5, 0.5, 0.8, 0]],
    [[0, 0.9, 1, 0.6, 0], [2000, 0.9, 0.9, 0.8, 0], [3000, 0.2, 0.1, 1, 0.5], [4200, 0.9, 0.2, 1, 0.5], [5400, 0.6, 0.5, 0.9, 0]],
]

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
        const lights = Array.from(backdrop.children) as HTMLElement[]
        const outlines = Array.from(mark.querySelectorAll<SVGPathElement>("[data-outline]"))
        const fill = mark.querySelector<SVGGElement>("[data-fill]")!

        const width = window.innerWidth
        const height = window.innerHeight
        const ratio = Math.min(window.devicePixelRatio || 1, 2)
        surface.width = width * ratio
        surface.height = height * ratio
        const scene = createScene(context, width, height, ratio, outlines.flatMap((outline) => {
            const total = outline.getTotalLength()
            return Array.from({ length: SEGMENTS }, (_, segment) => Array.from({ length: 25 }, (_, step): [number, number] => {
                const point = outline.getPointAtLength(((segment + step / 24) / SEGMENTS) * total)
                return [point.x / SIZE, point.y / SIZE]
            }))
        }))
        const { size, left, top } = scene
        mark.style.width = mark.style.height = `${size}px`

        // O fundo começa quase preto e muda de luz e de cor a cada etapa.
        const drawLights = (time: number) => {
            moods.forEach((mood, index) => {
                let step = 0
                while (step < mood.length - 2 && time > mood[step + 1][0]) step++
                const amount = easeSoft(progress(time, mood[step][0], mood[step + 1][0]))
                const [x, y, scale, opacity] = [1, 2, 3, 4].map((key) => mood[step][key] + (mood[step + 1][key] - mood[step][key]) * amount)
                lights[index].style.transform = `translate3d(${x * width}px, ${y * height}px, 0) scale(${scale})`
                lights[index].style.opacity = String(opacity)
            })
        }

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

        const tick = (now: number) => {
            if (!start) start = now
            const time = now - start

            drawLights(time)
            if (time < REVEAL) scene.draw(time)
            else surface.style.opacity = "0"

            // Cada luz deixa pronto o trecho que percorreu; depois o traço engrossa e clareia até preencher a peça.
            const drawn = progress(time, TRACE, TRACED)
            const filled = easeSoft(progress(time, TRACED - 60, FORMED))
            outlines.forEach((outline) => {
                outline.style.strokeDasharray = `${drawn} ${1 - drawn}`
                outline.style.strokeWidth = String(2.6 + 18 * filled)
                outline.style.opacity = drawn > 0 ? "1" : "0"
            })
            fill.style.opacity = time >= FORMED ? "1" : "0"

            // Depois de formado, o logotipo voa até o lugar dele na barra.
            const flight = easeInOut(progress(time, REVEAL, LAND))
            const target = document.querySelector("header img")?.getBoundingClientRect()
            const currentScale = 1 + ((target ? target.width / size : 0) - 1) * flight
            mark.style.transform = `translate(${left + ((target?.left ?? left) - left) * flight}px, ${top + ((target?.top ?? top) - top) * flight}px) scale(${currentScale})`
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
            if (elapsed < REVEAL) start -= REVEAL - elapsed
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
            <div ref={background} className="intro-background">
                <div />
                <div />
            </div>
            <canvas ref={canvas} className="absolute inset-0 h-full w-full mix-blend-screen" />
            <svg ref={logo} viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute left-0 top-0 origin-top-left overflow-visible will-change-transform">
                <g data-fill fill="#fff" opacity="0">
                    {pieces.map((piece) => <path key={piece} d={piece} />)}
                </g>
                {pieces.map((piece, index) => <clipPath key={piece} id={`intro-piece-${index}`}><path d={piece} /></clipPath>)}
                {pieces.map((piece, index) => <path key={piece} data-outline d={piece} pathLength={SEGMENTS} clipPath={`url(#intro-piece-${index})`} fill="none" stroke="#fff" opacity="0" />)}
            </svg>
            <span className="intro-skip">Toque para pular</span>
        </div>
    )
}
