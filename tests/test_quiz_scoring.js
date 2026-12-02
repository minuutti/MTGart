const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(
    path.join(__dirname, "..", "quiz", "quiz.js"),
    "utf8"
);
const elements = new Map();
function element(id) {
    if (!elements.has(id)) {
        elements.set(id, {
            addEventListener() {},
            add() {},
            appendChild() {},
            replaceChildren() {},
            querySelector() { return element("play-again"); },
            focus() {},
            options: [],
            value: "",
            hidden: false
        });
    }
    return elements.get(id);
}

const context = vm.createContext({
    document: {
        getElementById: element,
        createElement: () => ({})
    },
    Option: function Option(text, value) { return { text, value }; },
    fetch: async () => ({
        ok: true,
        json: async () => ({
            years: [2000],
            questions: [{
                id: "shared-art",
                artist: "Artist",
                image: "https://example.test/art.jpg",
                printings: [
                    { name: "Card", set: "Set Alpha", year: 2000 },
                    { name: "Card", set: "Set Beta", year: 2000 }
                ]
            }]
        })
    }),
    console
});

vm.runInContext(source, context);

const question = {
    correct: {
        name: "Card",
        set: "Set Alpha",
        sets: ["Set Alpha", "Set Beta"]
    }
};

assert.equal(context.scoreAnswer(question, "Card", "Set Alpha").points, 6);
assert.equal(context.scoreAnswer(question, "Card", "Set Beta").points, 6);
assert.equal(context.scoreAnswer(question, "Card", "Set Gamma").points, 5);
console.log("Quiz multi-set answer tests passed.");

assert.equal(context.cleanNickname("  Jace <b>Beleren</b>12345  "), "Jace bBelere");
assert.equal(context.cleanNickname("Åke  Ñandú"), "Åke Ñandú");
assert.equal(context.cleanNickname("<>!!"), "");
const entry = (nickname, points, date) => ({ nickname, points, maxPoints: 60, years: "2000–2000", date });
let board = [];
for (let i = 0; i < 25; i++) board = context.insertLeaderboardEntry(board, entry(`P${i}`, i, `2026-01-${i + 1}`));
assert.equal(board.length, 20);
assert.equal(board[0].nickname, "P24");
assert.equal(context.insertLeaderboardEntry([entry("A", 5, "2026-02-01")], entry("B", 5, "2026-01-01"))[0].nickname, "B");
console.log("Quiz leaderboard tests passed.");
