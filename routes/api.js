import express from 'express';
import User from '../models/User.js';

const router = express.Router();

// Assessment questions
const assessmentQuestions = [
  {
    id: 1,
    question: "How often do you think about your habit/addiction during a typical day?",
    options: [
      { text: "Rarely or never", value: 1 },
      { text: "Sometimes (1-2 times)", value: 2 },
      { text: "Often (3-5 times)", value: 3 },
      { text: "Very often (6+ times)", value: 4 },
      { text: "Almost constantly", value: 5 }
    ]
  },
  {
    id: 2,
    question: "How much does your habit interfere with your daily activities or responsibilities?",
    options: [
      { text: "Not at all", value: 1 },
      { text: "Slightly", value: 2 },
      { text: "Moderately", value: 3 },
      { text: "Significantly", value: 4 },
      { text: "Completely disrupts my life", value: 5 }
    ]
  },
  {
    id: 3,
    question: "How often have you tried to reduce or stop your habit in the past month?",
    options: [
      { text: "Never tried", value: 1 },
      { text: "Once", value: 2 },
      { text: "2-3 times", value: 3 },
      { text: "4-6 times", value: 4 },
      { text: "More than 6 times", value: 5 }
    ]
  },
  {
    id: 4,
    question: "How do you feel when you can't engage in your habit?",
    options: [
      { text: "Fine, no problem", value: 1 },
      { text: "Slightly uncomfortable", value: 2 },
      { text: "Anxious or restless", value: 3 },
      { text: "Very distressed", value: 4 },
      { text: "Extremely agitated or panicked", value: 5 }
    ]
  },
  {
    id: 5,
    question: "How has your habit affected your academic performance?",
    options: [
      { text: "No impact", value: 1 },
      { text: "Minor impact", value: 2 },
      { text: "Moderate impact", value: 3 },
      { text: "Major impact", value: 4 },
      { text: "Severely damaged my grades", value: 5 }
    ]
  },
  {
    id: 6,
    question: "How has your habit affected your relationships with family or friends?",
    options: [
      { text: "No impact", value: 1 },
      { text: "Minor tension", value: 2 },
      { text: "Some arguments or concerns", value: 3 },
      { text: "Damaged several relationships", value: 4 },
      { text: "Lost relationships due to my habit", value: 5 }
    ]
  },
  {
    id: 7,
    question: "How much money do you spend on your habit per week?",
    options: [
      { text: "None or very little", value: 1 },
      { text: "₹100-₹500", value: 2 },
      { text: "₹500-₹1000", value: 3 },
      { text: "₹1000-₹2000", value: 4 },
      { text: "More than ₹2000", value: 5 }
    ]
  },
  {
    id: 8,
    question: "How often do you engage in your habit to cope with stress or negative emotions?",
    options: [
      { text: "Never", value: 1 },
      { text: "Rarely", value: 2 },
      { text: "Sometimes", value: 3 },
      { text: "Often", value: 4 },
      { text: "Always", value: 5 }
    ]
  },
  {
    id: 9,
    question: "Do you hide your habit from others?",
    options: [
      { text: "Never, I'm open about it", value: 1 },
      { text: "Rarely hide it", value: 2 },
      { text: "Sometimes hide it", value: 3 },
      { text: "Often hide it", value: 4 },
      { text: "Always hide it", value: 5 }
    ]
  },
  {
    id: 10,
    question: "How much time do you spend on your habit each day?",
    options: [
      { text: "Less than 30 minutes", value: 1 },
      { text: "30 minutes - 1 hour", value: 2 },
      { text: "1-3 hours", value: 3 },
      { text: "3-6 hours", value: 4 },
      { text: "More than 6 hours", value: 5 }
    ]
  }
];

// Get assessment questions
router.get('/questionnaire', (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  res.json({ questions: assessmentQuestions });
});

// Submit assessment
router.post('/assessment', async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  try {
    const { answers } = req.body;
    
    if (!answers || answers.length !== assessmentQuestions.length) {
      return res.status(400).json({ error: 'Invalid answers provided' });
    }

    // Calculate score
    const score = answers.reduce((sum, answer) => sum + answer, 0);
    const maxScore = assessmentQuestions.length * 5;
    const percentage = (score / maxScore) * 100;

    // Determine level
    let level;
    if (percentage <= 40) level = 'Low';
    else if (percentage <= 70) level = 'Moderate';
    else level = 'High';

    // Save to database
    const user = await User.findById(req.session.userId);
    user.assessmentResults.push({ answers, score, level });
    await user.save();

    res.json({ score, level, percentage });
  } catch (error) {
    console.error('Assessment error:', error);
    res.status(500).json({ error: 'Server error during assessment' });
  }
});


router.get('/results', async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  try {
    const user = await User.findById(req.session.userId);
    const latestResult = user.assessmentResults[user.assessmentResults.length - 1];
    
    if (!latestResult) {
      return res.status(404).json({ error: 'No assessment results found' });
    }

    res.json(latestResult);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Submit mood tracking
router.post('/mood', async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  try {
    const { mood } = req.body;
    
    if (!mood || mood < 1 || mood > 5) {
      return res.status(400).json({ error: 'Mood must be between 1 and 5' });
    }

    const user = await User.findById(req.session.userId);
    
    // Check if mood already tracked today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const existingMood = user.moodTracking.find(entry => {
      const entryDate = new Date(entry.date);
      entryDate.setHours(0, 0, 0, 0);
      return entryDate.getTime() === today.getTime();
    });

    if (existingMood) {
      existingMood.mood = mood;
    } else {
      user.moodTracking.push({ mood });
    }

    await user.save();
    res.json({ message: 'Mood tracking updated successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get mood history
router.get('/mood-history', async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  try {
    const user = await User.findById(req.session.userId);
    const moodHistory = user.moodTracking.slice(-7); // Last 7 days
    res.json({ moodHistory });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Get motivational quote
router.get('/quote', (req, res) => {
  const quotes = [
    "Every day is a new beginning. Take a deep breath and start again.",
    "You are stronger than you think and more capable than you imagine.",
    "Progress, not perfection, is what matters most.",
    "One step at a time, one day at a time.",
    "Your journey is unique, and so is your strength.",
    "Healing is not linear, but it is possible.",
    "You have survived 100% of your difficult days so far.",
    "Small steps every day lead to big changes in a year.",
    "Be patient with yourself. Growth takes time.",
    "You are not your mistakes; you are your possibilities."
  ];

  const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
  res.json({ quote: randomQuote });
});

// Admin stats (simplified)
router.get('/admin/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const recentUsers = await User.countDocuments({
      createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
    });

    // Get level distribution
    const users = await User.find({}, 'assessmentResults');
    let lowCount = 0, moderateCount = 0, highCount = 0;
    
    users.forEach(user => {
      if (user.assessmentResults.length > 0) {
        const latest = user.assessmentResults[user.assessmentResults.length - 1];
        switch(latest.level) {
          case 'Low': lowCount++; break;
          case 'Moderate': moderateCount++; break;
          case 'High': highCount++; break;
        }
      }
    });

    res.json({
      totalUsers,
      recentUsers,
      levelDistribution: { lowCount, moderateCount, highCount }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;