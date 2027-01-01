// Cena da abertura: um cometa de luz atravessa um mundo maior que a tela e a câmera vai atrás.
// Linha solta, divisão, ideias, processo desenhado como em um quadro e, no fim, o logotipo. Nada fica aceso depois que a luz passa.
//
// O mundo usa duas medidas: "u" avança no caminho e "v" vai de -1 a 1 de um lado ao outro da tela.
// Em telas em pé o caminho desce, em vez de ir para a direita.

type Point = [number, number]
type Comet = { points: Point[], start: number, end: number, from: number, to: number, pull: number, tail: number, rush?: boolean }
type Node = { at: Point, time: number, shape: "card" | "decision" | "idea" | "split" }

// Linha do tempo, em milissegundos.
const SPIN = 5000 // o feixe começa a girar
export const TRACE = 5950 // as luzes chegam ao contorno do logotipo
export const TRACED = 6210
export const FORMED = 6480
export const REVEAL = 6560
export const LAND = 7250
export const END = 7900

const TAIL = 620

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const progress = (time: number, from: number, to: number) => clamp((time - from) / (to - from))
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount
const easeSoft = (t: number) => (1 - Math.cos(Math.PI * t)) / 2
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

// Redistribui os pontos em distâncias iguais, para a velocidade do cometa ser regular.
const even = (points: Point[]): Point[] => {
    const lengths = [0]
    for (let index = 1; index < points.length; index++) lengths.push(lengths[index - 1] + Math.hypot(points[index][0] - points[index - 1][0], points[index][1] - points[index - 1][1]))
    const total = lengths[lengths.length - 1]
    const count = Math.max(12, Math.ceil(total / 0.01))
    let cursor = 1
    return Array.from({ length: count + 1 }, (_, index) => {
        const wanted = (index / count) * total
        while (cursor < points.length - 1 && lengths[cursor] < wanted) cursor++
        const amount = clamp((wanted - lengths[cursor - 1]) / (lengths[cursor] - lengths[cursor - 1] || 1))
        return [mix(points[cursor - 1][0], points[cursor][0], amount), mix(points[cursor - 1][1], points[cursor][1], amount)]
    })
}

const bezier = (a: Point, b: Point, c: Point, d: Point): Point[] => Array.from({ length: 41 }, (_, index) => {
    const t = index / 40
    const k = [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3]
    return [k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0], k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]]
})
const arc = (a: Point, b: Point) => bezier(a, [mix(a[0], b[0], 0.55), a[1]], [mix(a[0], b[0], 0.45), b[1]], b)

// Linha que dá uma volta em torno dela mesma e segue.
const loop = (center: number, radius: number): Point[] => Array.from({ length: 121 }, (_, index) => {
    const angle = (index / 120) * Math.PI * 2 - Math.PI
    return [center + 0.2 * angle - 0.52 * Math.sin(angle), -radius * Math.cos(angle)]
})

export function createScene(context: CanvasRenderingContext2D, width: number, height: number, ratio: number, contours: Point[][]) {
    const portrait = height > width
    const unit = Math.min(width, height) / 2
    const bold = unit * (portrait ? 1.5 : 1)
    const size = unit * (portrait ? 1.15 : 0.95)
    const finish = portrait ? 9.9 : 9.4
    const middle: Point = [width / 2, height / 2]

    // ---- Roteiro ----
    const comets: Comet[] = []
    const nodes: Node[] = []
    const launch = (path: Point[], start: number, end: number, from: number, to = from, pull = 0.35, tail = TAIL, rush = false) => comets.push({ points: even(path), start, end, from, to, pull, tail, rush })
    const place = (at: Point, time: number, shape: Node["shape"]) => nodes.push({ at, time, shape })

    const join = (from: Point, to: Point, start: number, end: number, thick: number, thin = thick) => launch(arc(from, to), start, end, thick, thin)

    // 1. A linha.
    const opening: Point = [2.2, 0]
    const turn = loop(0.95, 0.4)
    launch([...arc([-0.15, 0.25], turn[0]), ...turn, ...arc(turn[120], opening)], 150, 1500, 0.02, 0.026, 0.7)
    place(opening, 1490, "split")

    // 2. A divisão: uma vira três, três viram nove ideias.
    const branches: Point[] = [[3.0, -0.58], [3.1, 0], [3.0, 0.58]]
    const ideas: Point[][] = [
        [[3.72, -0.86], [3.9, -0.6], [3.76, -0.36]],
        [[3.94, -0.16], [4.06, 0.02], [3.88, 0.2]],
        [[3.74, 0.4], [3.92, 0.63], [3.7, 0.86]],
    ]
    // 3. As ideias se organizam em etapas, e as etapas em um processo.
    const stages: Point[] = [[4.62, -0.56], [4.72, 0], [4.62, 0.56]]
    branches.forEach((branch, index) => {
        join(opening, branch, 1480, 1980, 0.024, 0.018)
        place(branch, 1970, "split")
        ideas[index].forEach((idea) => {
            join(branch, idea, 1960, 2380, 0.016, 0.012)
            place(idea, 2370, "idea")
            join(idea, stages[index], 2370, 2800, 0.012, 0.014)
        })
        place(stages[index], 2790, index === 1 ? "decision" : "card")
    })

    const cards: Point[] = [[5.5, -0.74], [5.62, -0.34], [5.44, 0.02], [5.62, 0.38], [5.5, 0.76]]
    const reviews: Point[] = [[6.42, -0.52], [6.34, 0.04], [6.42, 0.56]]
    const plan: [number, number][] = [[0, 0], [0, 1], [1, 1], [1, 2], [1, 3], [2, 3], [2, 4]]
    plan.forEach(([from, to]) => join(stages[from], cards[to], 2800, 3260, 0.018, 0.015))
    cards.forEach((card, index) => {
        place(card, 3250, "card")
        join(card, reviews[index < 2 ? 0 : index === 2 ? 1 : 2], 3260, 3700, 0.015, 0.017)
    })
    reviews.forEach((review, index) => place(review, 3690, index === 1 ? "card" : "decision"))

    // 4. O quadro inteiro: o processo ocupa a tela de ponta a ponta.
    const board: Point[] = [[7.3, -0.84], [7.46, -0.56], [7.24, -0.28], [7.44, 0], [7.24, 0.28], [7.46, 0.56], [7.3, 0.84]]
    const spreadOut: [number, number][] = [[0, 0], [0, 1], [0, 2], [1, 2], [1, 3], [1, 4], [2, 4], [2, 5], [2, 6]]
    spreadOut.forEach(([from, to]) => join(reviews[from], board[to], 3700, 4200, 0.017, 0.014))
    board.forEach((card) => place(card, 4190, "card"))

    // 5. Tudo converge em um feixe, que gira cada vez mais rápido em volta do centro e vira vários.
    const orbit = 0.64
    const meeting: Point = [finish, orbit]
    board.forEach((card) => join(card, meeting, 4200, SPIN, 0.014, 0.016))
    contours.forEach((contour, index) => {
        // Cada luz termina no começo de um trecho do logotipo e o percorre.
        const segment = contour.map(([x, y]): Point => {
            const across = (x - 0.5) * size / unit
            const down = (y - 0.5) * size / unit
            return portrait ? [finish + down, across] : [finish + across, down]
        })
        const share = index / contours.length
        const turns = 1.5 + 1.1 * share
        const path = Array.from({ length: 241 }, (_, step): Point => {
            const t = step / 240
            const angle = Math.PI / 2 - turns * Math.PI * 2 * t
            const radius = orbit * mix(1, 0.72 + 0.5 * ((index * 5) % contours.length) / contours.length, easeSoft(t))
            const landing = easeSoft(progress(t, 0.62, 1))
            return [mix(finish + Math.cos(angle) * radius, segment[0][0], landing), mix(Math.sin(angle) * radius, segment[0][1], landing)]
        })
        launch(path, SPIN, TRACE, 0.02, 0.011, 0, 330, true)
        launch(segment, TRACE, TRACED, 0.011, 0.011, 0, 330)
    })

    // ---- Câmera: tempo, u, v, aproximação ----
    const shots = [
        [0, 0.1, 0.25, 2], [500, 0.8, 0.02, 1.6], [950, 0.95, -0.05, 1.4], [1480, 2.05, 0.02, 1.5], [2000, 3.05, 0, 1.1],
        [2400, 3.8, 0, 1], [2820, 4.6, 0, 1.12], [3270, 5.45, 0, 1.05], [3710, 6.3, 0, 1.08], [4210, 7.25, 0, 0.98],
        [4650, 8.4, 0.05, 0.95], [5050, finish, 0, 1], [END, finish, 0, 1],
    ]
    const camera = (time: number) => {
        let index = 0
        while (index < shots.length - 2 && time > shots[index + 1][0]) index++
        const [before, from, to, after] = [shots[Math.max(0, index - 1)], shots[index], shots[index + 1], shots[Math.min(shots.length - 1, index + 2)]]
        const span = to[0] - from[0]
        const t = clamp((time - from[0]) / span)
        return [1, 2, 3].map((axis) => {
            const startSlope = index === 0 || from[axis] === to[axis] ? 0 : ((to[axis] - before[axis]) / (to[0] - before[0])) * span
            const endSlope = to[axis] === after[axis] ? 0 : ((after[axis] - from[axis]) / (after[0] - from[0])) * span
            return (2 * t ** 3 - 3 * t * t + 1) * from[axis] + (t ** 3 - 2 * t * t + t) * startSlope + (3 * t * t - 2 * t ** 3) * to[axis] + (t ** 3 - t * t) * endSlope
        })
    }

    // Cores do degradê dos botões, da cabeça (ciano) até a cauda (azul que se apaga).
    // Conforme o feixe gira, o azul vira branco: são 17 paletas entre as duas.
    const palettes = Array.from({ length: 17 }, (_, white) => Array.from({ length: 65 }, (_, index) => {
        const age = index / 64
        const blue = [[125, 211, 252], [56, 189, 248], [37, 99, 235], [0, 0, 0]]
        const pale = [[255, 255, 255], [255, 255, 255], [125, 160, 210], [0, 0, 0]]
        const limits = [0, 0.16, 0.55, 1]
        const stop = age < limits[1] ? 0 : age < limits[2] ? 1 : 2
        const amount = (age - limits[stop]) / (limits[stop + 1] - limits[stop])
        const channel = (colors: number[][], index: number) => mix(colors[stop][index], colors[stop + 1][index], amount)
        return `rgb(${[0, 1, 2].map((index) => Math.round(mix(channel(blue, index), channel(pale, index), white / 16))).join(",")})`
    }))
    let shades = palettes[0]
    let whiteness = 0
    const glow = document.createElement("canvas")
    glow.width = glow.height = 128
    const glowContext = glow.getContext("2d")!
    const halo = glowContext.createRadialGradient(64, 64, 0, 64, 64, 64)
    halo.addColorStop(0, "rgba(56, 189, 248, 0.6)")
    halo.addColorStop(0.35, "rgba(37, 99, 235, 0.22)")
    halo.addColorStop(1, "rgba(37, 99, 235, 0)")
    glowContext.fillStyle = halo
    glowContext.fillRect(0, 0, 128, 128)

    let focus = [0, 0, 1]
    const project = (u: number, v: number): Point => {
        const scale = unit * focus[2]
        const along = (u - focus[0]) * scale
        const across = (v - focus[1]) * scale
        return portrait ? [middle[0] + across, middle[1] + along] : [middle[0] + along, middle[1] + across]
    }

    const position = (comet: Comet, time: number) => {
        const t = progress(time, comet.start, comet.end)
        return comet.rush ? Math.pow(t, 1.45) : mix(t, easeSoft(t), comet.pull)
    }

    // O cometa é desenhado inteiro, da ponta da cauda até a cabeça: largura e cor dependem só da idade da luz.
    const drawComet = (comet: Comet, time: number) => {
        if (time <= comet.start || time >= comet.end + comet.tail) return
        const last = comet.points.length - 1
        const distance = (Math.abs(position(comet, time) - position(comet, time - comet.tail)) * last)
        const pieces = Math.min(96, Math.max(6, Math.ceil(distance / 2)))
        const oldest = Math.min(comet.tail, time - comet.start)
        const newest = Math.max(0, time - comet.end)
        const at = (age: number) => {
            const exact = position(comet, time - age) * last
            const index = Math.min(last - 1, Math.floor(exact))
            const rest = exact - index
            return project(mix(comet.points[index][0], comet.points[index + 1][0], rest), mix(comet.points[index][1], comet.points[index + 1][1], rest))
        }
        let previous = at(oldest)
        for (let piece = 1; piece <= pieces; piece++) {
            const age = mix(oldest, newest, piece / pieces)
            const point = at(age)
            const life = age / comet.tail
            const thickness = mix(comet.from, comet.to, position(comet, time - age)) * bold * focus[2]
            context.strokeStyle = shades[Math.round(life * 64)]
            context.lineWidth = Math.max(0.6, thickness * Math.pow(1 - life, 1.4))
            context.beginPath()
            context.moveTo(previous[0], previous[1])
            context.lineTo(point[0], point[1])
            context.stroke()
            previous = point
        }
        if (time < comet.end) {
            const radius = comet.to * bold * focus[2] * 7
            context.globalCompositeOperation = "screen"
            context.globalAlpha = 1 - whiteness
            context.drawImage(glow, previous[0] - radius, previous[1] - radius, radius * 2, radius * 2)
            context.globalAlpha = 1
            context.globalCompositeOperation = "lighten"
        }
    }

    const box = (x: number, y: number, halfWidth: number, halfHeight: number, radius: number) => {
        context.beginPath()
        context.moveTo(x - halfWidth + radius, y - halfHeight)
        context.arcTo(x + halfWidth, y - halfHeight, x + halfWidth, y + halfHeight, radius)
        context.arcTo(x + halfWidth, y + halfHeight, x - halfWidth, y + halfHeight, radius)
        context.arcTo(x - halfWidth, y + halfHeight, x - halfWidth, y - halfHeight, radius)
        context.arcTo(x - halfWidth, y - halfHeight, x + halfWidth, y - halfHeight, radius)
        context.closePath()
    }

    // Cada etapa só existe enquanto a luz passa por ela.
    const drawNode = (node: Node, time: number) => {
        const age = time - node.time
        if (age <= -60 || age >= 720) return
        const [x, y] = project(node.at[0], node.at[1])
        const k = bold * focus[2]
        const visible = progress(age, -60, 90) * (1 - easeSoft(progress(age, 260, 720)))
        const grow = easeOut(progress(age, -60, 260))
        context.lineWidth = Math.max(1, 0.0042 * k)
        if (node.shape === "split") {
            context.globalAlpha = 0.7 * (1 - easeOut(progress(age, 0, 620)))
            context.strokeStyle = "#38bdf8"
            context.beginPath()
            context.arc(x, y, (0.02 + 0.13 * easeOut(progress(age, 0, 620))) * k, 0, Math.PI * 2)
            context.stroke()
            context.globalAlpha = 1
            return
        }
        const scale = mix(0.6, 1, grow) * k
        const halfWidth = portrait ? 0.08 : 0.115
        const halfHeight = portrait ? 0.05 : 0.062
        if (node.shape === "card") box(x, y, halfWidth * scale, halfHeight * scale, 0.02 * scale)
        else if (node.shape === "idea") {
            context.beginPath()
            context.arc(x, y, 0.034 * scale, 0, Math.PI * 2)
        } else {
            context.beginPath()
            context.moveTo(x, y - 0.07 * scale)
            context.lineTo(x + 0.07 * scale, y)
            context.lineTo(x, y + 0.07 * scale)
            context.lineTo(x - 0.07 * scale, y)
            context.closePath()
        }
        context.globalAlpha = visible
        context.fillStyle = `rgba(37, 99, 235, ${0.12 + 0.4 * (1 - progress(age, 0, 380))})`
        context.fill()
        context.strokeStyle = "#38bdf8"
        context.stroke()
        // O conteúdo do cartão vai sendo escrito.
        if (node.shape === "card") {
            context.lineWidth = Math.max(1.2, 0.01 * k)
            ;[[-0.02, 1.15, "#7dd3fc"], [0.018, 0.7, "#3b82f6"]].forEach(([offset, length, color], line) => {
                const written = easeOut(progress(age, 40 + line * 90, 300 + line * 90))
                if (written <= 0) return
                const begin = x - halfWidth * 0.66 * k
                context.strokeStyle = color as string
                context.beginPath()
                context.moveTo(begin, y + (offset as number) * k)
                context.lineTo(begin + halfWidth * (length as number) * k * written, y + (offset as number) * k)
                context.stroke()
            })
        }
        context.globalAlpha = 1
    }

    // Malha de pontos, como a de um quadro de desenho, que só aparece perto da luz.
    const drawGrid = (time: number) => {
        const scale = unit * focus[2]
        const gap = portrait ? 0.2 : 0.14
        const reach = Math.min(width, height) * 0.72
        const strength = 0.3 * progress(time, 300, 900) * (1 - progress(time, SPIN - 200, SPIN + 400))
        if (strength <= 0) return
        const halfAlong = (portrait ? height : width) / 2 / scale
        const halfAcross = (portrait ? width : height) / 2 / scale
        context.fillStyle = "#3b82f6"
        for (let u = Math.ceil((focus[0] - halfAlong) / gap) * gap; u < focus[0] + halfAlong; u += gap) {
            for (let v = Math.ceil((focus[1] - halfAcross) / gap) * gap; v < focus[1] + halfAcross; v += gap) {
                const [x, y] = project(u, v)
                const near = 1 - Math.hypot(x - middle[0], y - middle[1]) / reach
                if (near <= 0) continue
                context.globalAlpha = strength * near * near
                context.fillRect(x - 0.8, y - 0.8, 1.6, 1.6)
            }
        }
        context.globalAlpha = 1
    }

    return {
        size,
        left: middle[0] - size / 2,
        top: middle[1] - size / 2,
        // Centro das luzes acesas na tela, suavizado em uma janela curta; "spread" diz o quanto elas estão espalhadas.
        glow(time: number) {
            focus = camera(time)
            const heads: Point[] = []
            for (let moment = time - 160; moment <= time + 160; moment += 40) {
                const inside = Math.max(160, Math.min(TRACE, moment))
                comets.forEach((comet) => {
                    if (inside < comet.start || inside >= comet.end) return
                    const [u, v] = comet.points[Math.round(position(comet, inside) * (comet.points.length - 1))]
                    heads.push(project(u, v))
                })
            }
            if (!heads.length) return { x: middle[0], y: middle[1], spread: 0 }
            const x = heads.reduce((sum, head) => sum + head[0], 0) / heads.length
            const y = heads.reduce((sum, head) => sum + head[1], 0) / heads.length
            const spread = heads.reduce((sum, head) => sum + Math.hypot(head[0] - x, head[1] - y), 0) / heads.length
            return { x, y, spread: spread / Math.max(width, height) }
        },
        draw(time: number) {
            focus = camera(time)
            whiteness = easeSoft(progress(time, SPIN + 150, TRACE))
            shades = palettes[Math.round(whiteness * 16)]
            // O preto da tela some na mistura com o fundo; só a luz aparece.
            context.setTransform(ratio, 0, 0, ratio, 0, 0)
            context.globalCompositeOperation = "source-over"
            context.fillStyle = "#000"
            context.fillRect(0, 0, width, height)
            context.globalCompositeOperation = "lighten"
            context.lineCap = "round"
            context.lineJoin = "round"
            drawGrid(time)
            nodes.forEach((node) => drawNode(node, time))
            comets.forEach((comet) => drawComet(comet, time))
        },
    }
}
