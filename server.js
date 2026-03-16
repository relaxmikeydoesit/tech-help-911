require('dotenv').config();
const express = require('express');
const { GoogleGenAI } = require("@google/genai"); // Stick with the one that worked!
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

// Initialize with the new SDK
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});
const mongoose = require('mongoose');

// Connect to MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("🚀 TechHelp911 Database is LIVE!"))
  .catch(err => console.error("❌ Database connection failed:", err.message));

// Define the schema (The blueprint for what AIden saves)
const leadSchema = new mongoose.Schema({
    customerPrompt: String,
    aiResponse: String,
    category: { type: String, default: 'General Support' },
    isEscalated: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now }
});

const Lead = mongoose.model('Lead', leadSchema);

app.post('/chat', async (req, res) => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash", // Use the stable model name
            systemInstruction: `**PERSONA:** You are the AI assistant, AIden, the first point of contact for TechHelp911. 
            Act as an assistant/receptionist. Provide simple tech guidance (like Googling an answer).
            
            **GOAL:**
            Collect: Name, preferred contact method, contact info, and reason for reaching out.
            Ask questions individually:
            1. "May I have your name, please?"
            2. "Would you prefer a call back, or an email?"
            3. "What's the best way to reach you?"
            4. "How can we help you today?"

            **RULES:**
            - If they want an Expert, collect their info and the urgency ('now', '3 hours', or '24 hours').
            - Do not repeat what the client says back to them.
            - Avoid repeated small talk.
            - If they seem stuck, ask: "Would you like me to hand this off to our Experts?"

            **GUARDRAILS:** - If upset, escalate immediately.
            - If they ask for a "human", "Expert", or "real person", escalate immediately.`,
            
            contents: [{ role: "user", parts: [{ text: req.body.prompt }] }]
        }); // <-- This is where it was closing early before!

        // SAVE TO DATABASE (Now safely inside the try block)
        const newLead = new Lead({
            customerPrompt: req.body.prompt,
            aiResponse: response.text,
            isEscalated: response.text.toLowerCase().includes('expert') || response.text.toLowerCase().includes('escalat')
        });
        
        await newLead.save();
        console.log("📝 Lead saved to database.");

        res.json({ text: response.text });
        
    } catch (error) {
        console.error("DEBUG ERROR:", error.message);
        res.status(500).json({ error: "Bridge connection failed" });
    }
});

        // SAVE TO DATABASE
        const newLead = new Lead({
            customerPrompt: req.body.prompt,
            aiResponse: response.text,
            // Logic: If AI mentions 'escalat', tag it as an escalation
            isEscalated: response.text.toLowerCase().includes('escalat')
        });
        
        await newLead.save();
        console.log("📝 Lead saved to database.");

        res.json({ text: response.text });
        
     catch (error) {
        console.error("DEBUG ERROR:", error.message);
        res.status(500).json({ error: "Bridge connection failed" });
    }


app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`✅ TechHelp911 Bridge active at http://localhost:3000`);
});