
const express = require("express");
const OpenAI = require("openai");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const PORT = 3000;

// OpenAI client
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// Middleware
app.use(express.json({ limit: "20kb" }));

// Serve BYMARAT AI frontend
app.use(express.static(path.join(__dirname, ".."), {
    dotfiles: "deny",
    index: false
}));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "..", "index.html"));
});

// Test server
app.get("/api/status", (req, res) => {
    res.json({
        success: true,
        message: "BYMARAT AI server is running!"
    });
});

// AI Ad Copywriter
app.post("/api/generate-ad", async (req, res) => {
    try {
        const { business, audience, language, platform } = req.body;

        if (!business || !business.trim()) {
            return res.status(400).json({
                error: "Please enter a business or product."
            });
        }

        const response = await openai.responses.create({
            model: "gpt-6.2-sol",
            instructions: `You are BYMARAT AI, a professional marketing copywriter.
Create persuasive, original advertising content.
Write in the requested language.
Include an attractive headline, convincing text and a clear call to action.
Do not invent facts about the business.`,
            input: `
Business or product: ${business}
Target audience: ${audience || "General audience"}
Language: ${language || "Armenian"}
Platform: ${platform || "Facebook"}

Write a professional advertising text.
`
        });

        res.json({
            success: true,
            result: response.output_text
        });

    } catch (error) {
        console.error("OpenAI error:", error);

        res.status(500).json({
            success: false,
            error: "AI generation failed. Please check the server configuration."
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`BYMARAT AI is running at http://localhost:${PORT}`);
});
