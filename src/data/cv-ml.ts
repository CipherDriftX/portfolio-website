// The ML CV: the model-side twin of src/data/cv.ts (which stays the AI
// engineering CV and the one the site, schema and llms files use).
// For ML, RL and evals roles: Mercor and similar platforms, ML labs.
//
// Printed by `npm run cv` with the same template as the main CV into
// public/cv-ml.pdf (US Letter, no photo) and public/cv-ml-a4.pdf (A4, photo).
// Not linked from any page yet, and vercel.json sends noindex for both.
// Same rules as cv.ts: every number from a repo or the owner, no phone.
//
// Type-only import, so plain Node can still load this file.
import type { Cv } from "./cv";

export const cvMl: Cv = {
  updated: "2026-12-06",
  headline: "ML, RL, model evals + AI security",
  summary:
    "AI engineer who builds learning systems and tests them hard: Bayesian models, bandits and RL, world models, and adversarial evals for LLMs. Now researching world models for fast drones.",
  experience: [
    {
      title: "AI Researcher",
      org: "Istanbul Big Data Research Center, Bahçeşehir University",
      when: "Jun 2026 – Present",
      bullets: [
        "Research world models (V-JEPA) so a drone closing at 100–200 m/s spots aircraft only **1–5 px** wide in time.",
        "Designed a learned sky model, a collision HMM and an extreme-value stop rule for **1 false alert per flight hour**.",
        "Pre-registered the test on Amazon's AOT video (**5.9M** frames, 165 h): fixed hypotheses, kill tests, sealed test split.",
      ],
    },
    {
      title: "AI Engineer, part-time",
      org: "MacroLOC",
      when: "Nov 2026 – Present",
      bullets: [],
    },
    {
      title: "Founder",
      org: "Plarix",
      when: "Mar 2026 – Jul 2026",
      blurb: "Security testing for AI agents. Open source: [github.com/plarix-ai](https://github.com/plarix-ai)",
      bullets: [
        "Built a red-teaming evaluator: BM25 attack retrieval, runs on model endpoints, scored reproducible reports.",
        "Created an [82-attack prompt-injection dataset](/work/prompt-injection-db/) and [AFB](https://github.com/plarix-ai/afb-spec), an open agent-failure taxonomy mapped to OWASP.",
        "Built [WyScan](/work/wyscan/) (**20** critical issues in agent repos with **540k+** stars) and [Wyatt](/work/wyatt/) (Rust runtime, blocked **17/17** attacks).",
      ],
    },
    {
      title: "Co-founder",
      org: "[Relicon](/work/relicon/)",
      when: "Jun 2025 – Nov 2025",
      blurb: "Self-improving video ad engine for small DTC brands. 3 investors, 7 design partners and customers.",
      bullets: [],
    },
  ],
  projects: [
    {
      title: "[Relicon learning engine](https://github.com/aegix-ai/relicon/tree/feat/self-improving-engine)",
      org: "Bandit learner for ad creative, Python",
      when: "2026",
      bullets: [
        "Hierarchical Bayesian funnel model drives Thompson-sampling batches over an evolutionary search of ad designs.",
        "In a market simulator (12 scenarios × 3 seeds): **49%** of oracle return vs 20–21% for 3 baselines, lowest regret.",
      ],
    },
    {
      title: "[MCP Server Evals](https://github.com/CipherDriftX/mcp-server-evals)",
      org: "Eval harness for LLM tool use, Python",
      when: "2026",
      bullets: [
        "Checks tools against the MCP spec and measures token cost per request: 296 to **51,292** across 30 popular servers.",
      ],
    },
    {
      title: "[FindFast](https://github.com/CipherDriftX/findfast)",
      org: "Word index in C++17, team project",
      when: "2026",
      bullets: [
        "Hash table with separate chaining, benchmarked against AVL and open addressing; 20/20 tests, sanitizer clean.",
      ],
    },
  ],
  education: [
    {
      title: "Bahçeşehir University",
      org: "B.Sc. Artificial Intelligence Engineering, Istanbul",
      when: "Sep 2024 – Jun 2028 (expected)",
      bullets: [],
    },
  ],
  honors: [
    "**2nd place**, RoboCup IranOpen 2017, Rescue Simulation league (international RoboCup event, Tehran)",
    "**1st place**, FarzCup 2017, Rescue Simulation (inter-school competition of SAMPAD, Iran's gifted schools)",
  ],
  skills: [
    ["Machine learning", "Bayesian inference, bandits (Thompson sampling), evolutionary search, experiment design"],
    ["Deep learning", "PyTorch, NumPy, pandas, transformers, world models (V-JEPA), computer vision (OpenCV)"],
    ["RL", "MDPs, policy gradients (PPO), exploration vs exploitation, reward design, MuJoCo"],
    ["Evals", "LLM evals, scoring rubrics, benchmark design, prompt injection, jailbreaks, agent threat modeling"],
    ["Math", "Linear algebra, calculus, probability and statistics, optimization, differential equations, discrete math"],
    ["Languages", "Python, C/C++, Rust, Go, SQL, Bash; Linux, Git, Docker"],
    ["Spoken", "English (fluent, B2+), Persian (native), German (limited working), Turkish (elementary)"],
  ],
};
