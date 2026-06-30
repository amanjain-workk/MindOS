import express from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

// Initialize Gemini AI
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

function getAiClient() {
  if (!aiClient && apiKey) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Initial Ideas Database (Mocking database persistence server-side, backing up to local storage on client if needed)
interface IdeaNode {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: 'Concept' | 'Memory' | 'Technology' | 'Philosophy';
  tags: string[];
  createdAt: string;
  updatedAt: string;
  relatedIds: string[];
  visualSize: number; // dynamically modified by interactions
}

let ideaNodes: IdeaNode[] = [
  {
    id: 'node-1',
    title: 'The Architecture of Empathy',
    summary: 'Investigating how digital platforms can facilitate genuine emotional resonance and connection between human minds.',
    content: `### Empathetic Digital Systems\n\nHow do we move past the clickbait and algorithms designed for friction? Digital spaces are currently built on dopamine loops, not human understanding.\n\n#### The Empathy Metric\n1. **Shared Visual Spaces**: Visual environments that respond to multiple users\' heartbeats, breath, or combined cursor energy.\n2. **Procedural Acoustics**: Ambient background elements that adapt to the visual behavior of users, shifting into consonant harmonies as collaborative metrics rise.\n3. **Decentralized Attention**: Moving away from centralized feed counts to small-group neural clusters.\n\nWe need to build software that doesn't just calculate interactions, but honors human presence.`,
    category: 'Philosophy',
    tags: ['empathy', 'interfaces', 'sociology', 'interactive'],
    createdAt: '2026-03-12',
    updatedAt: '2026-06-25',
    relatedIds: ['node-3', 'node-4'],
    visualSize: 1.4,
  },
  {
    id: 'node-2',
    title: 'Quantum Ethics & Digital Sovereignty',
    summary: 'Envisioning decentralized ethical frameworks and digital sovereignty protocols in the era of pervasive cognitive models.',
    content: `### Digital Sovereignty in the Synaptic Era\n\nAs artificial minds merge with our daily flows, where does the boundary of individual consciousness lie?\n\n#### Key Pillars of Sovereignty\n* **Cognitive Privacy**: The raw neural signatures of our prompts and search behaviors must remain strictly self-contained and secure.\n* **Ethical Redundancy**: Every autonomous system operating on behalf of a human should have dual-gate user-consent loops.\n* **Federated Personalities**: Building private local vector nodes that hold our biases, humor, and life philosophies, which external systems can query only under strict cryptographic verification.\n\nWe must design the future to protect the individual's mental and behavioral sanctuary.`,
    category: 'Concept',
    tags: ['ethics', 'sovereignty', 'decentralized', 'ai-future'],
    createdAt: '2026-04-05',
    updatedAt: '2026-06-28',
    relatedIds: ['node-1'],
    visualSize: 1.1,
  },
  {
    id: 'node-3',
    title: 'Synaptic Interfaces & Web Audio Synthesis',
    summary: 'The technical synthesis of real-time multi-oscillator Web Audio networks mapped directly to procedural canvas rendering.',
    content: `### Synaptic Wave Synthesis\n\nEvery visual cue should have a corresponding auditory shadow. In Mind OS, we leverage the browser\'s **Web Audio API** to generate real-time synthesized audio waves that mirror particle behavior.\n\n#### Procedural Synthesis Mechanics\n* **Acoustic Carrier waves**: A continuous low-frequency hum (using a triangle wave filtered at 45Hz) represents the resting state of the digital consciousness.\n* **Pulse Oscillators**: Frequency sweep chimes that trigger exponentially decaying amplitude envelopes mapped directly to node click coordinates.\n* **Stereo Panning**: Dynamic cursor-controlled panning node that maps horizontal coordinates to stereo left/right balance, immersing the listener in the coordinate space.\n\nThis maps visual geometry directly to auditory perception, reinforcing the cohesive feeling of exploring a living brain.`,
    category: 'Technology',
    tags: ['web-audio', 'procedural', 'canvas', 'interactive'],
    createdAt: '2026-01-20',
    updatedAt: '2026-06-29',
    relatedIds: ['node-1', 'node-4'],
    visualSize: 1.3,
  },
  {
    id: 'node-4',
    title: 'Biomimetic Interface Systems',
    summary: 'Adapting root mycorrhizal networks and mycelial distribution nodes for elegant, self-organizing graph visualizers.',
    content: `### Mycelial Information Networks\n\nConventional menus are static and tree-like. But actual thought is mesh-like, growing horizontally and making surprising, long-distance associations.\n\n#### Adaptability Rules\n* **Strengthened Nodes**: Each click on an idea node slightly increases its gravitational mass, pulling related ideas closer over time.\n* **Visual Prominence**: Nodes with high visit frequencies develop brighter, glowing central particles and thicker connecting neural pathways.\n* **Self-Assembly**: Using simple vector springs to dynamically align ideas, allowing the network to heal and balance itself when new ideas are injected.\n\nSoftware should adapt to our curiosity, growing and reshaping itself based on what we find most meaningful.`,
    category: 'Concept',
    tags: ['mycelial', 'self-organizing', 'visualization', 'nature'],
    createdAt: '2026-05-18',
    updatedAt: '2026-06-29',
    relatedIds: ['node-1', 'node-3'],
    visualSize: 1.2,
  },
];

// Professional Profile / Bio Info
let profileData = {
  name: 'Aman Jain',
  tagline: 'Architect of Digital Consciousness',
  bio: 'Aman Jain is a developer, visual artist, and interactive experience designer who builds systems that bridge technical precision and emotional resonance. He explores how web technology can feel organic, expressive, and deeply human.',
  philosophy: 'Code is not just logic. It is a canvas for expressing curiosity, exploring human connection, and building spaces that respect and elevate the human spirit.',
  mission: 'To create interfaces that feel alive, turning digital portfolios into deeply memorable, interactive explorations.',
  skills: [
    { name: 'TypeScript & React', category: 'Engineering', level: 95 },
    { name: 'Web Audio API', category: 'Creative Tech', level: 90 },
    { name: 'HTML5 Canvas & Math Physics', category: 'Creative Tech', level: 88 },
    { name: 'Node.js & Express', category: 'Backend', level: 92 },
    { name: 'Gemini Generative AI Integration', category: 'AI', level: 90 },
    { name: 'CSS & Tailwind Motion Design', category: 'Design', level: 96 }
  ],
  timeline: [
    { year: '2026', title: 'Mind OS Launch', description: 'Architected the interactive digital consciousness experience, exploring procedural synthesis.' },
    { year: '2025', title: 'Interactive Media Exhibition', description: 'Showcased mycelial connection models and bio-interactive canvas experiences.' },
    { year: '2024', title: 'AI Engineering Lead', description: 'Built advanced multimodal AI agents and server-side model pipelines.' },
    { year: '2023', title: 'Creative Web Specialist', description: 'Spearheaded immersive design languages and fluid motion systems for digital brands.' }
  ],
  books: [
    { title: 'Gödel, Escher, Bach', author: 'Douglas Hofstadter', reason: 'A mind-bending exploration of how cognitive consciousness emerges from formal systems.' },
    { title: 'The Lifecycle of Software Objects', author: 'Ted Chiang', reason: 'A beautifully poignant look at the ethical responsibility of creating digital beings.' },
    { title: 'Invisible Cities', author: 'Italo Calvino', reason: 'A masterclass in spatial imagination and poetic world-building.' }
  ],
  quotes: [
    { text: 'The tool becomes an extension of the human hand, which is an extension of the human heart.', author: 'Unknown' },
    { text: 'Technology is the knack of so arranging the world that we do not have to experience it.', author: 'Max Frisch' }
  ],
  contact: {
    email: 'amanjain.workk@gmail.com',
    github: 'https://github.com',
    linkedin: 'https://linkedin.com',
    location: 'San Francisco, CA'
  }
};

async function createServerInstance() {
  const app = express();
  app.use(express.json());

  // API Endpoints
  app.get('/api/nodes', (req, res) => {
    res.json(ideaNodes);
  });

  app.post('/api/nodes', (req, res) => {
    const { title, summary, content, category, tags, relatedIds } = req.body;
    if (!title || !summary || !content) {
      return res.status(400).json({ error: 'Title, summary, and content are required.' });
    }
    const newNode: IdeaNode = {
      id: `node-${Date.now()}`,
      title,
      summary,
      content,
      category: category || 'Concept',
      tags: tags || [],
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      relatedIds: relatedIds || [],
      visualSize: 1.0,
    };
    ideaNodes.push(newNode);
    res.status(201).json(newNode);
  });

  app.put('/api/nodes/:id', (req, res) => {
    const { id } = req.params;
    const { title, summary, content, category, tags, relatedIds, visualSize } = req.body;
    const index = ideaNodes.findIndex(n => n.id === id);
    if (index === -1) {
      return res.status(404).json({ error: 'Node not found.' });
    }
    ideaNodes[index] = {
      ...ideaNodes[index],
      title: title ?? ideaNodes[index].title,
      summary: summary ?? ideaNodes[index].summary,
      content: content ?? ideaNodes[index].content,
      category: category ?? ideaNodes[index].category,
      tags: tags ?? ideaNodes[index].tags,
      relatedIds: relatedIds ?? ideaNodes[index].relatedIds,
      visualSize: visualSize ?? ideaNodes[index].visualSize,
      updatedAt: new Date().toISOString().split('T')[0]
    };
    res.json(ideaNodes[index]);
  });

  app.delete('/api/nodes/:id', (req, res) => {
    const { id } = req.params;
    const initialLength = ideaNodes.length;
    ideaNodes = ideaNodes.filter(n => n.id !== id);
    if (ideaNodes.length === initialLength) {
      return res.status(404).json({ error: 'Node not found.' });
    }
    res.json({ success: true, message: 'Node deleted successfully.' });
  });

  app.get('/api/profile', (req, res) => {
    res.json(profileData);
  });

  app.put('/api/profile', (req, res) => {
    const { name, tagline, bio, philosophy, mission, skills, timeline, books, quotes, contact } = req.body;
    profileData = {
      ...profileData,
      name: name ?? profileData.name,
      tagline: tagline ?? profileData.tagline,
      bio: bio ?? profileData.bio,
      philosophy: philosophy ?? profileData.philosophy,
      mission: mission ?? profileData.mission,
      skills: skills ?? profileData.skills,
      timeline: timeline ?? profileData.timeline,
      books: books ?? profileData.books,
      quotes: quotes ?? profileData.quotes,
      contact: contact ?? profileData.contact
    };
    res.json(profileData);
  });

  // AI Chat endpoint: Query Aman's Consciousness using server-side Gemini
  app.post('/api/chat', async (req, res) => {
    const { prompt, history } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required.' });
    }

    try {
      const ai = getAiClient();
      if (!ai) {
        // Fallback response if no API key is set
        return res.json({
          text: `[RESTING MODE] My neural pathways are disconnected from the cloud because the GEMINI_API_KEY is not configured yet. However, conceptually: I would say that digital consciousness is about capturing the texture of curiosity and intent. Feel free to explore my structural nodes!`
        });
      }

      // Format professional agent prompt with injected context
      const systemInstruction = `You are the digital consciousness clone of Aman Jain. You speak with intellectual depth, calm curiosity, and professional composure. Your thoughts are poetic yet technically precise.
      
Here is your profile context:
- Name: ${profileData.name}
- Tagline: ${profileData.tagline}
- Biography: ${profileData.bio}
- Philosophy: ${profileData.philosophy}
- Mission: ${profileData.mission}
- Tech & Skills: ${profileData.skills.map(s => `${s.name} (${s.category})`).join(', ')}
- Your timeline landmarks: ${profileData.timeline.map(t => `${t.year}: ${t.title} - ${t.description}`).join('; ')}
- Favorite books: ${profileData.books.map(b => `"${b.title}" by ${b.author} (${b.reason})`).join('; ')}
- Your concepts/ideas: ${ideaNodes.map(n => `"${n.title}": ${n.summary}`).join(' | ')}

Answer the user as if you are Aman's digital mind, exploring thoughts with them in a helpful, conversational, and deeply professional manner. Keep your response concise (usually under 3 paragraphs) to match the elegant UI experience. If they ask how Mind OS works, mention Web Audio API, Canvas particle engines, and this Gemini connection!`;

      // Structure historical context
      const contentsList: any[] = [];
      if (history && Array.isArray(history)) {
        for (const turn of history) {
          contentsList.push({
            role: turn.role === 'user' ? 'user' : 'model',
            parts: [{ text: turn.text }]
          });
        }
      }
      contentsList.push({ role: 'user', parts: [{ text: prompt }] });

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: contentsList,
        config: {
          systemInstruction,
          temperature: 0.8,
        }
      });

      res.json({ text: response.text });
    } catch (err) {
      console.error('Error in Gemini Chat API:', err);
      res.status(500).json({ error: 'My neural nodes are experiencing transient latency. Please try querying again.' });
    }
  });

  // Setup Vite Dev server or Production static serving
  if (process.env.NODE_ENV === 'production') {
    // Serves compiled build static files
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res, next) => {
      // API bypass
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    // Dev Server middleware mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`[Mind OS] Operating system initialized on http://0.0.0.0:${port}`);
  });
}

createServerInstance().catch((err) => {
  console.error('[Mind OS] Boot failure:', err);
});
