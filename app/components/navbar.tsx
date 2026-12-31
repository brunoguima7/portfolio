"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import MenuIcon from "./icons/menuicon"

const links = [
    { id: "atuacao", label: "Atuação" },
    { id: "portfolio", label: "Experiência" },
    { id: "about", label: "Sobre mim" },
]

// O painel expande a partir do ícone do menu e encolhe de volta para ele.
const panelClosed = "circle(0px at calc(100% - 40px) 37px)"
const panelOpen = "circle(1050px at calc(100% - 40px) 37px)"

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
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(({ target, isIntersecting }) => {
                setActiveSection((current) => isIntersecting ? target.id : current === target.id ? null : current)
            })
        }, { rootMargin: "-45% 0px -50% 0px" })
        links.forEach(({ id }) => {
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
    const contactStyle = "rounded-lg bg-gradient-to-r from-blue-600 to-sky-400 text-center text-lg shadow-lg hover:from-blue-500 hover:to-sky-300"

    return (
        <>
            <header className={`fixed top-0 z-50 flex h-[4.6rem] w-full items-center justify-between px-5 drop-shadow-md ${isMenuOpen ? "" : "bg-[linear-gradient(90deg,rgb(0,0,22)_0%,rgb(1,3,42)_60%,rgb(2,10,82)_100%)]"}`}>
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

                <button ref={menuButton} type="button" className="rounded-md transition-transform active:scale-90 md:hidden" onClick={() => setIsMenuOpen((open) => !open)} aria-expanded={isMenuOpen} aria-controls="mobile-navigation">
                    <span className="sr-only">{isMenuOpen ? "Fechar menu" : "Abrir menu"}</span>
                    <MenuIcon className="h-10 w-10 fill-white" />
                </button>
            </header>

            <AnimatePresence>
                {isMenuOpen && (
                    <motion.div key="overlay" aria-hidden="true" className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm md:hidden" onClick={() => setIsMenuOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} />
                )}
                {isMenuOpen && (
                    <motion.nav key="panel" ref={panel} id="mobile-navigation" aria-label="Menu" className="fixed inset-y-0 right-0 z-40 flex w-72 max-w-[80vw] flex-col gap-2 rounded-l-3xl bg-gradient-to-br from-[#040633] to-[#091164] px-5 pb-10 pt-28 md:hidden" initial={{ clipPath: panelClosed }} animate={{ clipPath: panelOpen, transition: { duration: reduceMotion ? 0 : 0.6, ease: "easeInOut" } }} exit={{ clipPath: panelClosed, transition: { duration: reduceMotion ? 0 : 0.45, ease: "easeInOut" } }}>
                        {links.map(({ id, label }, index) => (
                            <motion.div key={id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + index * 0.06, duration: 0.3 }}>
                                <Link href={`/#${id}`} onClick={() => setIsMenuOpen(false)} aria-current={activeSection === id ? "location" : undefined} className={`block rounded-lg px-4 py-3 text-lg transition-colors active:bg-blue-800/50 ${activeSection === id ? "bg-blue-800/50 text-white" : "text-blue-200"}`}>{label}</Link>
                            </motion.div>
                        ))}
                        <motion.div className="mt-4" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.28, duration: 0.3 }}>
                            <Link href="/contact" onClick={() => setIsMenuOpen(false)} className={`block px-4 py-2 ${contactStyle}`}>Contato</Link>
                        </motion.div>
                    </motion.nav>
                )}
            </AnimatePresence>
        </>
    )
}
