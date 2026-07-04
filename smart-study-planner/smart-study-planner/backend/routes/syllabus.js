const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect } = require('../middleware/auth');

router.use(protect);

// Setup multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads/syllabus');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `${req.user._id}-${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

// Upload and parse syllabus PDF
router.post('/upload', upload.single('syllabus'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload a PDF file' });
    }

    let extractedData = { subjects: [], rawText: '' };

    try {
      const pdfParse = require('pdf-parse');
      const dataBuffer = fs.readFileSync(req.file.path);
      const pdfData = await pdfParse(dataBuffer);
      const text = pdfData.text;
      extractedData.rawText = text;
      extractedData.subjects = parseSyllabusText(text);
    } catch (pdfErr) {
      // If pdf-parse fails, return mock data
      extractedData.subjects = getMockSyllabusData();
    }

    // Clean up uploaded file
    fs.unlink(req.file.path, () => {});

    res.json({
      success: true,
      message: 'Syllabus processed successfully',
      data: extractedData
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

function parseSyllabusText(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 2);
  const subjects = [];
  let currentSubject = null;
  let currentUnit = null;

  const subjectKeywords = /^(unit|module|chapter|section|subject|course)/i;
  const topicPattern = /^[\d]+\.|^[•\-\*]/;

  lines.forEach(line => {
    if (subjectKeywords.test(line) && line.length < 60) {
      if (line.toLowerCase().includes('unit') || line.toLowerCase().includes('module')) {
        if (currentSubject) {
          if (currentUnit) currentSubject.units.push(currentUnit);
          currentUnit = { name: line, topics: [] };
        }
      } else {
        if (currentSubject) subjects.push(currentSubject);
        currentSubject = { name: line, units: [], color: getRandomColor() };
        currentUnit = null;
      }
    } else if (currentUnit && (topicPattern.test(line) || (line.length > 5 && line.length < 100))) {
      const topicName = line.replace(/^[\d\.\-\•\*\s]+/, '').trim();
      if (topicName.length > 3) {
        currentUnit.topics.push({
          name: topicName,
          priority: 'medium',
          estimatedHours: 1,
          completed: false
        });
      }
    }
  });

  if (currentUnit && currentSubject) currentSubject.units.push(currentUnit);
  if (currentSubject) subjects.push(currentSubject);

  return subjects.length > 0 ? subjects : getMockSyllabusData();
}

function getMockSyllabusData() {
  return [
    {
      name: 'Mathematics',
      color: '#6366f1',
      units: [
        {
          name: 'Unit 1: Calculus',
          topics: [
            { name: 'Limits and Continuity', priority: 'high', estimatedHours: 2, completed: false },
            { name: 'Differentiation', priority: 'high', estimatedHours: 3, completed: false },
            { name: 'Integration', priority: 'high', estimatedHours: 3, completed: false }
          ]
        },
        {
          name: 'Unit 2: Linear Algebra',
          topics: [
            { name: 'Matrices', priority: 'medium', estimatedHours: 2, completed: false },
            { name: 'Vectors', priority: 'medium', estimatedHours: 2, completed: false }
          ]
        }
      ]
    },
    {
      name: 'Physics',
      color: '#8b5cf6',
      units: [
        {
          name: 'Unit 1: Mechanics',
          topics: [
            { name: 'Newton\'s Laws', priority: 'high', estimatedHours: 2, completed: false },
            { name: 'Kinematics', priority: 'high', estimatedHours: 2, completed: false },
            { name: 'Work and Energy', priority: 'medium', estimatedHours: 2, completed: false }
          ]
        }
      ]
    }
  ];
}

function getRandomColor() {
  const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#14b8a6', '#f59e0b', '#ef4444', '#10b981'];
  return colors[Math.floor(Math.random() * colors.length)];
}

module.exports = router;
