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
    title: "Understanding attention. Through vision.",
    name: "Vision-Based Student Attention Analysis System",
    description:
      "Exploring student attention through webcam-based visual cues, with a local language model and a practical analytics dashboard.",
    stack: ["Python", "OpenCV", "MediaPipe", "Ollama", "Streamlit"],
    detail:
      "A vision-based pipeline using OpenCV and MediaPipe, paired with Qwen 2.5 1.5B running locally through Ollama. Streamlit and Matplotlib bring observations into an accessible dashboard. Visual cues are estimates, not definitive measures of attention.",
  },
  {
    id: "attendance",
    number: "02",
    category: "PYTHON · AUTOMATION",
    title: "Less paperwork. More recognition.",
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
    title: "Real datasets. Practical predictions.",
    name: "ML & Data Projects",
    description: "Student dropout classification and wildfire regression projects.",
    stack: ["Python", "scikit-learn", "Pandas", "RAG"],
    detail:
      "Hands-on classification and regression work with scikit-learn: student dropout classification and wildfire regression models.",
  },
] as const;

