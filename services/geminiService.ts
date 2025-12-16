import { GoogleGenAI } from "@google/genai";
import { User, AttendanceRecord, UserRole } from "../types";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY is missing");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateAttendanceReport = async (
  students: User[],
  attendance: AttendanceRecord[]
): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "Error: API Key missing.";

  const studentDataStr = JSON.stringify(students.filter(s => s.role === UserRole.STUDENT));
  const attendanceDataStr = JSON.stringify(attendance);

  const prompt = `
    You are an AI assistant for the CDC (Centers for Disease Control and Prevention) Training Department.
    Generate a professional, brief executive summary report based on the following data.
    
    1. Analyze the approval status of students.
    2. Analyze the attendance records (who attended, method of verification).
    3. Flag any security concerns (e.g., unapproved students attempting login, though this data might just show approved ones).
    4. Provide a "Training Readiness Score" (0-100%) based on participation.

    Student Data: ${studentDataStr}
    Attendance Logs: ${attendanceDataStr}

    Format the output as a Markdown report with headers. Keep it professional and authoritative.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "No report generated.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Failed to generate report due to an AI service error.";
  }
};