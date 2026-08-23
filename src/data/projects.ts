import type { Project } from "../types/index.js";

export const projects: Project[] = [
  {
    name: "CTF Platform",
    description:
      "Jeopardy-style cybersecurity competition platform with real-time leaderboard, flag validation, and complete challenge infrastructure.",
    longDescription: [
      "Built a Jeopardy-style cybersecurity competition platform with a real-time leaderboard, flag validation, and complete challenge infrastructure.",
      "Powered a national event with 150+ participants across India and 100k+ impressions on Unstop.",
    ],
    technologies: ["Next.js", "Convex", "React", "TypeScript"],
    github: "https://github.com/ShreyanshVishwakarma/ctf",
    demo: "https://ctf-seven-kappa.vercel.app/",
    year: "2026",
    features: ["Real-time leaderboard", "Flag validation", "Complete challenge infrastructure"],
  },
  {
    name: "LandTrust",
    description:
      "Blockchain-based land registry on Ethereum — secure property transactions, decentralized ownership verification, and immutable land records.",
    longDescription: [
      "Blockchain-based land registry on Ethereum — secure property transactions, decentralized ownership verification, and immutable land records.",
      "Represented IIIT Surat through 3 national rounds across 21 IIITs at UDBHAV.",
    ],
    technologies: ["Solidity", "Ethereum", "Next.js", "Blockchain"],
    github: "https://github.com/ShreyanshVishwakarma/LandTrust",
    year: "2026",
    features: ["Grand Finalist @ UDBHAV", "Decentralized ownership verification"],
  },
  {
    name: "SQLBuddy",
    description:
      "The SQL interview prep tool — every query runs against SQLite compiled to WebAssembly, right in the browser.",
    longDescription: [
      "The SQL interview prep tool I built after hating every one on the internet — I use it daily, and so do my friends.",
      "Every query runs against SQLite compiled to WebAssembly, right in the browser. 1.5k+ edge requests within hours of launch from a single Reddit post.",
    ],
    technologies: ["Next.js", "TypeScript", "SQLite WASM", "Monaco", "WebAssembly"],
    github: "https://github.com/ShreyanshVishwakarma/sqlbuddy",
    demo: "https://sqlbuddy-eta.vercel.app/",
    year: "2026",
    features: ["SQLite compiled to WebAssembly", "In-browser query execution"],
  },
  {
    name: "JustChatting",
    description:
      "Real-time chat app with full end-to-end encryption using the native Web Crypto API, friends system, notifications, and offline support.",
    longDescription: [
      "My flagship project — a real-time chat app built purely because I wanted to build it.",
      "Full end-to-end encryption using the native Web Crypto API, with a friends system, notifications, and offline support.",
    ],
    technologies: ["Next.js 15", "TypeScript", "Socket.io", "Convex", "Web Crypto API"],
    github: "https://github.com/ShreyanshVishwakarma/justchatting",
    demo: "https://justchatting-eight.vercel.app",
    year: "2026",
    features: ["End-to-end encryption (Web Crypto)", "Friends system", "Offline support"],
  },
  {
    name: "ScriptSorcery Reimagine",
    description:
      "Award-winning CHANEL concept site with GSAP-powered storytelling, advanced scroll animations, and mobile-first responsive design.",
    longDescription: [
      "Award-winning CHANEL concept site with GSAP-powered storytelling, advanced scroll animations, and mobile-first responsive design.",
      "Won the frontend development competition.",
    ],
    technologies: ["HTML5", "CSS3", "JavaScript", "GSAP", "Bootstrap"],
    github: "https://github.com/ShreyanshVishwakarma/ScriptSorceryReimagineRound1",
    demo: "https://script-sorcery-reimagine-round1.vercel.app",
    year: "2024",
    features: ["Competition Winner", "GSAP scroll animations"],
  },
  {
    name: "Book Store API",
    description:
      "RESTful backend service with JWT auth, bcrypt password hashing, MongoDB persistence, and scalable Express.js architecture.",
    longDescription: [
      "RESTful backend service with JWT auth, bcrypt password hashing, MongoDB persistence, and scalable Express.js architecture.",
    ],
    technologies: ["Node.js", "Express.js", "MongoDB", "JWT", "Mongoose"],
    github: "https://github.com/ShreyanshVishwakarma/Book-store-API",
    year: "2025",
  },
  {
    name: "RustyML",
    description:
      "Machine learning models from scratch in Rust — linear regression, logistic regression, and neural networks without external ML libraries.",
    longDescription: [
      "Machine learning models from scratch in Rust — linear regression, logistic regression, and neural networks without any external ML libraries.",
      "Focused on memory-safe, high-performance implementations.",
    ],
    technologies: ["Rust", "Linear Algebra", "Machine Learning"],
    github: "https://github.com/ShreyanshVishwakarma/RustyML",
    year: "2025",
  },
  {
    name: "RustyTodo",
    description:
      "Cross-platform CLI task manager built in Rust with Serde JSON serialization for data persistence.",
    longDescription: [
      "Cross-platform CLI task manager built in Rust with Serde JSON serialization for data persistence.",
      "Fast, memory-safe, and efficient.",
    ],
    technologies: ["Rust", "Serde", "CLI"],
    github: "https://github.com/ShreyanshVishwakarma/rustytodo",
    year: "2025",
  },
];
