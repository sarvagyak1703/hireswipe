import Groq from 'groq-sdk';
import type { ParsedResumeData } from './types';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_PROMPT = `You are a professional resume parser. Extract information from the provided resume text and return ONLY a valid JSON object with no markdown fences, no extra commentary, and this exact structure:
{
  "name": "Full Name",
  "title": "Current or Target Job Title",
  "yearsOfExperience": 3,
  "summary": "One concise factual sentence about what this person has actually done — mention years, where they worked, and what they built or owned. No adjectives like passionate/driven/dynamic. No motivational language. Example: '4 yrs across two fintechs, shipped core payments and KYC flows, now moving into senior IC roles.'",
  "techStack": ["React", "Node.js", "Python"],
  "companies": ["Company A", "Company B"],
  "detailedExperience": "Detailed work history in a readable format. Include roles, responsibilities, and key achievements.",
  "education": "Highest Degree, University Name, Year",
  "lookingFor": "What this person is looking for in their next role"
}

Rules:
- yearsOfExperience must be a NUMBER (integer), not a string
- techStack must be an array of technology/tool names only (no versions, no descriptions)
- companies must be an array of company names only
- Return ONLY the raw JSON, nothing else — no backticks, no "json" label`;

export async function parseResumeWithGemini(
  resumeText: string
): Promise<ParsedResumeData> {
  // Trim to ~15,000 chars to stay within context limits
  const trimmedText = resumeText.slice(0, 15000);

  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: `Resume text:\n${trimmedText}` },
    ],
    temperature: 0.1, // Low temp for consistent JSON output
    max_tokens: 1024,
  });

  const rawText = completion.choices[0]?.message?.content ?? '';

  // Strip markdown fences defensively
  const jsonText = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  let parsed: ParsedResumeData;
  try {
    parsed = JSON.parse(jsonText) as ParsedResumeData;
  } catch {
    throw new Error(
      `AI returned non-JSON response: "${jsonText.slice(0, 200)}"`
    );
  }

  // Defensive normalization
  return {
    name: typeof parsed.name === 'string' ? parsed.name : 'Unknown Candidate',
    title: typeof parsed.title === 'string' ? parsed.title : 'Unknown Title',
    yearsOfExperience: Number(parsed.yearsOfExperience) || 0,
    summary: typeof parsed.summary === 'string' ? parsed.summary : '',
    techStack: Array.isArray(parsed.techStack) ? parsed.techStack.slice(0, 12) : [],
    companies: Array.isArray(parsed.companies) ? parsed.companies.slice(0, 6) : [],
    detailedExperience:
      typeof parsed.detailedExperience === 'string' ? parsed.detailedExperience : '',
    education: typeof parsed.education === 'string' ? parsed.education : '',
    lookingFor: typeof parsed.lookingFor === 'string' ? parsed.lookingFor : '',
  };
}
