const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

router.use(protect);

const callOpenAI = async (messages, systemPrompt) => {
  const { OpenAI } = require('openai');
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const response = await openai.chat.completions.create({
    model: 'gpt-3.5-turbo',
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages
    ],
    max_tokens: 1000,
    temperature: 0.7
  });

  return response.choices[0].message.content;
};

const STUDY_SYSTEM_PROMPT = `You are StudyBot, a friendly and expert AI tutor for students. 
You help with academic subjects, explain concepts simply, generate practice questions, and summarize topics. 
Keep responses clear, structured, and educational. Use examples when helpful. Format with markdown.`;

// Chat with AI
router.post('/chat', async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
      // Mock response for demo
      return res.json({
        success: true,
        message: getMockResponse(req.body.message)
      });
    }

    const { message, history = [] } = req.body;
    const messages = [...history, { role: 'user', content: message }];
    const response = await callOpenAI(messages, STUDY_SYSTEM_PROMPT);
    res.json({ success: true, message: response });
  } catch (err) {
    res.status(500).json({ success: false, message: 'AI service error: ' + err.message });
  }
});

// Explain concept
router.post('/explain', async (req, res) => {
  try {
    const { topic, subject, level = 'simple' } = req.body;
    const prompt = `Explain "${topic}" from ${subject} in a ${level} way. Include key points, examples, and a summary.`;

    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
      return res.json({ success: true, explanation: getMockExplanation(topic) });
    }

    const explanation = await callOpenAI([{ role: 'user', content: prompt }], STUDY_SYSTEM_PROMPT);
    res.json({ success: true, explanation });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Generate viva questions
router.post('/viva-questions', async (req, res) => {
  try {
    const { topic, subject, count = 10, difficulty = 'medium' } = req.body;
    const prompt = `Generate ${count} ${difficulty} difficulty viva/interview questions for the topic "${topic}" from ${subject}. 
    Include the questions and brief answer hints. Format as a numbered list.`;

    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
      return res.json({ success: true, questions: getMockVivaQuestions(topic) });
    }

    const questions = await callOpenAI([{ role: 'user', content: prompt }], STUDY_SYSTEM_PROMPT);
    res.json({ success: true, questions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Summarize topic
router.post('/summarize', async (req, res) => {
  try {
    const { text, type = 'bullet' } = req.body;
    const prompt = `Summarize the following study material in ${type === 'bullet' ? 'bullet points' : 'a paragraph'}. 
    Highlight key concepts:\n\n${text}`;

    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
      return res.json({ success: true, summary: '**Summary:**\n\n• Key concept 1: Important foundational idea\n• Key concept 2: Core mechanism explained\n• Key concept 3: Applications and examples\n• Key concept 4: Related theories\n\n*This is a demo summary. Add your OpenAI API key for real AI summaries.*' });
    }

    const summary = await callOpenAI([{ role: 'user', content: prompt }], STUDY_SYSTEM_PROMPT);
    res.json({ success: true, summary });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Mock responses for demo mode
function getMockResponse(message) {
  const responses = [
    "Great question! Let me explain this concept clearly...\n\n**Key Points:**\n• This is a fundamental concept in your subject\n• It connects to other topics you've studied\n• Practice problems will help solidify understanding\n\n*Note: Connect your OpenAI API key for personalized AI responses!*",
    "I'd be happy to help you understand this topic better!\n\n**Explanation:**\nThis concept involves several important principles that build on each other. Start with the basics and work your way up.\n\n*Add your OpenAI API key in .env for real AI assistance!*",
    "Excellent! Here's a breakdown:\n\n1. **Foundation** - Start with core principles\n2. **Application** - Practice with examples\n3. **Mastery** - Connect concepts together\n\n*This is demo mode. Configure OpenAI API for full AI capabilities!*"
  ];
  return responses[Math.floor(Math.random() * responses.length)];
}

function getMockExplanation(topic) {
  return `## ${topic}\n\n**Simple Explanation:**\nThis is a key topic in your syllabus that requires understanding of fundamental concepts.\n\n**Key Points:**\n• Point 1: Core definition and scope\n• Point 2: How it works in practice\n• Point 3: Common applications\n• Point 4: Important formulas or rules\n\n**Example:**\nImagine a real-world scenario where this concept applies...\n\n**Summary:**\n${topic} is important because it connects multiple concepts and frequently appears in exams.\n\n*Configure your OpenAI API key for personalized AI explanations!*`;
}

function getMockVivaQuestions(topic) {
  return `**Viva Questions for: ${topic}**\n\n1. What is the definition of ${topic}? *(Answer: Define the core concept)*\n2. Explain the working principle with an example. *(Answer: Describe mechanism with real example)*\n3. What are the key types/classifications? *(Answer: List main categories)*\n4. How does this differ from related concepts? *(Answer: Compare and contrast)*\n5. What are practical applications? *(Answer: Real-world uses)*\n6. What are common mistakes students make? *(Answer: Typical misconceptions)*\n7. Derive the main formula/equation. *(Answer: Step-by-step derivation)*\n8. What are the limitations? *(Answer: Boundary conditions)*\n9. How does temperature/pressure/other factors affect it? *(Answer: Variable analysis)*\n10. What is the historical significance? *(Answer: Discovery and evolution)*\n\n*Add OpenAI API key for topic-specific questions!*`;
}

module.exports = router;
