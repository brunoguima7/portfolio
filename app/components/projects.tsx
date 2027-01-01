import Reveal from "./reveal"

const featured = {
    title: "Um sistema completo para conduzir o processo de vistorias",
    summary: "Da solicitação ao encerramento: o sistema reúne em um único fluxo o registro da ocorrência, a vistoria em campo, a análise técnica, o orçamento, as aprovações e os documentos.",
    scope: "Desenvolvedor Full Stack · Synora",
    tags: ["Sistema de vistorias", "Banco de dados", "Aplicativo mobile", "Regras de negócio", "Software sob medida"],
    details: [
        { title: "Contexto", text: "As solicitações, análises, orçamentos e documentos eram controlados em planilhas separadas, enquanto a vistoria acontecia em campo. A solução precisava organizar as informações da equipe interna e também funcionar bem para o técnico durante a visita." },
        { title: "Solução", text: "Uma plataforma web para solicitações, análises, orçamentos e aprovações, com banco de dados próprio, e um aplicativo mobile para o técnico realizar a vistoria. As duas partes fazem parte do mesmo processo." },
        { title: "O que o sistema permite", text: "Acompanhar cada caso por etapa, com prazos, agendamentos e responsáveis, consultar o histórico, gerar relatórios, notas técnicas e orçamentos e exportar planilhas, reduzindo o preenchimento repetido de informações." },
        { title: "Como foi construído", text: "Desenvolvi a plataforma de ponta a ponta, a partir do processo real da empresa: do levantamento das regras de negócio ao sistema web, ao banco de dados, ao aplicativo mobile e à implantação." },
    ],
}

const work = [
    {
        company: "Sabesp",
        category: "Desenvolvimento e automação",
        title: "Da regra de negócio à tela: evolução dos sistemas SNI/SSI",
        context: "As rotinas da área comercial dependiam de processos manuais e de informações distribuídas em diferentes sistemas, o que dificultava acompanhar as equipes e analisar os dados da operação. O SNI (Sistema Norte Integrado) surgiu na regional Norte para resolver isso, reunindo em um só lugar o acompanhamento das equipes, a consulta de leituras e a análise de consumo e faturamento. Depois ele se expandiu, virou SSI (Sistema Sabesp Integrado) e se tornou importante para toda a área comercial.",
        contribution: "Atuei na definição de uma parte significativa das regras de negócio e na revisão das regras existentes, traduzindo a rotina da operação em comportamento do sistema. Desenvolvi diretamente o frontend e as automações de extração de dados de sistemas terceiros. Também contribuí com ideias, testes e melhorias durante o desenvolvimento em equipe.",
        delivery: "Acompanhar as equipes de campo em tempo real, com status dos leituristas, horários de sincronismo, localização e dados das leituras. O trabalho também contemplou consumo médio, alto consumo e indícios de fraude, além de relatórios e dashboards de produtividade e qualidade dos serviços. Minha atuação conectou a lógica dessas funcionalidades às interfaces e às automações que alimentavam o sistema, reduzindo tarefas manuais e apoiando as decisões da gestão.",
        tags: ["Frontend", "Regras de negócio", "Python", "Selenium", "Pandas", "Dashboards"],
        scope: "Técnico de TI terceirizado · SNI/SSI · Desenvolvimento em equipe",
        detailTitle: "O que o sistema passou a permitir",
    },
    {
        company: "WCR Saneamento",
        category: "Implantação e processos",
        title: "Organização do levantamento de hidrômetros na universalização",
        context: "Na obra de universalização do principal contrato da WCR, havia uma frente dedicada ao levantamento dos hidrômetros já instalados. Minha responsabilidade foi organizar essa operação dentro do contexto dos serviços de saneamento.",
        contribution: "Assumi a organização do trabalho de levantamento. Essa experiência fez parte da minha atuação como Analista de Implantação: compreender as necessidades da operação, organizar informações e fluxos e fazer a ligação entre os processos do contrato e os sistemas internos.",
        delivery: "Além dessa frente operacional, meu escopo na WCR incluiu o planejamento da implantação de novos serviços, o controle e a análise de dados e a evolução de aplicações internas. Foi uma atuação que exigiu conhecer as regras do negócio e acompanhar como elas se aplicavam no dia a dia da operação.",
        tags: ["Organização operacional", "Implantação", "Gestão de dados", "Saneamento"],
        scope: "Analista de Implantação · Organização da operação de levantamento",
        detailTitle: "Como isso se conecta à minha atuação",
    },
]
export default function ProfessionalWork() {
    return (
        <section id="portfolio" data-scene="experiencia" aria-labelledby="work-title" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-16 md:px-10 md:py-24">
            <p className="mb-3 text-sm text-cyan-300">Experiência na prática</p>
            <h2 id="work-title" className="max-w-3xl text-3xl leading-tight md:text-4xl">O trabalho por trás das soluções</h2>
            <p className="mt-6 max-w-2xl leading-relaxed text-blue-200">Projetos e contextos em que apliquei desenvolvimento, automação e organização de processos — e como contribuí em cada um deles.</p>
            <Reveal className="mt-12">
                <article className="overflow-hidden rounded-2xl border border-blue-400/25 bg-slate-950/40 transition-colors duration-300 hover:border-blue-400/60">
                    <div className="border-b border-blue-400/20 bg-blue-950/40 p-6 md:p-9">
                        <p className="text-xs text-cyan-300">01 / Projeto em destaque</p>
                        <h3 className="mt-5 max-w-3xl text-2xl leading-snug md:text-3xl">{featured.title}</h3>
                        <p className="mt-5 max-w-3xl leading-relaxed text-blue-100">{featured.summary}</p>
                        <p className="mt-5 text-xs leading-relaxed text-blue-300">{featured.scope}</p>
                        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Áreas envolvidas">
                            {featured.tags.map((tag) => <li key={tag} className="rounded-full border border-blue-400/30 px-3 py-1 text-xs leading-relaxed text-blue-100">{tag}</li>)}
                        </ul>
                    </div>
                    <dl className="grid gap-x-10 gap-y-7 p-6 md:grid-cols-2 md:p-9">
                        {featured.details.map(({ title, text }) => (
                            <div key={title}>
                                <dt className="text-sm text-cyan-200">{title}</dt>
                                <dd className="mt-2 text-sm leading-relaxed text-blue-200">{text}</dd>
                            </div>
                        ))}
                    </dl>
                </article>
            </Reveal>
            <div className="mt-8 space-y-8">
                {work.map(({ company, category, title, context, contribution, delivery, tags, scope, detailTitle }, index) => (
                    <Reveal key={company}>
                        <article className="overflow-hidden rounded-2xl border border-blue-400/25 bg-slate-950/40 transition-colors duration-300 hover:border-blue-400/60">
                            <div className="grid lg:grid-cols-[1fr_1.5fr]">
                                <div className="border-b border-blue-400/20 bg-blue-950/40 p-6 md:p-9 lg:border-b-0 lg:border-r">
                                    <p className="text-xs text-cyan-300">0{index + 2} / {category}</p>
                                    <p className="mt-7 text-sm text-blue-200">{company}</p>
                                    <h3 className="mt-3 text-2xl leading-snug">{title}</h3>
                                    <p className="mt-5 text-xs text-blue-300">{scope}</p>
                                    <ul className="mt-7 flex flex-wrap gap-2" aria-label="Áreas envolvidas">
                                        {tags.map((tag) => <li key={tag} className="rounded-full border border-blue-400/30 px-3 py-1 text-xs leading-relaxed text-blue-100">{tag}</li>)}
                                    </ul>
                                </div>
                                <dl className="space-y-6 p-6 md:p-9">
                                    <div>
                                        <dt className="text-sm text-cyan-200">Contexto</dt>
                                        <dd className="mt-2 text-sm leading-relaxed text-blue-200">{context}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-sm text-cyan-200">Minha participação</dt>
                                        <dd className="mt-2 text-sm leading-relaxed text-blue-200">{contribution}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-sm text-cyan-200">{detailTitle}</dt>
                                        <dd className="mt-2 text-sm leading-relaxed text-blue-200">{delivery}</dd>
                                    </div>
                                </dl>
                            </div>
                        </article>
                    </Reveal>
                ))}
            </div>
        </section>
    )
}