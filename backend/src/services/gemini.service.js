const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Fast & stable Google models with fallbacks for high demand (503/429) spikes
const FALLBACK_MODELS = [
  process.env.GEMINI_MODEL,
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-3.5-flash",
  "gemini-3.8-flash",
].filter(Boolean);

// 1. Generate Quiz Content (MCQs ya Questions Only)
const generateQuizContent = async ({
  textContent = "",
  fileBuffer = null,
  mimeType = "application/pdf",
  difficulty = "medium",
  mode = "mcq",
  questionCount = 10,
  subjectName = "",
  chapterName = "",
}) => {
  // A. Format Instruction (MCQs ya direct Questions)
  const formatInstructions =
    mode === "mcq"
      ? `Generate exactly ${questionCount} MCQs with 4 options each and a correctAnswer.
JSON Structure:
[
  {
    "question": "Question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": "Option A"
  }
]`
      : `Generate exactly ${questionCount} study questions without options.
JSON Structure:
[
  {
    "question": "Question text here?"
  }
]`;

  // B. Complete Prompt
  const prompt = `
You are an expert academic tutor.
Subject: ${subjectName || "General"} | Chapter: ${chapterName || "General"}
Difficulty: ${difficulty.toUpperCase()}

${formatInstructions}

Content / Material:
${fileBuffer ? "Carefully read and analyze the attached document." : textContent}

Rules:
- Respond STRICTLY with a valid JSON array.
- No markdown formatting or extra text outside the JSON.
`;

  // C. Multimodal payload (text + optional file buffer)
  const contents = [prompt];
  if (fileBuffer) {
    contents.push({
      inlineData: {
        data: fileBuffer.toString("base64"),
        mimeType: mimeType || "application/pdf",
      },
    });
  }

  // D. Call Gemini Model with fallback
  let lastError = null;

  for (const modelName of FALLBACK_MODELS) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: { responseMimeType: "application/json" },
      });

      const result = await model.generateContent(contents);
      const text = result.response.text();

      // Clean & parse JSON
      const cleanJson = text.replace(/```json/g, "").replace(/```/g, "").trim();
      const rawData = JSON.parse(cleanJson);

      // Normalize correctAnswer
      const normalizedData = Array.isArray(rawData)
        ? rawData.map((item) => ({
            ...item,
            correctAnswer: item.correctAnswer || item.answer || "",
          }))
        : [];

      if (normalizedData.length > 0) {
        return normalizedData;
      }
    } catch (err) {
      lastError = err;
      // Agar temporary 503 high demand spike ho to thoda wait karke next model try karein
      if (err.message?.includes("503") || err.status === 503) {
        await new Promise((resolve) => setTimeout(resolve, 600));
      }
    }
  }

  throw lastError || new Error("Failed to generate quiz content");
};

// 2. AI Assistant Follow-Up Answer
const askQuizAssistant = async ({ questionsText = "", userQuery }) => {
  const prompt = `
You are a helpful AI study assistant.
${questionsText ? `Study Context:\n${questionsText}\n` : ""}
Student Question: "${userQuery}"

Provide a clear, simple, step-by-step answer in plain language so the student can understand easily.
`;

  let lastError = null;
  for (const modelName of FALLBACK_MODELS) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error("Failed to get assistant answer");
};

// 3. AI Chapter / PDF Summarizer
const summarizeChapterContent = async ({
  chapterTitle = "Chapter",
  materialNames = [],
  fileBuffer = null,
  mimeType = "application/pdf",
}) => {
  const prompt = `
You are an expert academic tutor.
Summarize the study material for "${chapterTitle}".
${materialNames.length > 0 ? `Files in this chapter: ${materialNames.join(", ")}` : ""}

${fileBuffer ? "Carefully read and analyze the attached document." : "Summarize the core concepts of this chapter."}

Respond STRICTLY with a valid JSON object using this exact structure:
{
  "overview": "2-3 sentence clear overview of the topic.",
  "keyTakeaways": ["Key point 1", "Key point 2", "Key point 3", "Key point 4"],
  "importantConcepts": ["Concept/Formula 1: short explanation", "Concept/Formula 2: short explanation"],
  "examTips": ["Exam tip 1", "Exam tip 2"]
}
`;

  const contents = [prompt];
  if (fileBuffer) {
    contents.push({
      inlineData: {
        data: fileBuffer.toString("base64"),
        mimeType: mimeType || "application/pdf",
      },
    });
  }

  let lastError = null;
  for (const modelName of FALLBACK_MODELS) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: { responseMimeType: "application/json" },
      });
      const result = await model.generateContent(contents);
      const cleanJson = result.response
        .text()
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();
      const parsed = JSON.parse(cleanJson);
      if (parsed && parsed.overview) {
        return {
          overview: parsed.overview || "",
          keyTakeaways: Array.isArray(parsed.keyTakeaways) ? parsed.keyTakeaways : [],
          importantConcepts: Array.isArray(parsed.importantConcepts) ? parsed.importantConcepts : [],
          examTips: Array.isArray(parsed.examTips) ? parsed.examTips : [],
        };
      }
    } catch (err) {
      lastError = err;
      if (err.message?.includes("503") || err.status === 503) {
        await new Promise((resolve) => setTimeout(resolve, 600));
      }
    }
  }

  throw lastError || new Error("Failed to summarize chapter material");
};

// 4. AI Flashcards Generator
const generateFlashcardsContent = async ({
  textContent = "",
  fileBuffer = null,
  mimeType = "application/pdf",
  difficulty = "medium",
  count = 10,
  subjectName = "",
  chapterName = "",
}) => {
  const prompt = `
You are an expert academic tutor.
Subject: ${subjectName || "General"} | Chapter: ${chapterName || "General"}
Difficulty: ${String(difficulty).toUpperCase()}

Generate exactly ${count} concise study flashcards for active recall.
Each flashcard must have a clear "front" (question, term, or prompt) and a clear "back" (concise answer or explanation).

Content / Material:
${fileBuffer ? "Carefully read and analyze the attached document." : textContent}

Respond STRICTLY with a valid JSON array using this exact structure:
[
  {
    "front": "Question or key concept?",
    "back": "Clear, concise answer or explanation."
  }
]
`;

  const contents = [prompt];
  if (fileBuffer) {
    contents.push({
      inlineData: {
        data: fileBuffer.toString("base64"),
        mimeType: mimeType || "application/pdf",
      },
    });
  }

  let lastError = null;
  for (const modelName of FALLBACK_MODELS) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: { responseMimeType: "application/json" },
      });
      const result = await model.generateContent(contents);
      const cleanJson = result.response
        .text()
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();
      const rawData = JSON.parse(cleanJson);
      if (Array.isArray(rawData) && rawData.length > 0) {
        return rawData
          .map((c) => ({
            front: String(c.front || c.question || "").trim(),
            back: String(c.back || c.answer || "").trim(),
          }))
          .filter((c) => c.front && c.back);
      }
    } catch (err) {
      lastError = err;
      if (err.message?.includes("503") || err.status === 503) {
        await new Promise((resolve) => setTimeout(resolve, 600));
      }
    }
  }

  throw lastError || new Error("Failed to generate flashcards");
};

module.exports = {
  generateQuizContent,
  askQuizAssistant,
  summarizeChapterContent,
  generateFlashcardsContent,
};
