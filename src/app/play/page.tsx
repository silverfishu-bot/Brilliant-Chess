"use client"

import { Chess, Square, PieceSymbol, Color } from "chess.js"
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import PieceSVG from "@/components/svg/piece"
import { BOTS, MODS, LOSS_TIERS, BEST, GREAT, BRILLIANT, OMEGA_BRILLIANT, BLORNE, FORCED } from "@/lib/play/data"

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? ""
const VAL: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }
type Mv = { from: string, to: string, promotion?: string, captured?: string, piece: string }
type Rating = { n: string, c: string }

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
const sqName = (r: number, f: number) => ("abcdefgh"[f] + (8 - r)) as Square

function material(ch: Chess, color: Color) {
    let s = 0
    for (const row of ch.board()) for (const p of row) if (p) s += (p.color === color ? 1 : -1) * VAL[p.type]
    return s
}

// score of a move for `color`: worst case after the opponent's best reply (material only)
function score(ch: Chess, m: Mv, color: Color) {
    ch.move({ from: m.from, to: m.to, promotion: m.promotion })
    let v: number
    if (ch.isCheckmate()) v = 99
    else if (ch.isGameOver()) v = 0
    else {
        v = 1e9
        for (const r of ch.moves({ verbose: true })) {
            ch.move({ from: r.from, to: r.to, promotion: r.promotion })
            v = Math.min(v, material(ch, color))
            ch.undo()
        }
    }
    ch.undo()
    return v
}

export default function Play() {
    const chess = useRef(new Chess())
    const mines = useRef<Record<string, 1 | 2>>({})
    const nRef = useRef(0)
    const [, setVer] = useState(0)
    const bump = () => setVer(v => v + 1)
    const [botId, setBotId] = useState("fischer")
    const [mods, setMods] = useState<string[]>([])
    const [started, setStarted] = useState(false)
    const [sel, setSel] = useState<Square | null>(null)
    const [rating, setRating] = useState<Rating | null>(null)
    const [say, setSay] = useState("Pick a bot and start.")
    const [over, setOver] = useState<string | null>(null)
    const [busy, setBusy] = useState(false)
    const [laser, setLaser] = useState<string | null>(null)
    const [bw, setBw] = useState(480)
    const bot = BOTS.find(b => b.id === botId) ?? BOTS[0]
    const sq = bw / 8

    useEffect(() => {
        const f = () => setBw(Math.min(window.innerWidth - 24, 560))
        f()
        window.addEventListener("resize", f)
        return () => { window.removeEventListener("resize", f); document.body.style.filter = "" }
    }, [])

    const sound = (name: string) => { try { new Audio(`${BASE}/sounds/${name}.mp3`).play().catch(() => {}) } catch { /* ignore */ } }

    function newGame() {
        chess.current = new Chess()
        nRef.current = 0
        mines.current = {}
        if (mods.includes("mines")) {
            while (Object.keys(mines.current).length < 6) mines.current[sqName(2 + Math.floor(Math.random() * 4), Math.floor(Math.random() * 8))] = 1
        }
        document.body.style.filter = bot.special === "fischer" ? "grayscale(1)" : ""
        setSel(null); setRating(null); setOver(null); setBusy(false); setLaser(null); setStarted(true)
        setSay(bot.lines[0]); sound("game-start"); bump()
    }

    function hitMine(to: string) {
        const ch = chess.current
        const p = ch.get(to as Square)
        if (mines.current[to] === 1 && p && p.type !== "k") { ch.remove(to as Square); mines.current[to] = 2; sound("capture") }
    }

    function crumble() {
        if (!mods.includes("crumble") || Math.random() > 0.2) return
        const ps: string[] = []
        chess.current.board().forEach((row, r) => row.forEach((p, f) => { if (p && p.type !== "k") ps.push(sqName(r, f)) }))
        if (ps.length) chess.current.remove(pick(ps) as Square)
    }

    function checkEnd(mover: Color) {
        const ch = chess.current
        if (ch.isCheckmate()) { setOver(mover === "w" ? "Checkmate — you win!" : "Checkmate — you lose."); sound("game-end"); return true }
        if (ch.isGameOver()) { setOver("Draw."); sound("game-end"); return true }
        return false
    }

    function rate(m: Mv, all: Mv[]): Rating {
        const ch = chess.current
        if (bot.special === "fischer") return { n: "Blunder", c: "#e33" }
        if (all.length === 1) return FORCED
        const sc = all.map(x => score(ch, x, "w"))
        const mine = score(ch, m, "w")
        if (mine >= 99) return OMEGA_BRILLIANT
        const loss = Math.max(...sc) - mine
        if (loss >= 0.6 && Math.random() < 0.05) return BLORNE
        for (const t of LOSS_TIERS) if (loss >= t.min) return { n: pick(t.names), c: t.color }
        if (m.piece !== "p" && VAL[m.piece as PieceSymbol] >= 3 && material(ch, "w") - mine >= 2 && loss < 0.1) return BRILLIANT
        if (m.captured && VAL[m.captured as PieceSymbol] >= 3) return GREAT
        const b = pick(BEST)
        return { n: b.n, c: b.c }
    }

    function play(m: Mv) {
        const ch = chess.current
        const all = ch.moves({ verbose: true }) as Mv[]
        setRating(rate(m, all))
        const res = ch.move({ from: m.from, to: m.to, promotion: m.promotion })
        sound(res.captured ? "capture" : "move-self")
        hitMine(m.to); nRef.current++; crumble()
        setSel(null); bump()
        if (checkEnd("w")) return
        setBusy(true)
        setTimeout(botMove, 700)
    }

    function botMove() {
        const ch = chess.current
        setSay(pick(bot.lines))
        if (bot.special === "gotham") { gothamTurn(); return }
        let s = bot.strength
        if (mods.includes("decay")) s = Math.max(0, s - 0.06 * nRef.current)
        const ms = ch.moves({ verbose: true }) as Mv[]
        if (!ms.length) return
        let best = ms[0], bv = -1e9
        for (const m of ms) {
            const v = score(ch, m, "b") + Math.random() * 12 * (1 - s)
            if (v > bv) { bv = v; best = m }
        }
        const res = ch.move({ from: best.from, to: best.to, promotion: best.promotion })
        sound(res.captured ? "capture" : "move-opponent")
        hitMine(best.to); crumble()
        if (bot.special === "fischer") setRating({ n: "Brilliant (Fischer)", c: "#1bbbc4" })
        bump(); setBusy(false); checkEnd("b")
    }

    function gothamTurn() {
        const ch = chess.current
        const mine: { sq: Square, t: PieceSymbol }[] = []
        ch.board().forEach((row, r) => row.forEach((p, f) => { if (p && p.color === "w") mine.push({ sq: sqName(r, f), t: p.type }) }))
        const rest = mine.filter(x => x.t !== "k").sort((a, b) => VAL[b.t] - VAL[a.t])
        const target = rest[0] ?? mine.find(x => x.t === "k")
        if (!target) return
        setLaser(target.sq); sound("illegal")
        setTimeout(() => {
            setLaser(null)
            if (target.t === "k") { setOver("Evil GothamChess lasered your king. You lose."); sound("game-end"); bump(); return }
            ch.remove(target.sq)
            const parts = ch.fen().split(" ")
            parts[1] = "w"; parts[2] = "-"; parts[3] = "-"
            ch.load(parts.join(" "))
            bump(); setBusy(false)
            if (ch.moves().length === 0) { setBusy(true); setTimeout(botMove, 600) }
        }, 950)
    }

    function click(r: number, f: number) {
        if (!started || over || busy) return
        const ch = chess.current
        const name = sqName(r, f)
        if (sel) {
            const m = (ch.moves({ square: sel, verbose: true }) as Mv[]).find(x => x.to === name && (!x.promotion || x.promotion === "q"))
            if (m) { play(m); return }
        }
        const p = ch.get(name)
        setSel(p && p.color === "w" ? name : null)
    }

    const ch = chess.current
    const board = ch.board()
    const targets = sel && !over ? (ch.moves({ square: sel, verbose: true }) as Mv[]).map(m => m.to) : []
    const fogged = (r: number, f: number) => {
        if (!mods.includes("fog")) return false
        return !board.some((row, i) => row.some((q, j) => q && q.color === "w" && Math.max(Math.abs(i - r), Math.abs(j - f)) <= 2))
    }

    return (
        <main className="flex flex-col items-center gap-3 p-3 w-full min-h-full overflow-y-auto">
            <style>{`@keyframes laserDis{0%{filter:none}40%{filter:blur(1px) brightness(3);transform:scale(1.1)}100%{opacity:0;filter:blur(8px);transform:scale(.2) rotate(40deg)}}.laserDis{animation:laserDis .9s forwards}`}</style>
            <div className="w-full max-w-[560px] flex flex-col gap-3">
                <div className="flex items-center justify-between">
                    <h1 className="font-extrabold text-xl">Chess, But…</h1>
                    <Link href="/" className="underline text-sm">Game analysis</Link>
                </div>
                <div className="flex gap-2">
                    <select value={botId} onChange={e => setBotId(e.target.value)} className="flex-1 p-2 rounded bg-backgroundBox">
                        {BOTS.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                    <button onClick={newGame} className="px-4 py-2 rounded bg-green-700 font-bold">New game</button>
                </div>
                <fieldset className="border border-neutral-600 rounded p-2 max-h-36 overflow-y-auto">
                    <legend className="text-sm px-1">Modifiers (greyed = coming soon)</legend>
                    {MODS.map(m => (
                        <label key={m.id} className={"block text-sm " + (m.done ? "" : "opacity-40")}>
                            <input type="checkbox" disabled={!m.done} checked={mods.includes(m.id)} onChange={e => setMods(e.target.checked ? [...mods, m.id] : mods.filter(x => x !== m.id))} /> {m.label}
                        </label>
                    ))}
                </fieldset>
                <div className="flex items-center gap-3 p-2 rounded bg-backgroundBox min-h-16">
                    {bot.img
                        // eslint-disable-next-line @next/next/no-img-element
                        ? <img src={BASE + bot.img} alt={bot.name} className="w-14 h-14 rounded object-cover" />
                        : <div className="w-14 h-14 rounded bg-neutral-600 flex items-center justify-center text-3xl">{bot.avatar}</div>}
                    <div>{over ?? say}</div>
                </div>
                <div className="font-extrabold min-h-6" style={{ color: rating?.c }}>{rating?.n ?? ""}</div>
                <div style={{ width: bw, height: bw, display: "grid", gridTemplateColumns: "repeat(8,1fr)", gridTemplateRows: "repeat(8,1fr)" }}>
                    {board.map((row, r) => row.map((p, f) => {
                        const name = sqName(r, f)
                        const hidden = !!p && p.color === "b" && fogged(r, f)
                        return (
                            <div key={name} onClick={() => click(r, f)} className={laser === name ? "laserDis" : ""}
                                style={{ position: "relative", width: sq, height: sq, background: (r + f) % 2 ? "#769656" : "#eeeed2", outline: sel === name ? "3px solid #f5c400" : "none", outlineOffset: -3, cursor: "pointer", overflow: "hidden", boxShadow: laser === name ? "inset 0 0 0 99px #f00a" : "none" }}>
                                {p && !hidden && <PieceSVG piece={p.type} color={p.color} size={sq} className="pointer-events-none" />}
                                {!p && mines.current[name] === 2 && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: sq * 0.6 }}>💥</div>}
                                {targets.includes(name) && <div style={{ position: "absolute", left: "36%", top: "36%", width: "28%", height: "28%", borderRadius: "50%", background: "#0006" }} />}
                            </div>
                        )
                    }))}
                </div>
                <small className="opacity-70">You are White. Click a piece, then a square.</small>
            </div>
        </main>
    )
}
