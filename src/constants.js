import { GoogleGenerativeAI } from "@google/generative-ai";

// --- THEME COLOR DEFINITIONS ---
export const themes = {
  pro: {
    bg: "#121212",
    accent: "#007bff", // Professional Blue
    card: "#1a1a1a",
    text: "#ffffff"
  },
  cyber: {
    bg: "#0b0f17",
    accent: "#2563eb",    // Calm Slate Blue
    secondary: "#93c5fd", // Soft Sky Blue
    card: "#111827",
    text: "#e2e8f0",
    glow: "0 6px 20px rgba(0, 0, 0, 0.35)"
  }
};

// --- GLOBAL LANGUAGE LIST (50+ Languages) ---
export const LANGUAGES = [
  "English", "Hindi", "Gujarati", "Tamil", "Telugu", "Kannada", "Malayalam", 
  "Marathi", "Bengali", "Punjabi", "Urdu", "Odia", "Assamese", "Maithili", "Sanskrit",
  "Spanish", "French", "German", "Mandarin Chinese", "Japanese", "Korean", 
  "Russian", "Arabic", "Portuguese", "Italian", "Dutch", "Turkish", 
  "Vietnamese", "Thai", "Indonesian", "Polish", "Ukrainian", "Hebrew", 
  "Swedish", "Norwegian", "Danish", "Finnish", "Greek", "Hungarian", "Czech",
  "Romanian", "Bulgarian", "Serbian", "Croatian", "Slovak", "Lithuanian",
  "Latvian", "Estonian", "Slovenian", "Persian", "Pashto", "Swahili", "Amharic"
];

// --- GLOBAL CONFIGURATION ---
// We export these so other files can use the same AI instance
export const API_KEY = process.env.REACT_APP_GEMINI_API_KEY;
export const genAI = new GoogleGenerativeAI(API_KEY);

// --- LOADING MESSAGES ---
export const LOADING_MESSAGES = [
  "Reading file content...",
  "Analyzing legal jargon...",
  "Identifying high-risk clauses...",
  "Checking for red flags...",
  "Scanning for hidden liabilities...",
  "Finalizing your diagnostic report..."
];