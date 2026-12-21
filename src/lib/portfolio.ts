// Verified public portfolio data shared across public routes.
// Private/system prompt instructions and full representative context live server-side in src/data/profile.json.
export const profile = {
  name: "Mrigendra Man Baidhya",
  shortName: "Mrigendra",
  intro: "I'm Mrigendra, a Computer Science student interested in software development and AI/ML.",
  role: "Full-Stack Developer with AI Engineering Capabilities",
  location: "Kathmandu, Nepal",
  email: "mrigendra.baidhya@gmail.com",
  linkedin: "https://www.linkedin.com/in/mrigendra-man-baidhya/",
  github: "https://github.com/MrigendraMB",
  portfolioUrl: "https://www.mrigendramb.com.np/",
  tableauProfile: "https://public.tableau.com/app/profile/mrigendra.man.baidhya7776/vizzes",
  availability: {
    summary: "Open to internships, full-time roles, and remote opportunities",
    types: ["Internships", "Full-Time", "Remote"] as const,
    industrialTraining: "8 months (January - August 2027)",
    expectedGraduation: "Late 2027",
  },
  education: {
    degree: "Bachelor of Computer Science (BCS)",
    institution: "IIMS (affiliated with Taylor's University)",
    academicStatus: "Completed all academic modules",
    industrialTraining: "8-month industrial training requirement (Jan - Aug 2027)",
    expectedGraduation: "Late 2027",
  },
  languages: [
    { name: "English", level: "Fluent" },
    { name: "Nepali", level: "Fluent" },
    { name: "Hindi", level: "Conversational" },
    { name: "Newari", level: "Understands (does not speak)" },
  ] as const,
  strengths: [
    "Fast learner",
    "Curious and analytical",
    "Interpersonal and teamwork skills",
    "Helpful and collaborative",
    "Adaptable",
    "Ambitious",
    "Punctual",
  ] as const,
  personalInterests: [
    "Playing acoustic guitar",
    "Listening to music",
    "Occasional hiking",
    "Following smartphones, laptops, GPUs & tech launches",
  ] as const,
  cvAvailable: true,
  cvUrl: "/cv.pdf",
};

export type SkillCategory = {
  id: string;
  title: string;
  honestyNote: string;
  items: { name: string; context: string }[];
};

export const skillCategories: SkillCategory[] = [
  {
    id: "programming",
    title: "Programming & Development",
    honestyNote:
      "Can read and understand code reasonably well; still building fluency implementing full applications independently.",
    items: [
      { name: "Python", context: "Academic & project exposure" },
      { name: "HTML / CSS", context: "Academic & project exposure" },
      { name: "JavaScript / TypeScript", context: "Developing full-stack fluency" },
      { name: "React / TanStack Start", context: "Applied in portfolio project" },
      { name: "SQL", context: "Academic & project exposure" },
    ],
  },
  {
    id: "ai-ml",
    title: "AI & Machine Learning",
    honestyNote:
      "Academic coursework and project exposure; continuing to deepen practical engineering depth.",
    items: [
      { name: "Machine Learning & Deep Learning", context: "Academic & project exposure" },
      { name: "Computer Vision & OpenCV", context: "Academic & project exposure" },
      { name: "Natural Language Processing", context: "Academic & project exposure" },
      { name: "scikit-learn & Pandas", context: "Academic coursework" },
    ],
  },
  {
    id: "llm",
    title: "LLM Engineering",
    honestyNote:
      "Hands-on project integration with local models, APIs, and retrieval pipelines currently in progress.",
    items: [
      { name: "Generative AI & Local LLMs", context: "Integrated Qwen (~3.5B)" },
      { name: "Gemini API", context: "Integrated in portfolio assistant" },
      { name: "Retrieval-Augmented Generation (RAG)", context: "Active Nepal Labour Law build" },
      { name: "BM25, Vector Retrieval & Reranking", context: "Planned / active RAG pipeline" },
      { name: "AI Agents", context: "Active technical interest" },
    ],
  },
  {
    id: "dataviz",
    title: "Data Visualization",
    honestyNote:
      "Decent / intermediate Tableau ability focused on dashboards, visual clarity, and communicating insights.",
    items: [
      { name: "Tableau", context: "Decent / intermediate" },
      { name: "Dashboard Creation", context: "Published on Tableau Public" },
      { name: "Charts, Graphs & Visual Storytelling", context: "Communicating insights" },
      { name: "Recharts / Matplotlib", context: "Project-based visualization" },
    ],
  },
  {
    id: "hardware",
    title: "Computer Hardware",
    honestyNote:
      "Confident with component-level troubleshooting and upgrades; does not perform soldering or board-level repairs.",
    items: [
      { name: "PC & Laptop Troubleshooting", context: "Confident / hands-on" },
      { name: "RAM, CPU & GPU Replacement", context: "Confident / hands-on" },
      { name: "Hardware & GPU Architecture Trends", context: "Ongoing interest" },
    ],
  },
  {
    id: "tools",
    title: "Tools & Technologies",
    honestyNote:
      "Used across academic projects, full-stack development, and active self-directed builds.",
    items: [
      { name: "Git & GitHub", context: "Version control" },
      { name: "FastAPI & Streamlit", context: "RAG & Python tooling" },
      { name: "Upstash Redis", context: "Session & rate-limit storage" },
      { name: "Cloudflare Turnstile & Vercel", context: "Deployment & security" },
    ],
  },
];

export type ProjectStatus = "completed" | "in-progress" | "active" | "published";

export type PortfolioProject = {
  id: "attention" | "rag" | "pugyolink" | "rentrasid" | "portfolio" | "portfolio-v1" | "tableau";
  number: string;
  category: string;
  status: ProjectStatus;
  statusLabel: string;
  title: string;
  name: string;
  tagline?: string;
  featured?: boolean;
  description: string;
  contribution?: string;
  stack: string[];
  detail: string;
  githubUrl?: string;
  liveUrl?: string;
  liveLabel?: string;
};

export const projects: PortfolioProject[] = [
  {
    id: "pugyolink",
    number: "01",
    category: "FEATURED · FULL-STACK FILE SHARING",
    status: "completed",
    statusLabel: "Completed",
    featured: true,
    title: "PugyoLink",
    name: "PugyoLink",
    tagline: "Send it. It's there.",
    description:
      "A full-stack file-sharing platform that allows users to upload files and share them through secure, customizable links. It supports guest uploads, Google authentication, direct-to-cloud storage uploads, expiring links, password protection, and download limits.",
    stack: [
      "React",
      "TypeScript",
      "Node.js",
      "Express",
      "Supabase",
      "PostgreSQL",
      "Backblaze B2",
      "AWS S3 SDK",
    ],
    detail:
      "A full-stack file-sharing platform that allows users to upload files and share them through secure, customizable links. It supports guest uploads, Google authentication, direct-to-cloud storage uploads, expiring links, password protection, and download limits.",
    githubUrl: "https://github.com/MrigendraMB/PugyoLink--File-Sharing",
    liveUrl: "https://pugyolink-file-sharing.onrender.com",
    liveLabel: "Live Demo",
  },
  {
    id: "attention",
    number: "02",
    category: "GROUP CAPSTONE · COMPUTER VISION & LLM",
    status: "completed",
    statusLabel: "Completed · Group Capstone",
    title: "Vision-Based Student Attention Analysis System",
    name: "Vision-Based Student Attention Analysis System",
    description:
      "A computer vision-based group capstone system designed to analyze student attention in classroom recordings and provide teachers with insights.",
    contribution:
      "My primary contribution was integrating the LLM layer using a locally running Qwen model (~3.5B parameters). Computer vision and attention analysis modules were developed collaboratively with my group.",
    stack: ["Python", "Qwen (~3.5B)", "Local LLM", "Computer Vision"],
    detail:
      "Completed group capstone project. Rather than claiming sole ownership of the entire system, my specific role focused on integrating a locally hosted ~3.5B Qwen language model to turn classroom attention observations into readable insights for teachers, working alongside teammates who handled the computer vision pipeline.",
    githubUrl: "https://github.com/MrigendraMB/Student-Attention-Analysis",
  },
  {
    id: "rag",
    number: "03",
    category: "AI ENGINEERING · IN PROGRESS",
    status: "in-progress",
    statusLabel: "In Progress · ~50% Complete",
    title: "Nepal Labour Law RAG System",
    name: "Nepal Labour Law RAG System",
    description:
      "A Retrieval-Augmented Generation application in progress to answer questions about Nepalese labour law grounded in legal documents.",
    stack: ["FastAPI", "Streamlit", "PDF Ingestion", "BM25", "Vector Retrieval", "Reranking"],
    detail:
      "An ongoing build rather than a finished product. The target architecture pairs a FastAPI backend and Streamlit interface with PDF ingestion, BM25 lexical search, dense vector retrieval, reranking, and formal RAG evaluation on Nepalese labour law texts.",
    githubUrl: "https://github.com/MrigendraMB/RAG_System",
  },
  {
    id: "rentrasid",
    number: "04",
    category: "CIVIC-FINTECH · BILINGUAL EN/ने",
    status: "in-progress",
    statusLabel: "In Progress · Pending",
    title: "RentRasid — Bilingual Civic-Fintech Rental App",
    name: "RentRasid — Bilingual Civic-Fintech Rental App",
    description:
      "A mobile-first, EN/ने platform for rental tracking and tax-ready receipts in Nepal, including landlord/tenant workflows, QR onboarding, itemized utility billing, payment proof uploads, and theme support.",
    stack: ["TypeScript", "React", "Bilingual EN/ने"],
    detail:
      "Pending mobile-first civic-fintech rental application tailored for Nepal with English and Nepali support, landlord/tenant workflows, QR onboarding, itemized utility billing, payment proof uploads, tax-ready receipts, and theme support.",
  },
  {
    id: "portfolio",
    number: "05",
    category: "FULL-STACK · AI ASSISTANT",
    status: "active",
    statusLabel: "Active · Full-Stack & AI",
    title: "Personal Portfolio v2 & AI Representative",
    name: "Personal Portfolio Website (v2)",
    description:
      "An interactive portfolio showcasing my background, honest skill profile, Tableau work, and a server-backed Gemini chatbot with Redis session memory.",
    stack: ["React 19", "TypeScript", "TanStack Start", "Gemini API", "Upstash Redis", "Turnstile"],
    detail:
      "Built on TanStack Start and Nitro for deployment at mrigendramb.com.np. Features a private server-only profile context, rolling conversation summaries across visitor turns, IP-based rate limiting, and prompt-injection safeguards.",
    githubUrl: "https://github.com/MrigendraMB/mrigendra-portfolio-compass",
    liveUrl: "https://www.mrigendramb.com.np/",
  },
  {
    id: "portfolio-v1",
    number: "06",
    category: "FRONTEND PROTOTYPE · ARCHIVE",
    status: "completed",
    statusLabel: "Completed · Prototype",
    title: "Personal Portfolio v1 (Profile Vault Heist)",
    name: "Personal Portfolio v1 (Profile Vault Heist)",
    description:
      "Initial themed frontend portfolio prototype built to validate interactive UI concepts and deployment workflows.",
    stack: ["Frontend", "Interactive UI", "Vercel"],
    detail:
      "Earlier frontend portfolio prototype (Profile Vault Heist) built to test interactive UI concepts and deployment workflows before creating Personal Portfolio v2.",
    liveUrl: "https://profile-vault-heist.vercel.app",
  },
  {
    id: "tableau",
    number: "07",
    category: "DATA VISUALIZATION · TABLEAU",
    status: "published",
    statusLabel: "Published · Tableau Public",
    title: "Tableau Data Visualizations",
    name: "Tableau Public Dashboards & Visual Stories",
    description:
      "Interactive dashboards and visual presentations created in Tableau to translate multi-dimensional datasets into clear operational summaries.",
    stack: ["Tableau Public", "Dashboards", "Charts & Graphs", "Data Storytelling"],
    detail:
      "Includes three publicly listed Tableau Public workbooks: LosAngeles Domestic Violance Analysis, NYC Resturant Health Inspection, and Chicago Crashes analysis and visualization. Visit my Tableau Public profile to inspect the interactive dashboards directly.",
    liveUrl: "https://public.tableau.com/app/profile/mrigendra.man.baidhya7776/vizzes",
  },
];

export type TableauWorkbook = {
  id: string;
  title: string;
  shortTitle: string;
  viewName: string;
  url: string;
  views: number;
  scope: "Individual" | "Group Assignment";
};

// Verified live from https://public.tableau.com/public/apis/workbooks?profileName=mrigendra.man.baidhya7776
export const tableauWorkbooks: TableauWorkbook[] = [
  {
    id: "LosAngelesDomesticViolanceAnalysis",
    title: "LosAngeles Domestic Violance Analysis",
    shortTitle: "LA Domestic Violence",
    viewName: "Dashboard 1",
    url: "https://public.tableau.com/views/LosAngelesDomesticViolanceAnalysis/Dashboard1",
    views: 3,
    scope: "Individual",
  },
  {
    id: "NYCResturantHealthInspection_17976885367080",
    title: "NYC Resturant Health Inspection",
    shortTitle: "NYC Restaurant Health",
    viewName: "Dashboard 1",
    url: "https://public.tableau.com/views/NYCResturantHealthInspection_17976885367080/Dashboard1",
    views: 1,
    scope: "Individual",
  },
  {
    id: "ChicagoCrashesanalysisandvisualization",
    title: "Chicago Crashes analysis and visualization",
    shortTitle: "Chicago Crashes",
    viewName: "D1 What is happening",
    url: "https://public.tableau.com/views/ChicagoCrashesanalysisandvisualization/D1Whatishappening",
    views: 4,
    scope: "Individual",
  },
];

// Genuine academic/project milestone counts used in the Recharts overview (zero fabricated metrics).
export const portfolioStatusSummary = [
  { status: "Completed Projects", count: 3 },
  { status: "In Progress / Pending", count: 2 },
  { status: "Active Full-Stack", count: 1 },
  { status: "Tableau Workbooks", count: tableauWorkbooks.length },
] as const;

// Deterministic offline/fallback helper used when server API env vars are unconfigured in local previews or unit tests.
export function getFallbackAnswer(question: string): { text: string; sources: string[] } {
  const q = question.toLowerCase();
  if (/pugyolink|file[- ]?shar|backblaze|presigned/.test(q))
    return {
      text: "**PugyoLink** (*Send it. It's there.*) is a completed full-stack file-sharing platform supporting guest uploads, Google authentication, direct-to-cloud uploads (Backblaze B2 / AWS S3 SDK), expiring links, password protection, and download limits. Built with React, TypeScript, Node.js, Express, Supabase, and PostgreSQL. [Live Demo](https://pugyolink-file-sharing.onrender.com)",
      sources: ["Project 01", "Completed"],
    };
  if (/capstone|attention|qwen/.test(q))
    return {
      text: "**Vision-Based Student Attention Analysis System** was a completed group capstone project. My primary contribution was integrating the LLM layer using a locally running Qwen model (~3.5B parameters), while teammates built the computer vision and attention-analysis components.",
      sources: ["Project 02", "Group Capstone"],
    };
  if (/rag|labour|labor|law|fastapi|bm25/.test(q))
    return {
      text: "**Nepal Labour Law RAG System** is currently in progress (about halfway complete). The planned architecture includes FastAPI, Streamlit, PDF ingestion, BM25 + vector retrieval, reranking, and RAG evaluation.",
      sources: ["Project 03", "In Progress"],
    };
  if (/tableau|visual|chart|dashboard/.test(q))
    return {
      text: `I have decent/intermediate experience with **Tableau** for dashboards, charts, and communicating insights visually. You can inspect my published workbooks (\`LosAngeles Domestic Violance Analysis\`, \`NYC Resturant Health Inspection\`, and \`Chicago Crashes analysis and visualization\`) on [Tableau Public](${profile.tableauProfile}).`,
      sources: ["Data Visualization", "Tableau Public"],
    };
  if (/skill|stack|python|full-stack|full stack|hardware|job|role|hire|intern|remote/.test(q))
    return {
      text: "My career direction is **Full-Stack Developer with AI Engineering capabilities**, and I'm open to internships, full-time roles, and remote opportunities. I have academic and project exposure to Python, HTML/CSS, JavaScript/TypeScript, OpenCV, scikit-learn, local LLMs (Qwen ~3.5B), and decent/intermediate Tableau skills, plus hands-on PC/laptop hardware troubleshooting (RAM, CPU, GPU upgrades; no soldering). I'm still building independent end-to-end fluency and do not have prior formal professional employment yet.",
      sources: ["Skills & Career Direction"],
    };
  if (/contact|email|linkedin|github|location|kathmandu|nepal/.test(q))
    return {
      text: `I'm based in **Kathmandu, Nepal**. You can reach me at [${profile.email}](mailto:${profile.email}), on [LinkedIn](${profile.linkedin}), or on [GitHub](${profile.github}).`,
      sources: ["Contact details"],
    };
  if (/project|build|work/.test(q))
    return {
      text: "Here are my main projects:\n\n1. **PugyoLink** (Completed — full-stack file-sharing platform with React, TypeScript, Node.js, Express, Supabase, PostgreSQL, Backblaze B2, and AWS S3 SDK).\n2. **Vision-Based Student Attention Analysis System** (Completed group capstone — I integrated the local ~3.5B Qwen LLM).\n3. **Nepal Labour Law RAG System** (In progress, ~50% — FastAPI, Streamlit, PDF ingestion, BM25 + vector retrieval, reranking, evaluation).\n4. **RentRasid** (Pending — bilingual EN/ने civic-fintech rental tracking and tax-ready receipt app for Nepal).\n5. **Personal Portfolio v2** (Active — TanStack Start, Gemini API, Redis memory, Turnstile, Recharts) & **v1 (Profile Vault Heist)**.\n6. **Tableau Data Visualizations** (Published on Tableau Public).",
      sources: ["Projects 01-07"],
    };
  return {
    text: `${profile.intro} I'm studying BCS at IIMS (affiliated with Taylor's University), have completed all academic modules, and have an 8-month industrial training period from January to August 2027 ahead of expected late-2027 graduation.\n\nAsk about my projects, technical skills, Tableau work, career goals, or contact details.`,
    sources: ["Profile overview"],
  };
}
