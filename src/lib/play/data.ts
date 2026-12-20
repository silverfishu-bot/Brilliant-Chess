export type Bot = { id: string, name: string, strength: number, avatar: string, img?: string, lines: string[], special?: "fischer" | "gotham" }

export const BOTS: Bot[] = [
    { id: "fischer", name: "Bobby Fischer", strength: 0.95, avatar: "♚", img: "/images/fischer.jpg", special: "fischer", lines: ["Just resign.", "You're just postponing the inevitable.", "Your position is hopeless.", "I saw this at age 13. Try harder.", "Resign. Save us both the time."] },
    { id: "ramsay", name: "Gordon Ramsay", strength: 0.5, avatar: "🤬", lines: ["This knight is RAW!", "Your pawn structure is a DISGRACE!", "Wake up, you donkey!", "My nan plays better, and she's dead."] },
    { id: "gotham", name: "Evil GothamChess", strength: 0, avatar: "😈", special: "gotham", lines: ["Laser. Calibrated.", "Your pieces are my sacrifice.", "I'm not moving. I'm deleting.", "Pawn? Gone."] },
    { id: "martin", name: "Martin", strength: 0.05, avatar: "🙂", lines: ["Hi, I'm Martin!", "Oops."] },
    { id: "jimmy", name: "Jimmy", strength: 0.1, avatar: "🎒", lines: ["Good luck!"] },
    { id: "zach", name: "Zach", strength: 0.12, avatar: "🧢", lines: ["Rook goes brrr."] },
    { id: "nelson", name: "Nelson", strength: 0.18, avatar: "👴", lines: ["Let's play."] },
    { id: "emir", name: "Emir", strength: 0.22, avatar: "🧑", lines: ["Nice move."] },
    { id: "antonio", name: "Antonio", strength: 0.3, avatar: "🧔", lines: ["Sicilian time."] },
    { id: "mike", name: "Wizard Mike", strength: 0.38, avatar: "🧙", lines: ["Magic!"] },
    { id: "elani", name: "Elani", strength: 0.46, avatar: "👩", lines: ["Calculating…"] },
    { id: "sven", name: "Sven", strength: 0.55, avatar: "🧑‍🦰", lines: ["Ja, ja."] },
    { id: "maya", name: "Maya", strength: 0.62, avatar: "👧", lines: ["Let's go!"] },
    { id: "karim", name: "Karim", strength: 0.72, avatar: "🕶️", lines: ["Resign soon."] },
    { id: "hiro", name: "Hiro", strength: 0.82, avatar: "🥷", lines: ["…"] },
    { id: "max", name: "Maximum", strength: 1, avatar: "🤖", lines: ["No mercy."] },
]

export type Mod = { id: string, label: string, done: boolean }
const todo = "SCP-173 Is Coming For You|SCP-049 Cures Your Pieces|SCP-106 Pocket Dimension|SCP-409 Freezes Your Pieces|SCP-035 Mind Controls Your Pieces|SCP-939 Hears You Coming|SCP-682 Hates Your Existence|SCP-426 Toaster Pieces|My Pieces Have Gravity|My Pieces Have Magnets|My Pawns Can Reproduce|My Pieces Can Time Travel|My Bishops Are Snipers|I Can Launch My Pawns|One Pawn Is Secretly a Queen|I Have King Midas' Touch|My Knights Are Trojan Horses|I Can Use Portals|Drawback Chess|Waldo Finds YOU|Talking Dog John Has a Request|Blorne Move Hunt"
export const MODS: Mod[] = [
    { id: "mines", label: "Chess, But There Are Hidden Mines (6)", done: true },
    { id: "fog", label: "Chess, But SCP-096 Hides In the Fog", done: true },
    { id: "decay", label: "Stockfish, But It Loses ELO Every Move", done: true },
    { id: "crumble", label: "Chess, But Pieces Fall Through Breaking Squares", done: true },
    ...todo.split("|").map(t => ({ id: t, label: "Chess, But " + t, done: false })),
]

// Demon-style ratings. Picked by how much material the move lost (2-ply search).
export const LOSS_TIERS: { min: number, names: string[], color: string }[] = [
    { min: 9, names: ["OMEGABLUNDER", "Chat Is This Real", "Stockfish Cried"], color: "#e000ff" },
    { min: 6, names: ["MEGABLUNDER", "Hanging Garbage", "Touch Grass"], color: "#e0102a" },
    { min: 4, names: ["Blunder", "Skill Issue"], color: "#e33" },
    { min: 3, names: ["SHITTY", "Grandpa Is Disappointed"], color: "#a55a1a" },
    { min: 2, names: ["Mistake", "Oof"], color: "#e8820c" },
    { min: 1.2, names: ["Miss", "Whiff"], color: "#f5a30a" },
    { min: 0.6, names: ["Inaccuracy", "Meh"], color: "#e6c84a" },
    { min: 0.1, names: ["Good", "Okay", "Fine I Guess"], color: "#9cc65e" },
]
export const BEST = [{ n: "Best", c: "#76b330" }, { n: "Excellent", c: "#5fcf4a" }, { n: "Grandpa Approved", c: "#2fd4a8" }]
export const GREAT = { n: "Great", c: "#5890f0" }
export const BRILLIANT = { n: "Brilliant", c: "#1bbbc4" }
export const OMEGA_BRILLIANT = { n: "OMEGABRILLIANT", c: "#00fff0" }
export const BLORNE = { n: "Blorne Move", c: "#b020ff" }
export const FORCED = { n: "Forced", c: "#999" }
