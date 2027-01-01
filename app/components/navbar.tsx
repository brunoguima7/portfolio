"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import MenuIcon from "./icons/menuicon"

const links = [
    { id: "inicio", label: "Início" },
    { id: "portfolio", label: "Experiência" },
    { id: "about", label: "Sobre mim" },
]

// O painel expande como um retângulo a partir do canto do ícone e encolhe de volta.
const panelEase = [0.32, 0.72, 0, 1]

export default function Navbar() {
    const pathname = usePathname()
    const reduceMotion = useReducedMotion()
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [hovered, setHovered] = useState<string | null>(null)
    const [activeSection, setActiveSection] = useState<string | null>(null)
    const menuButton = useRef<HTMLButtonElement>(null)
    const panel = useRef<HTMLElement>(null)

    // Marca no menu a seção que está no meio da tela.
    useEffect(() => {
        setActiveSection(null)
        const visible = new Set<string>()
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(({ target, isIntersecting }) => isIntersecting ? visible.add(target.id) : visible.delete(target.id))
            // "O que faço" vem logo abaixo da abertura e conta como início.
            const current = Array.from(visible).pop() ?? null
            setActiveSection(current === "atuacao" ? "inicio" : current)
        }, { rootMargin: "-45% 0px -50% 0px" })
        ;["atuacao", ...links.map(({ id }) => id)].forEach((id) => {
            const section = document.getElementById(id)
            if (section) observer.observe(section)
        })
        return () => observer.disconnect()
    }, [pathname])

    // Painel aberto: trava a rolagem, fecha com Esc e mantém o foco dentro do menu.
    useEffect(() => {
        if (!isMenuOpen) return
        const button = menuButton.current
        const desktop = window.matchMedia("(min-width: 768px)")
        const close = () => setIsMenuOpen(false)
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                close()
                button?.focus()
            }
            if (event.key !== "Tab" || !button || !panel.current) return
            const items: HTMLElement[] = [button, ...Array.from(panel.current.querySelectorAll<HTMLElement>("a"))]
            const index = items.indexOf(document.activeElement as HTMLElement)
            event.preventDefault()
            items[(index + (event.shiftKey ? -1 : 1) + items.length) % items.length].focus()
        }
        document.body.style.overflow = "hidden"
        document.addEventListener("keydown", onKeyDown)
        desktop.addEventListener("change", close)
        return () => {
            document.body.style.overflow = ""
            document.removeEventListener("keydown", onKeyDown)
            desktop.removeEventListener("change", close)
        }
    }, [isMenuOpen])

    // O destaque acompanha o mouse e volta para a seção atual.
    const highlighted = hovered ?? activeSection
    const contactStyle = "button-gradient rounded-lg text-center text-lg"

    return (
        <>
            <header className="fixed top-0 z-50 flex h-[4.6rem] w-full items-center justify-between px-5 drop-shadow-md bg-[linear-gradient(90deg,rgb(0,0,22)_0%,rgb(1,3,42)_60%,rgb(2,10,82)_100%)]">
                <Link href="/" onClick={() => setIsMenuOpen(false)} className="transition-opacity hover:opacity-75">
                    <Image src="/favicon.ico" alt="Logotipo com as iniciais de Bruno Guimarães." width="50" height="50" unoptimized />
                </Link>

                <nav aria-label="Principal" className="hidden items-center gap-3 md:flex" onMouseLeave={() => setHovered(null)}>
                    {links.map(({ id, label }) => (
                        <Link key={id} href={`/#${id}`} onMouseEnter={() => setHovered(id)} aria-current={activeSection === id ? "location" : undefined} className="relative rounded-lg px-4 py-1.5 text-center">
                            {highlighted === id && <motion.span layoutId="nav-highlight" className="absolute inset-0 rounded-lg bg-blue-800/50" transition={{ type: "spring", stiffness: 300, damping: 30 }} />}
                            <span className="relative">{label}</span>
                        </Link>
                    ))}
                    <Link href="/contact" onMouseEnter={() => setHovered(null)} aria-current={pathname === "/contact" ? "page" : undefined} className={`ml-4 mr-12 w-32 px-4 py-1 transition-transform duration-300 hover:scale-105 ${contactStyle}`}>Contato</Link>
                </nav>
            </header>

            <AnimatePresence>
                {isMenuOpen && (
                    <motion.div key="overlay" aria-hidden="true" className="fixed inset-0 z-[60] bg-black/70 md:hidden" onClick={() => setIsMenuOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} />
                )}
                {isMenuOpen && (
                    <motion.nav key="panel" ref={panel} id="mobile-navigation" aria-label="Menu" className="fixed inset-y-0 right-0 z-[70] w-72 max-w-[80vw] origin-top-right rounded-l-2xl bg-[linear-gradient(160deg,rgb(2,5,40)_0%,rgb(5,11,72)_100%)] px-5 pb-10 pt-28 will-change-transform md:hidden" initial={{ transform: "scale(0)" }} animate={{ transform: "scale(1)" }} exit={{ transform: "scale(0)" }} transition={{ duration: reduceMotion ? 0 : 0.45, ease: panelEase }}>
                        <motion.div className="flex flex-col gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.25, delay: 0.15 } }} exit={{ opacity: 0, transition: { duration: 0.08 } }}>
                            {links.map(({ id, label }) => (
                                <Link key={id} href={`/#${id}`} onClick={() => setIsMenuOpen(false)} aria-current={activeSection === id ? "location" : undefined} className={`block rounded-lg px-4 py-3 text-lg transition-colors active:bg-blue-900/50 ${activeSection === id ? "bg-blue-900/50 text-white" : "text-blue-200"}`}>{label}</Link>
                            ))}
                            <Link href="/contact" onClick={() => setIsMenuOpen(false)} className={`mt-4 block px-4 py-2 ${contactStyle}`}>Contato</Link>
                        </motion.div>
                    </motion.nav>
                )}
            </AnimatePresence>

            {/* Fica fora da barra para continuar visível acima do painel. */}
            <button ref={menuButton} type="button" className="fixed right-5 top-[1.05rem] z-[80] rounded-md md:hidden" onClick={() => setIsMenuOpen((open) => !open)} aria-expanded={isMenuOpen} aria-controls="mobile-navigation">
                <span className="sr-only">{isMenuOpen ? "Fechar menu" : "Abrir menu"}</span>
                <MenuIcon className="h-10 w-10 fill-white" />
            </button>
        </>
    )
}
