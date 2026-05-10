const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
require('dotenv').config({ quiet: true });
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { GoogleGenAI } = require('@google/genai');
const fs = require('fs');
const path = require('path');

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

app.use('/uploads', express.static(uploadsDir));
app.use(cors());
app.use((req, res, next) => {
  console.log(`[${req.method}] ${req.url}`);
  express.json()(req, res, (err) => {
    if (err) {
      console.error("JSON Parsing Error:", err);
      return res.status(400).send("Bad request");
    }
    next();
  });
});

/* ============================================================
   JWT MIDDLEWARE
============================================================ */

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: "Access denied. No token provided." });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: "Invalid or expired token." });
    }
    req.user = user;
    next();
  });
};

const authorize = (roles = []) => {
  if (typeof roles === 'string') {
    roles = [roles];
  }

  return (req, res, next) => {
    if (!req.user || (roles.length && !roles.includes(req.user.role))) {
      return res.status(403).json({ message: "Forbidden: You do not have the required permissions." });
    }
    next();
  };
};

/* ============================================================
   HEALTH CHECK
============================================================ */

app.get('/', (req, res) => {
  res.send('AI Problem Solver API is running!');
});

/* ============================================================
   AUTHENTICATION
============================================================ */

app.post('/api/register', async (req, res) => {
  const { name, email, password, phone, role, experience, expert_type } = req.body;

  if (!email || !email.toLowerCase().endsWith('@gmail.com')) {
    return res.status(400).json({ message: "Email must be a @gmail.com address" });
  }

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone,
        role,
        ...(role === 'expert' && { experience, expert_type })
      }
    });

    res.status(201).json({ message: "User created successfully" });

  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ message: "Database error", error: error.message });
  }
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    const { password: _, ...userData } = user;

    res.json({
      message: "Login successful",
      token,
      user: userData
    });

  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

/* ============================================================
   ADMIN ROUTES (Protected)
============================================================ */

app.get('/api/admin/stats', authenticateToken, authorize('admin'), async (req, res) => {

  try {
    const totalUsers = await prisma.user.count({ where: { role: 'user' } });
    const totalExperts = await prisma.expert.count();
    const openIssues = await prisma.supportIssue.count({ where: { status: 'open' } });

    // Find pending expert registrations
    const existingExpertEmails = (await prisma.expert.findMany({ select: { email: true } })).map(e => e.email);
    const pendingRequests = await prisma.user.count({
      where: {
        role: 'expert',
        email: { notIn: existingExpertEmails }
      }
    });

    res.json({ totalUsers, totalExperts, openIssues, pendingRequests });

  } catch (error) {
    res.status(500).json({ message: "Error fetching stats" });
  }
});

app.get('/api/admin/activity', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    // For now, return recent users and experts as activity string, or empty array.
    const recentUsers = await prisma.user.findMany({
      orderBy: { created_at: 'desc' },
      take: 5
    });

    const activity = recentUsers.map(u => ({
      description: `New ${u.role} registered: ${u.name || u.email}`,
      created_at: u.created_at
    }));

    res.json(activity);
  } catch (error) {
    res.status(500).json({ message: "Error fetching activity" });
  }
});

app.get('/api/admin/registrations', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    // Find users who registered with role 'expert'
    // Ensure they aren't already an active expert in the Expert table
    const existingExpertEmails = (await prisma.expert.findMany({ select: { email: true } })).map(e => e.email);

    const pendingExperts = await prisma.user.findMany({
      where: {
        role: 'expert',
        email: { notIn: existingExpertEmails }
      }
    });

    res.json(pendingExperts);
  } catch (error) {
    console.error("Fetch registrations error:", error);
    res.status(500).json({ message: "Error fetching registrations" });
  }
});

app.post('/api/admin/registrations/:id/approve', authenticateToken, authorize('admin'), async (req, res) => {
  const userId = parseInt(req.params.id);

  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return res.status(404).json({ message: "User not found" });

    // Ensure email match is case-insensitive if needed, though prisma handles this mostly. 
    // We already checked missing experts by email. Let's create it.
    const existingExpert = await prisma.expert.findUnique({ where: { email: user.email } });
    if (existingExpert) return res.status(400).json({ message: "Expert already exists" });

    await prisma.expert.create({
      data: {
        name: user.name,
        email: user.email,
        skill_area: user.expert_type || 'General',
        experience: user.experience,
        type: user.expert_type,
        status: 'active'
      }
    });

    res.json({ message: "Expert approved successfully" });
  } catch (error) {
    console.error("Approve registration error:", error);
    res.status(500).json({ message: "Error approving registration" });
  }
});

app.post('/api/admin/registrations/:id/reject', authenticateToken, authorize('admin'), async (req, res) => {
  const userId = parseInt(req.params.id);

  try {
    // If rejected, we simply downgrade their requested role back to 'user' so they don't show up in the pending list
    await prisma.user.update({
      where: { id: userId },
      data: { role: 'user' }
    });

    res.json({ message: "Expert registration rejected" });
  } catch (error) {
    console.error("Reject registration error:", error);
    res.status(500).json({ message: "Error rejecting registration" });
  }
});

/* ============================================================
   USER ROUTES (Protected)
============================================================ */

app.get('/api/admin/users', authenticateToken, authorize('admin'), async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      where: { role: 'user' },
      include: {
        _count: {
          select: { diagnoses: true }
        }
      },
      orderBy: { created_at: 'desc' }
    });
    res.json(users);
  } catch (error) {
    console.error("Fetch users error:", error);
    res.status(500).json({ message: "Error fetching users" });
  }
});

app.post('/api/diagnoses', authenticateToken, async (req, res) => {
  const { title, description, imageBase64, imageMimeType } = req.body;
  const userId = req.user.id;

  if (!title) {
    return res.status(400).json({ message: "Title is required" });
  }

  try {
    const diagnosis = await prisma.diagnosis.create({
      data: {
        userId,
        title,
        description: description || '',
        risk_level: 'Pending',
        status: 'Pending'
      }
    });

    if (imageBase64) {
        try {
            const buffer = Buffer.from(imageBase64, 'base64');
            const filename = `diag_${diagnosis.id}_${Date.now()}.jpg`;
            fs.writeFileSync(path.join(uploadsDir, filename), buffer);
            
            await prisma.uploadedImage.create({
                data: {
                    diagnosisId: diagnosis.id,
                    image_path: `/uploads/${filename}`
                }
            });
        } catch (err) {
            console.error("Failed to save image locally", err);
        }
    }

    let aiResponseText = null;
    let computedPriority = 'Low';

    if (process.env.GEMINI_API_KEY) {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        let prompt = `You are a versatile AI diagnostic expert capable of handling any type of problem (e.g., IT, plumbing, electrician, technician, mechanical, software). A user has reported an issue.
Title: "${title}"
Description: "${description}"

Based on the textual description (and the image if provided), please do the following:
1. Determine the priority of this issue (Priority MUST be exactly one of: High, Medium, or Low).
2. Provide step-by-step troubleshooting instructions to solve part of the problem. If you cannot provide safe or useful steps, or if the issue seems too complex or hazardous, explicitly advise the user to "find an expert".

Return your response strictly in valid JSON format:
{ "priority": "High", "analysis": "Your troubleshooting steps here, or advice to find an expert." }`;

        let contents = [prompt];
        if (imageBase64) {
            contents.push({
                inlineData: {
                    data: imageBase64,
                    mimeType: imageMimeType || 'image/jpeg'
                }
            });
        }

        const response = await ai.models.generateContent({
            model: 'gemini-flash-latest',
            contents: contents
        });

        if (response.text) {
          const cleanText = response.text.replace(/```json/gi, '').replace(/```/g, '').trim();
          try {
            const parsed = JSON.parse(cleanText);
            if (['High', 'Medium', 'Low'].includes(parsed.priority)) {
                computedPriority = parsed.priority;
            }
            if (parsed.analysis) {
                aiResponseText = parsed.analysis;
            } else {
                aiResponseText = "We recommend you find an expert for this issue.";
            }

            await prisma.diagnosis.update({
                where: { id: diagnosis.id },
                data: { risk_level: computedPriority }
            });

            await prisma.message.create({
              data: {
                diagnosisId: diagnosis.id,
                text: aiResponseText,
                senderRole: 'expert',
                senderName: 'AI Assistant'
              }
            });
          } catch (e) {
             console.error("Failed to parse JSON from AI response:", cleanText);
             aiResponseText = response.text;
             await prisma.diagnosis.update({
                where: { id: diagnosis.id },
                data: { risk_level: computedPriority }
             });
             await prisma.message.create({
                data: {
                  diagnosisId: diagnosis.id,
                  text: aiResponseText,
                  senderRole: 'expert',
                  senderName: 'AI Assistant'
                }
            });
          }
        }
      } catch (aiError) {
        console.error("AI Analysis Error:", aiError);
        aiResponseText = "The AI service (Gemini API) was temporarily unavailable or encountered a network error. We could not generate steps right now. Please try again later or find an expert.";
        await prisma.diagnosis.update({
            where: { id: diagnosis.id },
            data: { risk_level: computedPriority }
        });
        await prisma.message.create({
            data: {
              diagnosisId: diagnosis.id,
              text: aiResponseText,
              senderRole: 'expert',
              senderName: 'AI Assistant'
            }
        });
      }
    } else {
        // Fallback when no GEMINI_API_KEY is available
        aiResponseText = "AI steps cannot be generated right now. We strongly advise that you find an expert for this problem.";
        await prisma.diagnosis.update({
            where: { id: diagnosis.id },
            data: { risk_level: computedPriority }
        });
        await prisma.message.create({
            data: {
              diagnosisId: diagnosis.id,
              text: aiResponseText,
              senderRole: 'expert',
              senderName: 'AI Assistant'
            }
        });
    }

    res.status(201).json({ ...diagnosis, risk_level: computedPriority, ai_response: aiResponseText });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error creating diagnosis", error: error.message });
  }
});

app.get('/api/user/diagnoses/:userId', authenticateToken, async (req, res) => {
  const userId = parseInt(req.params.userId);
  if (req.user.id !== userId && req.user.role !== 'admin') {
    return res.status(403).json({ message: "Forbidden" });
  }

  try {
    const diagnoses = await prisma.diagnosis.findMany({
      where: { userId },
      orderBy: { created_at: 'desc' },
      include: {
        expert_requests: {
          include: {
            expert: true
          }
        }
      }
    });
    res.json(diagnoses);
  } catch (error) {
    console.error("Error fetching user diagnoses:", error);
    res.status(500).json({ message: "Error fetching diagnoses" });
  }
});

app.get('/api/experts', authenticateToken, async (req, res) => {
  try {
    const experts = await prisma.expert.findMany({
      where: { status: 'active' },
      include: {
        _count: {
          select: {
            requests: { where: { status: 'Approved' } }
          }
        }
      }
    });
    res.json(experts);
  } catch (error) {
    res.status(500).json({ message: "Error fetching experts" });
  }
});

app.post('/api/expert-requests', authenticateToken, async (req, res) => {
  const { expertId, diagnosisId, priority } = req.body;
  try {
    const request = await prisma.expertRequest.create({
      data: {
        expertId,
        diagnosisId,
        priority: priority || 'Medium',
        status: 'Pending'
      }
    });

    // Update diagnosis status
    await prisma.diagnosis.update({
      where: { id: diagnosisId },
      data: { status: 'Expert Requested' }
    });

    res.status(201).json(request);
  } catch (error) {
    console.error("Error creating expert request:", error);
    res.status(500).json({ message: "Error creating request" });
  }
});

/* ============================================================
   EXPERT ROUTES (Protected)
================================================================ */

app.get('/api/expert/dashboard/:email', authenticateToken, authorize('expert'), async (req, res) => {
  try {
    const expert = await prisma.expert.findUnique({
      where: { email: req.params.email },
      include: {
        requests: {
          orderBy: { created_at: 'desc' },
          include: {
            diagnosis: {
              include: { 
                  user: { select: { name: true } },
                  images: true
              }
            }
          }
        }
      }
    });

    if (!expert) return res.status(404).json({ message: "Expert profile not found or pending approval" });

    res.json(expert);
  } catch (error) {
    console.error("Error fetching expert dashboard:", error);
    res.status(500).json({ message: "Error fetching dashboard" });
  }
});

app.patch('/api/expert-requests/:id', authenticateToken, authorize('expert'), async (req, res) => {
  const requestId = parseInt(req.params.id);
  const { status } = req.body;

  try {
    const request = await prisma.expertRequest.update({
      where: { id: requestId },
      data: { status }
    });

    // Mirror status to diagnosis
    let diagnosisStatus = status;
    if (status === 'Approved') diagnosisStatus = 'In Progress';
    if (status === 'Rejected') diagnosisStatus = 'Expert Declined';

    await prisma.diagnosis.update({
      where: { id: request.diagnosisId },
      data: { status: diagnosisStatus }
    });

    // If resolved, increment expert's session count
    if (status === 'Resolved') {
      await prisma.expert.update({
        where: { id: request.expertId },
        data: { sessions: { increment: 1 } }
      });
    }

    res.json(request);
  } catch (error) {
    console.error("Error updating expert request:", error);
    res.status(500).json({ message: "Error updating request" });
  }
});

app.post('/api/expert/:id/rate', authenticateToken, async (req, res) => {
  const expertId = parseInt(req.params.id);
  const { rating } = req.body; // expected 1 to 5 number

  if (rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Rating must be between 1 and 5" });
  }

  try {
    const expert = await prisma.expert.findUnique({ where: { id: expertId } });
    if (!expert) return res.status(404).json({ message: "Expert not found" });

    const newCount = expert.rating_count + 1;
    const newRating = ((expert.rating * expert.rating_count) + rating) / newCount;

    await prisma.expert.update({
      where: { id: expertId },
      data: {
        rating: newRating,
        rating_count: newCount
      }
    });

    res.json({ message: "Rating submitted successfully", rating: newRating });
  } catch (error) {
    console.error("Error rating expert:", error);
    res.status(500).json({ message: "Error rating expert" });
  }
});

/* ============================================================
   CHAT MESSAGES
================================================================ */

app.get('/api/diagnoses/:id/messages', authenticateToken, async (req, res) => {
  const diagnosisId = parseInt(req.params.id);
  try {
    const messages = await prisma.message.findMany({
      where: { diagnosisId },
      orderBy: { created_at: 'asc' }
    });
    res.json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ message: "Error fetching messages" });
  }
});

app.post('/api/diagnoses/:id/messages', authenticateToken, async (req, res) => {
  const diagnosisId = parseInt(req.params.id);
  const { text } = req.body;
  const senderRole = req.user.role;
  const senderName = req.user.name || req.user.email.split('@')[0];

  try {
    const message = await prisma.message.create({
      data: {
        diagnosisId,
        text,
        senderRole,
        senderName
      }
    });
    res.status(201).json(message);
  } catch (error) {
    console.error("Error creating message:", error);
    res.status(500).json({ message: "Error sending message" });
  }
});

/* ============================================================
   GET USER PROFILE (Protected)
============================================================ */

app.get('/api/user/profile', authenticateToken, async (req, res) => {

  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, name: true, email: true, phone: true, role: true, experience: true, expert_type: true }
    });

    res.json(user);

  } catch (error) {
    res.status(500).json({ message: "Error fetching profile" });
  }
});

/* ============================================================
   SERVER START
============================================================ */

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});