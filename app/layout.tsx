
import './globals.css';
import Navbar from './components/navbar';
import Footer from './components/footer';
import Intro, { introScript } from './components/intro';
import Backdrop from './components/backdrop';
import { MotionProvider } from './components/reveal';
import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import { JetBrains_Mono } from 'next/font/google';

export const metadata: Metadata = {
    title: 'Bruno Guimarães | Desenvolvedor Full Stack',
    description: "Desenvolvedor Full Stack e cofundador da Synora. Conheça minha experiência com React, Python, SQL e automação de processos."
};

const jetBrains = JetBrains_Mono({
    weight: '700',
    subsets: ['latin'],
});

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="pt-BR" suppressHydrationWarning className={`${jetBrains.className} motion-safe:!scroll-smooth`}>
            <body className="flex min-h-dvh flex-col">
                <script dangerouslySetInnerHTML={{ __html: introScript }} />
                <Backdrop />
                <Intro />
                <Toaster position="top-right" />
                <MotionProvider>
                    <Navbar />
                    {children}
                </MotionProvider>
                <Footer />
            </body>
        </html>
    );
}
