/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface WordEntry {
  word: string;
  category: string;
  hint: string;
}

export const WORDS: Record<Difficulty, WordEntry[]> = {
  easy: [
    { word: "APPLE", category: "Fruit", hint: "The original tempting snack that ruined it for everyone. 😜" },
    { word: "BANANA", category: "Fruit", hint: "A yellow boomerang that refuses to return. 😂" },
    { word: "CHERRY", category: "Fruit", hint: "The final touch for a sundae or a slot machine's favorite fruit. 😋" },
    { word: "DRAGON", category: "Mythology", hint: "A giant lizard with a serious heartburn problem. 😉" },
    { word: "EAGLE", category: "Bird", hint: "Majestic sky-glider with better vision than your optometrist. 🤪" },
    { word: "FOREST", category: "Nature", hint: "Where trees hold their secret meetings and hide the sun. 😜" },
    { word: "GARDEN", category: "Nature", hint: "A manual-labor theme park where you fight weeds for fun. 😂" },
    { word: "HOUSE", category: "Building", hint: "A very expensive box used for storing humans and their laundry. 😋" }
  ],
  medium: [
    { word: "ALGORITHM", category: "Tech", hint: "A nerd's recipe for making a machine act like it knows what it's doing. 😉" },
    { word: "BOUNDARY", category: "Abstract", hint: "The invisible wall you hit when you try to leave your comfort zone. 🤪" },
    { word: "CASCADE", category: "Nature", hint: "Water basically falling down stairs with more elegance. 😜" },
    { word: "DYNAMIC", category: "Physics", hint: "A fancy word for something that can't stay still for five seconds. 😂" },
    { word: "FLOWCHART", category: "Diagram", hint: "A map for people who like to overthink their simple choices. 😋" },
    { word: "GRADIENT", category: "Design", hint: "When one color tries to social distance from another via a smooth transition. 😉" },
    { word: "INTERFACE", category: "Tech", hint: "The awkward handshake where a human tries to talk to a box of silicon. 🤪" },
    { word: "MATRIX", category: "Math", hint: "A grid of numbers that probably thinks it's a simulated reality. 😜" }
  ],
  hard: [
    { word: "ASYNCHRONOUS", category: "Programming", hint: "When you and your teammate's schedules are actively avoiding each other. 😂" },
    { word: "CRYPTOGRAPHY", category: "Security", hint: "Math-based hide-and-seek for your most embarrassing secrets. 😋" },
    { word: "DETERMINISTIC", category: "Philosophy", hint: "The universe's annoying way of saying 'I already knew you'd do that'. 😉" },
    { word: "ENCRYPTION", category: "Security", hint: "Turning your 'I love coffee' into 'X$7*qL' so the toaster can't read it. 🤪" },
    { word: "HEURISTIC", category: "Learning", hint: "A glorified way of saying 'I'm just winging it and hoping it works'. 😜" },
    { word: "KALEIDOSCOPE", category: "Object", hint: "Like a disco for your eyes, featuring reflections of broken glass and bad choices. 😂" },
    { word: "METAMORPHOSIS", category: "Biology", hint: "When a bug gets tired of crawling and decides to go through a mid-life crisis. 😋" }
  ]
};

export type Difficulty = "easy" | "medium" | "hard";

export const MAX_MISTAKES = 6;
