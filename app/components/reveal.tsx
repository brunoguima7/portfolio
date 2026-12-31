"use client"

import { motion, MotionConfig } from "framer-motion"

type RevealProps = {
    children: React.ReactNode
    className?: string
    delay?: number
}

// Entrada suave ao rolar a página. Acontece uma única vez por elemento.
export default function Reveal({ children, className, delay = 0 }: RevealProps) {
    return (
        <motion.div
            className={className}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.5, delay, ease: "easeOut" }}
        >
            {children}
        </motion.div>
    )
}

// Respeita a preferência "reduzir movimento" do sistema.
export function MotionProvider({ children }: { children: React.ReactNode }) {
    return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
