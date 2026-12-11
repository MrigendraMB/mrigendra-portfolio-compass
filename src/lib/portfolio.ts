// Replace these values here when your public contact details change.
export const profile = {
  name: "Mrigendra Man Baidhya",
  email: "mrigendra.baidhya@gmail.com",
  linkedin: "https://www.linkedin.com/in/mrigendra-man-baidhya/",
  github: "https://github.com/mrigendramb",
  // Supply public/cv.pdf to activate the CV download.
  cvAvailable: false,
  cvUrl: "/cv.pdf",
};
export const projects = [
  {
    id: "attention",
    number: "01",
    category: "COMPUTER VISION · CAPSTONE",
    title: "Student Attention Analysis",
    name: "Vision-Based Student Attention Analysis System",
    description:
      "Exploring student attention through webcam-based visual cues, a local language model, and a practical analytics dashboard.",
    stack: ["Python", "OpenCV", "MediaPipe", "Ollama", "Streamlit"],
    detail:
      "A vision-based pipeline using OpenCV and MediaPipe, paired with Qwen 2.5 1.5B running locally through Ollama. Streamlit and Matplotlib bring observations into an accessible dashboard. Visual cues are estimates, not definitive measures of attention.",
  },
  {
    id: "attendance",
    number: "02",
    category: "PYTHON · AUTOMATION",
    title: "Facial Recognition Attendance",
    name: "Digital Facial Recognition Attendance System",
    description:
      "A Python attendance workflow that connects facial recognition with structured, exportable attendance records.",
    stack: ["Python", "OpenCV", "CSV", "SQL"],
    detail:
      "Built a facial-recognition attendance workflow with OpenCV, CSV records and relational storage using MySQL / SQLite. The focus is connecting computer vision to a useful, everyday administrative task.",
  },
  {
    id: "ml",
    number: "03",
    category: "MACHINE LEARNING · DATA",
    title: "ML & Data Science Projects",
    name: "ML & Data Projects",
    description:
      "Student dropout classification and wildfire regression models built with scikit-learn and Pandas.",
    stack: ["Python", "scikit-learn", "Pandas", "Classification", "Regression"],
    detail:
      "Hands-on classification and regression work with scikit-learn and Pandas, covering student dropout classification and wildfire regression models.",
  },
] as const;

// Deliberately local fallback, not an LLM or live retrieval API.
// When connecting /api/chat, send ALL prior message.parts, not only the last question.
export function getFallbackAnswer(question: string): { text: string; sources: string[] } {
  const q = question.toLowerCase();
  if (/capstone|attention|qwen|mediapipe/.test(q))
    return {
      text: "**His capstone focuses on vision-based student attention analysis.** It combines Python, OpenCV and MediaPipe with a locally run Qwen 2.5 1.5B model through Ollama. A Streamlit dashboard and Matplotlib visualizations present the observations.\n\nThe goal is practical attention analysis, not claiming that visual cues can definitively measure engagement.",
      sources: ["Capstone brief", "Project 01"],
    };
  if (/ready|intern|job|role|hire|python|skills|linux/.test(q))
    return {
      text: "**Mrigendra is seeking Software, Python, and AI/ML developer roles.** He is a final-year BSc (Hons) Computer Science student specializing in AI at Taylor’s University (IIMS).\n\nHis project experience covers Python, Linux, computer vision, scikit-learn and web dashboards. He is available now and ready to contribute through hands-on engineering work.",
      sources: ["Education", "Skills & availability"],
    };
  if (/contact|email|linkedin|location|nepal/.test(q))
    return {
      text: `He is based in **Patan, Nepal**. You can reach him at [${profile.email}](mailto:${profile.email}) or connect on [LinkedIn](${profile.linkedin}).`,
      sources: ["Contact details"],
    };
  if (/project|build|ml|work/.test(q))
    return {
      text: "**Three areas of hands-on work:**\n\n1. **Student attention analysis:** OpenCV, MediaPipe, local Qwen / Ollama and Streamlit.\n2. **Facial recognition attendance:** Python and OpenCV with CSV and SQL attendance records.\n3. **ML & data:** student dropout classification and wildfire regression using scikit-learn and Pandas.\n\nThese are practical projects focused on real implementation.",
      sources: ["Project 01", "Project 02", "Project 03"],
    };
  return {
    text: "Mrigendra is a final-year **Computer Science student specializing in AI**, based in Patan, Nepal. His interests include software development, machine learning, computer vision and Python applications.\n\nYou can ask here about his projects, education, job interests and contact details. For anything else, please reach out directly.",
    sources: ["Portfolio overview"],
  };
}
