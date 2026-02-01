import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const upload = multer({
    limits: { fileSize: 10 * 1024 * 1024 } 
});

const ai = new GoogleGenAI({
    apiKey: process.env.API_KEY
});

const GEMINI_MODEL = "gemini-2.5-flash";


// 1. Enable CORS
app.use(cors());

// 2. Parser JSON
app.use(express.json());


app.use(express.static(path.join(__dirname, 'public')));

// --- ROUTES ---

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/generate-text', async (req, res) => {
    const { prompt } = req.body;

    try {
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: prompt
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.error("Error generate-text:", e);
        res.status(500).json({ message: e.message });
    }
});

// Endpoint Image Analysis
app.post('/generate-from-image', upload.single('image'), async (req, res) => {
    const { prompt } = req.body;

    try {
        if (!req.file) return res.status(400).json({ message: "Image is required" });

        const base64Image = req.file.buffer.toString("base64");
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                { text: prompt || "Describe this image" },
                {
                    inlineData: {
                        data: base64Image,
                        mimeType: req.file.mimetype
                    }
                }
            ]
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.error("Error generate-from-image:", e);
        res.status(500).json({ message: e.message });
    }
});

// Endpoint Document Analysis
app.post('/generate-from-document', upload.single('document'), async (req, res) => {
    const { prompt } = req.body;

    try {
        if (!req.file) return res.status(400).json({ message: "Document is required" });

        const base64Document = req.file.buffer.toString("base64");
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                { text: prompt || "Tolong buat ringkasan dari dokumen berikut." },
                {
                    inlineData: {
                        data: base64Document,
                        mimeType: req.file.mimetype
                    }
                }
            ]
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.error("Error generate-from-document:", e);
        res.status(500).json({ message: e.message });
    }
});

// Endpoint Audio Analysis
app.post('/generate-from-audio', upload.single('audio'), async (req, res) => {
    const { prompt } = req.body;

    try {
        if (!req.file) return res.status(400).json({ message: "Audio is required" });

        const base64Audio = req.file.buffer.toString("base64");
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: [
                { text: prompt || "Tolong buatkan transkrip dari rekaman berikut." },
                {
                    inlineData: {
                        data: base64Audio,
                        mimeType: req.file.mimetype
                    }
                }
            ]
        });

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.error("Error generate-from-audio:", e);
        res.status(500).json({ message: e.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));