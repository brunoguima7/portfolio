"use client"

import { useForm } from 'react-hook-form';
import { sendEmail } from '@/utils';
import toast from 'react-hot-toast';
import Link from "next/link"
import Image from "next/image"
import Reveal from "./reveal"
import { FormData } from '@/lib/types'; // Importando do novo local centralizado

const reasons = [
  { title: "Oportunidades profissionais", text: "Posições em desenvolvimento, automação e implantação de sistemas. Conte sobre a vaga, a equipe e o projeto." },
  { title: "Soluções para sua empresa", text: "Software sob medida e automação de processos com a Synora. Conte como a operação funciona hoje e o que precisa melhorar." },
];

const contacts = [
  { label: "E-mail", value: "devbrunoguimaraes@gmail.com", href: "mailto:devbrunoguimaraes@gmail.com" },
  { label: "Whatsapp", value: "+55 11 92000-2725", href: "https://wa.me/5511920002725" },
  { label: "LinkedIn", value: "bruno-guimaraes77", href: "https://www.linkedin.com/in/bruno-guimaraes77/", icon: "/images/linkedin-icon.png" },
  { label: "GitHub", value: "brunoguima7", href: "https://github.com/brunoguima7", icon: "/images/github-icon.png" },
];

export default function Form() {
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<FormData>();

  async function onSubmit(data: FormData) {
    const promise = sendEmail(data);

    toast.promise(promise, {
      loading: 'Enviando sua mensagem...',
      success: () => {
        reset(); 
        return 'Mensagem enviada com sucesso! Obrigado pelo contato.';
      },
      error: 'Algo deu errado. Por favor, tente novamente.',
    });
  }

  return (
    <main className="mx-auto max-w-6xl px-6 pb-20 pt-28 md:px-10 md:pb-28 md:pt-36">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
        {/* Apresentação */}
        <div>
          <p className="mb-3 text-sm text-cyan-300">Contato</p>
          <h1 className="text-3xl leading-tight md:text-5xl">Vamos conversar</h1>
          <p className="mt-6 leading-relaxed text-blue-100">Tem uma vaga, um projeto ou um processo que poderia funcionar melhor? Me conte o contexto pelo formulário ou fale direto comigo pelos contatos abaixo.</p>
          <div className="mt-10 space-y-6">
            {reasons.map(({ title, text }) => (
              <div key={title} className="border-t border-blue-400/30 pt-5">
                <h2 className="text-lg">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-blue-200">{text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Formulário */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col space-y-4 rounded-3xl w-full p-4 md:p-8 drop-shadow-2xl border border-blue-950"
            id="container"
          >
            {/* Honeypot field (hidden) */}
            <input
              type="text"
              {...register('honeypot')}
              className="hidden"
              aria-hidden="true"
            />

            {/* Nome */}
            <div className="flex flex-col">
              <label htmlFor="name" className="text-lg mb-1">Seu Nome</label>
              <input
                id="name"
                className="text-slate-400 rounded-md placeholder-slate-600 bg-slate-950 h-10 border-2 border-blue-900 focus:border-cyan-400 focus:outline-none px-3 transition"
                type="text"
                placeholder="Nome para contato"
                {...register('name', { required: 'Seu nome é obrigatório' })}
              />
              {errors.name && <span className="text-red-500 text-sm mt-1">{errors.name.message}</span>}
            </div>

            {/* E-mail */}
            <div className="flex flex-col">
              <label htmlFor="email" className="text-lg mb-1">E-mail</label>
              <input
                id="email"
                className={`text-slate-400 rounded-md placeholder-slate-600 bg-slate-950 h-10 border-2 ${errors.email ? 'border-red-500' : 'border-blue-900'} focus:border-cyan-400 focus:outline-none px-3 transition`}
                type="email"
                placeholder="seu@email.com"
                {...register('email', {
                  required: 'Seu e-mail é obrigatório',
                  pattern: {
                    value: /^\S+@\S+$/i,
                    message: 'Por favor, insira um e-mail válido',
                  },
                })}
              />
              {errors.email && <span className="text-red-500 text-sm mt-1">{errors.email.message}</span>}
            </div>

            {/* Mensagem */}
            <div className="flex flex-col">
              <label htmlFor="message" className="text-lg mb-1">Mensagem</label>
              <textarea
                id="message"
                className="text-slate-400 rounded-md placeholder-slate-600 bg-slate-950 h-24 border-2 border-blue-900 focus:border-cyan-400 focus:outline-none p-3 transition"
                placeholder="Conte sobre a oportunidade ou o que sua empresa precisa."
                {...register('message', { required: 'A mensagem não pode estar vazia' })}
              />
              {errors.message && <span className="text-red-500 text-sm mt-1">{errors.message.message}</span>}
            </div>
            
            {/* Botão de Envio */}
            <div className="flex justify-center pt-2">
              <button
                disabled={isSubmitting}
                className="hover:bg-blue-900 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg w-full py-2 text-center text-lg bg-[#45C0F6] shadow-lg transition"
                type="submit"
              >
                {isSubmitting ? 'Enviando...' : 'Enviar Mensagem'}
              </button>
            </div>
          </form>
      </div>

      {/* Contatos */}
      <section aria-labelledby="contacts-title" className="mt-16 md:mt-24">
        <h2 id="contacts-title" className="text-2xl">Contatos</h2>
        <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {contacts.map(({ label, value, href, icon }, index) => (
            <li key={label}>
                <Reveal delay={index * 0.08} className="border-t border-blue-400/30 pt-5">
                  <Link href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="group block">
                    <span className="flex h-6 items-center gap-3">
                      {icon && <Image src={icon} width="24" height="24" alt="" unoptimized />}
                      {label}
                    </span>
                    <span className="mt-3 block text-sm text-blue-200 transition group-hover:text-cyan-300">{value}</span>
                  </Link>
                </Reveal>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
