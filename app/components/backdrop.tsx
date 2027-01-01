"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"

// Fundo único do site: luzes grandes que mudam de lugar a cada seção, e uma luz que acompanha o mouse.
// As posições de cada cena ficam em globals.css; a seção escolhe a dela com data-scene.
export default function Backdrop() {
    const pathname = usePathname()
    const backdrop = useRef<HTMLDivElement>(null)
    const pointer = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const element = backdrop.current
        if (!element) return
        element.dataset.scene = pathname === "/" ? "inicio" : "contato"
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(({ target, isIntersecting }) => {
                if (isIntersecting) element.dataset.scene = (target as HTMLElement).dataset.scene
            })
        }, { rootMargin: "-45% 0px -50% 0px" })
        document.querySelectorAll("main [data-scene]").forEach((section) => observer.observe(section))
        return () => observer.disconnect()
    }, [pathname])

    useEffect(() => {
        const light = pointer.current
        if (!light || !matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return
        let frame = 0
        let previous = 0
        let x = window.innerWidth / 2
        let y = window.innerHeight / 2
        let targetX = x
        let targetY = y

        // Persegue o mouse com atraso e para de calcular quando chega nele.
        const follow = (now: number) => {
            const pace = 1 - Math.exp(-Math.min(now - previous, 50) / 180)
            previous = now
            x += (targetX - x) * pace
            y += (targetY - y) * pace
            light.style.transform = `translate3d(${x}px, ${y}px, 0)`
            frame = Math.hypot(targetX - x, targetY - y) > 0.5 ? requestAnimationFrame(follow) : 0
        }
        const move = (event: PointerEvent) => {
            targetX = event.clientX
            targetY = event.clientY
            light.style.opacity = "0.5"
            if (!frame) {
                previous = performance.now()
                frame = requestAnimationFrame(follow)
            }
        }
        const leave = () => { light.style.opacity = "0" }
        window.addEventListener("pointermove", move, { passive: true })
        document.documentElement.addEventListener("pointerleave", leave)
        return () => {
            cancelAnimationFrame(frame)
            window.removeEventListener("pointermove", move)
            document.documentElement.removeEventListener("pointerleave", leave)
        }
    }, [])

    return (
        <div ref={backdrop} aria-hidden="true" data-scene="inicio" className="backdrop">
            <div className="backdrop-light backdrop-main"><span /></div>
            <div className="backdrop-light backdrop-second"><span /></div>
            <div ref={pointer} className="backdrop-pointer" />
            <div className="backdrop-grain" />
        </div>
    )
}
