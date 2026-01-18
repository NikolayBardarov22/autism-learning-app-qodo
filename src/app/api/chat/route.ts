import { NextRequest } from "next/server";

// Utility helpers
const rand = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9+\s]/g, " ").replace(/\s+/g, " ").trim();

const WORD_NUMS: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
};

function parseNumber(text: string): number | null {
  const d = text.match(/\b\d+\b/);
  if (d) return parseInt(d[0], 10);
  for (const [w, n] of Object.entries(WORD_NUMS)) {
    if (text.includes(w)) return n;
  }
  return null;
}

function parseAddition(text: string): { a: number; b: number } | null {
  const digits = text.match(/(\d+)\s*(?:\+|plus)\s*(\d+)/);
  if (digits) return { a: parseInt(digits[1], 10), b: parseInt(digits[2], 10) };
  const words = text.match(
    /(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)\s*(?:\+|plus)\s*(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)/
  );
  if (words) return { a: WORD_NUMS[words[1]], b: WORD_NUMS[words[2]] };
  return null;
}

// Animal knowledge
const ANIMALS = [
  { name: "cow", sound: "moo", emoji: "🐮", fact: "Cows say moo." },
  { name: "pig", sound: "oink", emoji: "🐷", fact: "Pigs love to roll in mud." },
  { name: "duck", sound: "quack", emoji: "🦆", fact: "Ducks float on water." },
  { name: "sheep", sound: "baa", emoji: "🐑", fact: "Sheep have fluffy wool." },
  { name: "horse", sound: "neigh", emoji: "🐴", fact: "Horses run very fast." },
  { name: "chicken", sound: "cluck", emoji: "🐔", fact: "Chickens lay eggs." },
  { name: "goat", sound: "maa", emoji: "🐐", fact: "Goats can climb well." },
  { name: "dog", sound: "woof", emoji: "🐶", fact: "Dogs are friendly pals." },
  { name: "cat", sound: "meow", emoji: "🐱", fact: "Cats purr when happy." },
] as const;

function replyAnimal(text: string): string | null {
  const askSound = /(what\s+sound\s+does|sound\s+of|how\s+does)\s+([a-z]+)/.exec(text);
  if (askSound) {
    const name = askSound[2];
    const a = ANIMALS.find((x) => name.includes(x.name));
    if (a)
      return `A ${a.name} says "${a.sound}!" ${a.emoji} Can you say ${a.sound}?`;
  }

  const a = ANIMALS.find((x) => text.includes(x.name));
  if (!a) return null;
  const choices = [
    `You said ${a.name}! It goes "${a.sound}!" ${a.emoji} ${a.fact}`,
    `${a.emoji} ${a.name} time! "${a.sound}!" Can you make the sound with me?`,
    `Fun pick: ${a.name}! ${a.emoji} ${a.fact} Try another animal like pig or duck.`,
  ];
  return rand(choices);
}

// Color knowledge
const COLORS = [
  { name: "red", emoji: "🔴", assoc: "like a bright apple" },
  { name: "blue", emoji: "🔵", assoc: "like the sky" },
  { name: "green", emoji: "🟢", assoc: "like grass" },
  { name: "yellow", emoji: "🟡", assoc: "like the sun" },
  { name: "purple", emoji: "🟣", assoc: "like a grape" },
  { name: "violet", emoji: "🟣", assoc: "like a flower" },
  { name: "orange", emoji: "🟠", assoc: "like an orange fruit" },
  { name: "pink", emoji: "🩷", assoc: "like a flower" },
  { name: "black", emoji: "⚫", assoc: "like the night" },
  { name: "white", emoji: "⚪", assoc: "like a fluffy cloud" },
  { name: "brown", emoji: "🟤", assoc: "like a tree trunk" },
  { name: "gray", emoji: "⚫", assoc: "like a rainy cloud" },
] as const;

const MIX: Record<string, { result: string; note: string }> = {
  "red+blue": { result: "purple", note: "Red and blue make purple!" },
  "blue+red": { result: "purple", note: "Red and blue make purple!" },
  "red+yellow": { result: "orange", note: "Red and yellow make orange!" },
  "yellow+red": { result: "orange", note: "Red and yellow make orange!" },
  "blue+yellow": { result: "green", note: "Blue and yellow make green!" },
  "yellow+blue": { result: "green", note: "Blue and yellow make green!" },
  "red+white": { result: "pink", note: "Red and white make pink!" },
  "white+red": { result: "pink", note: "Red and white make pink!" },
  "black+white": { result: "gray", note: "Black and white make gray!" },
  "white+black": { result: "gray", note: "Black and white make gray!" },
};

function replyColor(text: string): string | null {
  // color mixing like "red and blue", "red + blue"
  const mixMatch = text.match(
    /(red|blue|yellow|white|black)\s*(?:\+|and|with)\s*(red|blue|yellow|white|black)/
  );
  if (mixMatch) {
    const key = `${mixMatch[1]}+${mixMatch[2]}` as keyof typeof MIX;
    const mix = MIX[key];
    if (mix) {
      const c = COLORS.find((x) => x.name === mix.result)!;
      return `${mix.note} ${c.emoji} Can you find something ${mix.result}?`;
    }
  }

  const c = COLORS.find((x) => text.includes(x.name));
  if (!c) return null;
  const choices = [
    `${c.emoji} That's ${c.name}, ${c.assoc}. Can you point at something ${c.name}?`,
    `Lovely ${c.name}! ${c.emoji} What other color do you like?`,
    `${c.name.toUpperCase()}! ${c.emoji} Let's try mixing colors. Say "red and blue".`,
  ];
  return rand(choices);
}

// Counting knowledge
function range(n: number) {
  return Array.from({ length: n }, (_, i) => i + 1).join(", ");
}
function reverseRange(n: number) {
  return Array.from({ length: n }, (_, i) => n - i).join(", ");
}

function replyCounting(text: string): string | null {
  // simple addition
  const add = parseAddition(text);
  if (add && add.a >= 0 && add.a <= 20 && add.b >= 0 && add.b <= 20) {
    const sum = add.a + add.b;
    if (sum <= 40) {
      const choices = [
        `I hear ${add.a} plus ${add.b}. That's ${sum}! Can we clap ${sum} times?`,
        `${add.a} + ${add.b} = ${sum}! Great job. Want to count to ${sum}?`,
      ];
      return rand(choices);
    }
  }

  // count to N
  const toN = text.match(/count\s+(?:to|up\s*to)\s+(\d+|zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)/);
  if (toN) {
    const n = parseNumber(toN[1]);
    if (n && n <= 20) return `Let's count to ${n} together: ${range(n)}.`;
  }

  // count backwards from N
  const backN = text.match(/count\s+(?:back|backwards)\s*(?:from)?\s+(\d+|zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)/);
  if (backN) {
    const n = parseNumber(backN[1]);
    if (n && n <= 20) return `Let's count down from ${n}: ${reverseRange(n)}.`;
  }

  const n = parseNumber(text);
  if (n !== null && n >= 0 && n <= 20) {
    const choices = [
      `Great! Let's count to ${n}: ${range(n)}.`,
      `Can you clap ${n} times with me? 👏`,
      `Let's tap ${n} times on the screen. Tap, tap!`,
    ];
    return rand(choices);
  }

  return null;
}

function generalCoaching(mode: string): string {
  const general = [
    "Nice try! Let's say a simple word together.",
    "Good job trying! Say a short word like 'cow' or 'red'.",
    "You're doing great! Try saying one animal or one color.",
  ];
  const byMode: Record<string, string[]> = {
    animal: [
      "Try an animal like cow, pig, or duck.",
      "Say: 'What sound does a cow make?'.",
      "Pick an animal and I'll make the sound!",
    ],
    color: [
      "Say a color like red, blue, or green.",
      "Try mixing colors: say 'red and blue'.",
      "Name your favorite color!",
    ],
    counting: [
      "Say a number like 'seven' or '10'.",
      "Try 'count to 5' or 'count back from 5'.",
      "Say '3 + 2' for a quick sum!",
    ],
    general: [],
  };
  const modeTips = byMode[mode] || [];
  return `${rand(general)} ${modeTips.length ? rand(modeTips) : ""}`.trim();
}

async function aiReply(message: string, mode: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return generalCoaching(mode);

  try {
    const system = `You are a friendly, encouraging tutor in a voice-enabled learning app for autistic children. \n- Keep answers short (1-2 sentences), calm, and positive.\n- Use simple words and speak slowly.\n- If mode is animal: encourage naming common farm animals and optionally include the animal sound.\n- If mode is color: help identify basic colors and color mixing.\n- If mode is counting: help count small numbers up to 20 and simple addition.\n- Avoid long lists and complex language.`;

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.6,
        max_tokens: 80,
        messages: [
          { role: "system", content: system },
          { role: "user", content: `mode: ${mode}\nchild said: ${message}` },
        ],
      }),
    });

    if (!res.ok) return generalCoaching(mode);
    const data = await res.json();
    const content: string = data?.choices?.[0]?.message?.content ?? generalCoaching(mode);
    return content.trim();
  } catch (err) {
    return generalCoaching(mode);
  }
}

async function generateReply(message: string, mode: string): Promise<string> {
  const text = clean(message);

  if (mode === "animal") {
    const r = replyAnimal(text);
    if (r) return r;
  }
  if (mode === "color") {
    const r = replyColor(text);
    if (r) return r;
  }
  if (mode === "counting") {
    const r = replyCounting(text);
    if (r) return r;
  }

  // If nothing matched, try AI if configured, else provide general guidance.
  return aiReply(message, mode);
}

export async function POST(req: NextRequest) {
  try {
    const { message, mode } = await req.json();
    const text = String(message ?? "");
    const m = String(mode ?? "general");

    const reply = await generateReply(text, m);

    return new Response(JSON.stringify({ reply }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: "Bad request" }), { status: 400 });
  }
}
