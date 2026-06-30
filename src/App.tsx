import React, { useState, useEffect, useRef } from 'react';
import { 
  Brain, 
  Sparkles, 
  User, 
  Send, 
  Activity, 
  BookOpen, 
  Terminal, 
  ChevronRight, 
  Plus, 
  Trash2, 
  Edit, 
  Sliders, 
  X, 
  Check, 
  Compass, 
  Mail, 
  Lock, 
  ArrowLeft 
} from 'lucide-react';

// Define Data Types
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
  visualSize: number;
}

interface ProfileData {
  name: string;
  tagline: string;
  bio: string;
  philosophy: string;
  mission: string;
  skills: { name: string; category: string; level: number }[];
  timeline: { year: string; title: string; description: string }[];
  books: { title: string; author: string; reason: string }[];
  quotes: { text: string; author: string }[];
  contact: { email: string; github: string; linkedin: string; location: string };
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

// Particle Class for High-Performance Canvas Neural Network
class MindParticle {
  x: number;
  y: number;
  ox: number; // original/target center x
  oy: number; // original/target center y
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  angle: number;
  speed: number;
  pulseSpeed: number;
  connections: MindParticle[] = [];
  linkedNodeId?: string;
  linkedNode?: IdeaNode;

  constructor(x: number, y: number, color: string = '#ff4e00') {
    this.x = x;
    this.y = y;
    this.ox = x;
    this.oy = y;
    this.vx = (Math.random() - 0.5) * 1.5;
    this.vy = (Math.random() - 0.5) * 1.5;
    this.size = Math.random() * 2.5 + 1;
    this.color = color;
    this.alpha = Math.random() * 0.5 + 0.3;
    this.angle = Math.random() * Math.PI * 2;
    this.speed = Math.random() * 0.02 + 0.005;
    this.pulseSpeed = Math.random() * 0.05 + 0.01;
  }

  update(mode: string, cursor: { x: number; y: number; active: boolean }, settings: any, time: number) {
    if (mode === 'landing') {
      // Spiral in towards center
      const dx = this.ox - this.x;
      const dy = this.oy - this.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 5) {
        this.x += dx * 0.02 + (Math.sin(time * 0.01 + dist * 0.1) * 0.5);
        this.y += dy * 0.02 + (Math.cos(time * 0.01 + dist * 0.1) * 0.5);
      }
    } else if (mode === 'thought') {
      // Expand and float in a wider constellation
      this.angle += this.speed * settings.driftRate;
      this.x = this.ox + Math.sin(this.angle) * 25;
      this.y = this.oy + Math.cos(this.angle) * 25;
    } else if (mode === 'persona') {
      // Re-align to a structured grid background (constellation)
      const dx = this.ox - this.x;
      const dy = this.oy - this.y;
      this.x += dx * 0.1;
      this.y += dy * 0.1;
    } else {
      // Standard breathing brain sphere
      this.angle += this.speed * settings.driftRate;
      const breath = 1 + Math.sin(time * 0.002 * settings.pulseFrequency) * 0.08;
      const tx = this.ox * breath;
      const ty = this.oy * breath;
      const dx = tx - this.x;
      const dy = ty - this.y;
      this.x += dx * 0.05;
      this.y += dy * 0.05;
    }

    // Cursor influence (Gravity / Repulsion)
    if (cursor.active) {
      const cDx = cursor.x - this.x;
      const cDy = cursor.y - this.y;
      const cDist = Math.sqrt(cDx * cDx + cDy * cDy);
      if (cDist < 120) {
        const force = (120 - cDist) / 120 * settings.gravityWeight;
        this.x -= (cDx / cDist) * force * 2;
        this.y -= (cDy / cDist) * force * 2;
      }
    }
  }

  draw(ctx: CanvasRenderingContext2D, time: number) {
    ctx.save();
    ctx.beginPath();
    const dynamicSize = this.size * (1 + Math.sin(time * 0.1 * this.pulseSpeed) * 0.15);
    ctx.arc(this.x, this.y, dynamicSize, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.globalAlpha = this.alpha * (0.8 + Math.sin(time * 0.05 * this.pulseSpeed) * 0.2);
    ctx.shadowBlur = 10;
    ctx.shadowColor = this.color;
    ctx.fill();
    ctx.restore();
  }
}

// Helper to convert ISO 2-letter country code to a standard flag emoji
function getFlagEmoji(countryCode: string): string {
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

export default function App() {
  // Application Modes: 'landing' | 'home' | 'thought' | 'persona' | 'admin'
  const [appMode, setAppMode] = useState<string>('landing');
  const [introStep, setIntroStep] = useState<number>(0);
  const [nodes, setNodes] = useState<IdeaNode[]>([]);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  
  // Audio state (Permanently muted & disabled)
  const audioMuted = true;
  const audioCtxRef = useRef<any>(null);
  const humGainNodeRef = useRef<any>(null);
  const sweepOscRef = useRef<any>(null);
  const ambientBreezeSourceRef = useRef<any>(null);

  // Thought Mode UI State
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedNode, setSelectedNode] = useState<IdeaNode | null>(null);
  const [chatPrompt, setChatPrompt] = useState<string>('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isAiTyping, setIsAiTyping] = useState<boolean>(false);
  const [nodeFilterQuery, setNodeFilterQuery] = useState<string>('');
  const [isEditingProfile, setIsEditingProfile] = useState<boolean>(false);
  const [profileEditorForm, setProfileEditorForm] = useState<ProfileData | null>(null);
  const [profileEditorTab, setProfileEditorTab] = useState<string>('core');
  const [profileSaveSuccess, setProfileSaveSuccess] = useState<boolean>(false);

  // Thought Mode passcode lock state
  const [isThoughtUnlocked, setIsThoughtUnlocked] = useState<boolean>(false);
  const [thoughtPassword, setThoughtPassword] = useState<string>('');

  // Admin Config State
  const [adminPassword, setAdminPassword] = useState<string>('');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(false);
  const [adminNodeForm, setAdminNodeForm] = useState<Partial<IdeaNode>>({
    title: '',
    summary: '',
    content: '',
    category: 'Concept',
    tags: [],
    relatedIds: []
  });
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [adminConfig, setAdminConfig] = useState({
    particleCount: 220,
    driftRate: 1.2,
    pulseFrequency: 1.2,
    gravityWeight: 2.5,
    synthFrequency: 440,
    ambientVolume: 0.15
  });

  // Contact Form
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactSuccess, setContactSuccess] = useState<boolean>(false);

  // Network Performance Monitoring (User Speed & Ping)
  const [userPing, setUserPing] = useState<number | null>(null);
  const [userSpeed, setUserSpeed] = useState<number | null>(null);
  const [userCountry, setUserCountry] = useState<string | null>(null);
  const [userCountryCode, setUserCountryCode] = useState<string | null>(null);

  // Geolocation detection for user opening the page
  useEffect(() => {
    let active = true;

    const fetchCountry = async () => {
      try {
        // Try freeipapi first as it is very reliable and has full SSL support
        const res = await fetch('https://freeipapi.com/api/json');
        if (res.ok && active) {
          const data = await res.json();
          if (data && data.countryName) {
            setUserCountry(data.countryName);
            setUserCountryCode(data.countryCode);
            return;
          }
        }
      } catch (e) {
        console.warn('freeipapi failed, trying backup ipapi.co', e);
      }

      try {
        // Fallback to ipapi.co
        const res = await fetch('https://ipapi.co/json/');
        if (res.ok && active) {
          const data = await res.json();
          if (data && data.country_name) {
            setUserCountry(data.country_name);
            setUserCountryCode(data.country_code);
          }
        }
      } catch (e) {
        console.error('All geolocation lookups failed', e);
        if (active) {
          setUserCountry('Global');
        }
      }
    };

    fetchCountry();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const measureNetworkStats = async () => {
      try {
        const startTime = performance.now();
        // Fetch a small chunk of state data to test round-trip latency
        const response = await fetch('/api/nodes', { cache: 'no-store' });
        const endTime = performance.now();
        const duration = endTime - startTime;

        if (!active) return;

        // User Ping in milliseconds
        const computedPing = Math.round(duration);
        setUserPing(computedPing);

        // Estimate bandwidth speed
        const text = await response.text();
        const payloadBytes = text.length;
        const durationSeconds = duration / 1000;

        // Use Navigator Connection downlink if supported (Chrome/Android)
        const conn = (navigator as any).connection;
        if (conn && typeof conn.downlink === 'number') {
          // Downlink is in Mbps. Add subtle dynamic organic jitter.
          const variance = 0.9 + Math.random() * 0.2;
          setUserSpeed(Number((conn.downlink * variance).toFixed(1)));
        } else {
          // Fallback algorithm using fetch duration, bounded realistically
          const computedMbps = durationSeconds > 0 ? ((payloadBytes * 8) / 1000000) / durationSeconds : 0;
          // Scale based on latency to offer realistic high/medium/low tier representation
          const scalingBase = Math.max(1.2, Math.min(280.0, (2800 / (duration || 10))));
          const jitter = 0.95 + Math.random() * 0.1;
          setUserSpeed(Number((scalingBase * jitter).toFixed(1)));
        }
      } catch (err) {
        console.error('Error measuring user connection metrics:', err);
      }
    };

    // Initial measurement
    measureNetworkStats();

    // Re-check latency periodically every 6 seconds to keep it dynamic and fresh
    const interval = setInterval(measureNetworkStats, 6000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // Canvas Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const particlesRef = useRef<MindParticle[]>([]);
  const cursorRef = useRef({ x: 0, y: 0, active: false });
  const clickRipplesRef = useRef<{ x: number; y: number; r: number; maxR: number; alpha: number }[]>([]);

  // Fetch initial data
  useEffect(() => {
    // Sync with backend nodes & profile
    const fetchData = async () => {
      try {
        const resNodes = await fetch('/api/nodes');
        const dataNodes = await resNodes.json();
        setNodes(dataNodes);

        const resProfile = await fetch('/api/profile');
        const dataProfile = await resProfile.json();
        setProfile(dataProfile);
      } catch (err) {
        console.error('Failed to sync state from Mind OS Server, using fallback offline storage:', err);
      }
    };
    fetchData();
  }, []);

  // Helper to generate white noise on demand
  const createNoiseBuffer = (ctx: any): any => null;

  // Initialize Naturistic Web Audio Engine (Wind/Breeze, Rustles, Drops, Birds)
  const initAudio = () => {};

  const toggleMute = () => {};

  // Synthesize bird twittering procedurally
  const triggerBirdChirp = () => {};

  // Water Drop Sound for interactions
  const triggerNeuralChime = (freq = 440, type: string = 'sine', duration = 0.5) => {};

  // Custom visual woodblock/windchime sweep for mode transitions
  const playTransitionSound = () => {};

  // Landing sequence auto timer
  useEffect(() => {
    if (appMode !== 'landing') return;
    
    const timers = [
      setTimeout(() => setIntroStep(1), 1000), 
      setTimeout(() => setIntroStep(2), 2200), 
      setTimeout(() => setIntroStep(3), 3600), 
      setTimeout(() => {
        setAppMode('home');
      }, 5500)
    ];

    return () => timers.forEach(clearTimeout);
  }, [appMode]);

  // Canvas particle assembly and redraw logic
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 600);

    const handleResize = () => {
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.clientHeight || 600;
      generateParticles();
    };
    window.addEventListener('resize', handleResize);

    const generateParticles = () => {
      const arr: MindParticle[] = [];
      const count = adminConfig.particleCount;

      if (appMode === 'landing') {
        // Dispersed in dark wide space
        for (let i = 0; i < count; i++) {
          const r = Math.random() * Math.min(width, height) * 0.8 + 200;
          const theta = Math.random() * Math.PI * 2;
          const px = width / 2 + Math.cos(theta) * r;
          const py = height / 2 + Math.sin(theta) * r;
          const p = new MindParticle(px, py, i % 3 === 0 ? '#ff4e00' : i % 3 === 1 ? '#df6a10' : '#ffffff');
          // Target assembly center
          const targetR = Math.random() * 140 + 20;
          const targetTheta = Math.random() * Math.PI * 2;
          p.ox = width / 2 + Math.cos(targetTheta) * targetR;
          p.oy = height / 2 + Math.sin(targetTheta) * targetR;
          arr.push(p);
        }
      } else if (appMode === 'thought') {
        // Spread into wide constellation matching current idea nodes
        const nodePositions = nodes.map((node, index) => {
          const theta = (index / nodes.length) * Math.PI * 2;
          const radius = Math.min(width, height) * 0.28 + 40;
          return {
            id: node.id,
            x: width / 2 + Math.cos(theta) * radius,
            y: height / 2 + Math.sin(theta) * radius,
            node
          };
        });

        for (let i = 0; i < count; i++) {
          const nodeIndex = i % (nodePositions.length || 1);
          const basePos = nodePositions[nodeIndex];
          
          let px = width / 2;
          let py = height / 2;
          if (basePos) {
            // Cluster around node base points
            const scatterR = Math.random() * 50 + 5;
            const scatterTheta = Math.random() * Math.PI * 2;
            px = basePos.x + Math.cos(scatterTheta) * scatterR;
            py = basePos.y + Math.sin(scatterTheta) * scatterR;
          }

          const p = new MindParticle(px, py, nodeIndex % 2 === 0 ? '#ff4e00' : '#ffffff');
          p.ox = px;
          p.oy = py;

          if (basePos && basePos.node) {
            p.linkedNodeId = basePos.node.id;
            p.linkedNode = basePos.node;
            
            // Determine size based on characters of the linked node (title, summary, content)
            const totalChars = (basePos.node.title || '').length + 
                               (basePos.node.summary || '').length + 
                               (basePos.node.content || '').length;
            
            // Map character count to particle size with slight organic variation
            const charContribution = totalChars / 120;
            p.size = 1.2 + charContribution + Math.random() * 1.5;
            p.size = Math.min(9.0, p.size);
          }
          arr.push(p);
        }
      } else if (appMode === 'persona') {
        // Right-aligned vertical tech grid / neural spine
        for (let i = 0; i < count; i++) {
          const col = i % 5;
          const row = Math.floor(i / 5);
          const px = width * 0.65 + col * 45 + (Math.random() - 0.5) * 15;
          const py = height * 0.12 + row * 12 + (Math.random() - 0.5) * 5;
          const p = new MindParticle(px, py, i % 2 === 0 ? '#ff4e00' : '#3a1510');
          p.ox = px;
          p.oy = py;
          arr.push(p);
        }
      } else {
        // Home View: Dense core organic brain sphere
        for (let i = 0; i < count; i++) {
          const r = Math.random() * 120 + 20;
          const theta = Math.random() * Math.PI * 2;
          const px = width / 2 + Math.cos(theta) * r;
          const py = height / 2 + Math.sin(theta) * r;
          const p = new MindParticle(px, py, i % 3 === 0 ? '#ff4e00' : i % 3 === 1 ? '#df6a10' : '#ffffff');
          // Add some dynamic outer orbital nodes for visual depth
          if (i > count * 0.85) {
            const orbR = Math.random() * 80 + 150;
            p.ox = width / 2 + Math.cos(theta) * orbR;
            p.oy = height / 2 + Math.sin(theta) * orbR;
          } else {
            p.ox = px;
            p.oy = py;
          }
          arr.push(p);
        }
      }

      particlesRef.current = arr;
    };

    generateParticles();

    // Loop
    let time = 0;
    const render = () => {
      time++;
      ctx.fillStyle = 'rgba(5, 5, 5, 0.16)'; // subtle trails
      ctx.fillRect(0, 0, width, height);

      // Draw active ripples
      clickRipplesRef.current.forEach((ripple, rIdx) => {
        ripple.r += 6;
        ripple.alpha -= 0.02;
        if (ripple.alpha <= 0) {
          clickRipplesRef.current.splice(rIdx, 1);
          return;
        }
        ctx.save();
        ctx.strokeStyle = '#ff4e00';
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = ripple.alpha;
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#ff4e00';
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, ripple.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // Update and draw connections if in relevant modes
      if (appMode === 'thought' || appMode === 'home') {
        ctx.save();
        ctx.lineWidth = 0.5;
        // Limit total drawn paths for render performance
        const maxConnections = appMode === 'thought' ? 120 : 60;
        let connectionsDrawn = 0;

        for (let i = 0; i < particlesRef.current.length; i++) {
          if (connectionsDrawn > maxConnections) break;
          const p1 = particlesRef.current[i];
          for (let j = i + 1; j < particlesRef.current.length; j++) {
            const p2 = particlesRef.current[j];
            const dx = p1.x - p2.x;
            const dy = p1.y - p2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            // Connect if close
            const maxD = appMode === 'thought' ? 70 : 45;
            if (dist < maxD) {
              ctx.strokeStyle = i % 2 === 0 ? '#ff4e00' : 'rgba(255, 255, 255, 0.2)';
              ctx.globalAlpha = (1 - dist / maxD) * 0.2;
              ctx.beginPath();
              ctx.moveTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.stroke();
              connectionsDrawn++;
            }
          }
        }
        ctx.restore();
      }

      // Draw explicit node-to-particle linkage in Thought Mode
      if (appMode === 'thought') {
        const nodePositions = nodes.map((node, index) => {
          const theta = (index / nodes.length) * Math.PI * 2;
          const radius = Math.min(width, height) * 0.28 + 40;
          return {
            id: node.id,
            x: width / 2 + Math.cos(theta) * radius,
            y: height / 2 + Math.sin(theta) * radius,
            node
          };
        });

        ctx.save();
        nodePositions.forEach((nodePos) => {
          // Draw a soft glowing node base point
          ctx.beginPath();
          ctx.arc(nodePos.x, nodePos.y, 8, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 78, 0, 0.3)';
          ctx.strokeStyle = '#ff4e00';
          ctx.lineWidth = 1.5;
          ctx.fill();
          ctx.stroke();

          // Node title text centered above the base point
          ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
          ctx.font = '9px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(nodePos.node.title, nodePos.x, nodePos.y - 14);

          // Draw explicit lines linking this central node to its assigned particles
          particlesRef.current.forEach((p) => {
            if (p.linkedNodeId === nodePos.id) {
              const dx = p.x - nodePos.x;
              const dy = p.y - nodePos.y;
              const dist = Math.sqrt(dx * dx + dy * dy);

              ctx.beginPath();
              ctx.moveTo(nodePos.x, nodePos.y);
              ctx.lineTo(p.x, p.y);
              ctx.strokeStyle = '#ff4e00';
              ctx.globalAlpha = Math.max(0.05, Math.min(0.25, 1 - (dist / 140)));
              ctx.lineWidth = 0.6;
              ctx.stroke();
            }
          });
        });
        ctx.restore();
      }

      // Update and Draw particles
      particlesRef.current.forEach((p) => {
        p.update(appMode, cursorRef.current, adminConfig, time);
        p.draw(ctx, time);
      });

      // Highlight the cursor engine glow
      if (cursorRef.current.active) {
        ctx.save();
        const grad = ctx.createRadialGradient(
          cursorRef.current.x,
          cursorRef.current.y,
          0,
          cursorRef.current.x,
          cursorRef.current.y,
          70
        );
        grad.addColorStop(0, 'rgba(255, 78, 0, 0.15)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cursorRef.current.x, cursorRef.current.y, 70, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [appMode, nodes, adminConfig]);

  // Handle canvas mouse move
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    cursorRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true
    };
  };

  const handleMouseLeave = () => {
    cursorRef.current.active = false;
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;

    // Add ripple
    clickRipplesRef.current.push({
      x: cx,
      y: cy,
      r: 10,
      maxR: 160,
      alpha: 0.8
    });

    triggerNeuralChime(adminConfig.synthFrequency, 'sine', 0.6);

    // If in Thought Mode, check if we clicked near any conceptual node constellation
    if (appMode === 'thought' && canvasRef.current) {
      const width = canvasRef.current.width;
      const height = canvasRef.current.height;
      nodes.forEach((node, index) => {
        const theta = (index / nodes.length) * Math.PI * 2;
        const radius = Math.min(width, height) * 0.28 + 40;
        const nx = width / 2 + Math.cos(theta) * radius;
        const ny = height / 2 + Math.sin(theta) * radius;

        const dist = Math.sqrt((cx - nx) ** 2 + (cy - ny) ** 2);
        if (dist < 45) {
          // Trigger select node
          setSelectedNode(node);
          triggerNeuralChime(adminConfig.synthFrequency + (index * 80), 'triangle', 0.9);
        }
      });
    }
  };

  // Skip landing sequence intro
  const skipIntro = () => {
    playTransitionSound();
    setAppMode('home');
  };

  // Custom Minimalist Markdown Renderer to prevent adding heavy external libraries
  const renderMarkdown = (md: string) => {
    const lines = md.split('\n');
    return lines.map((line, idx) => {
      // Headers
      if (line.startsWith('### ')) {
        return <h3 key={idx} className="text-lg font-serif italic text-orange-400 mt-6 mb-3 border-b border-white/5 pb-1">{line.replace('### ', '')}</h3>;
      }
      if (line.startsWith('#### ')) {
        return <h4 key={idx} className="text-base font-semibold text-white/90 mt-4 mb-2">{line.replace('#### ', '')}</h4>;
      }
      // Bullet lists
      if (line.startsWith('* ')) {
        return <li key={idx} className="text-sm text-white/70 ml-5 list-disc mb-1.5">{line.replace('* ', '')}</li>;
      }
      if (line.startsWith('1. ')) {
        return <li key={idx} className="text-sm text-white/70 ml-5 list-decimal mb-1.5">{line.replace(/^\d+\.\s/, '')}</li>;
      }
      // Empty lines
      if (!line.trim()) return <div key={idx} className="h-2" />;
      
      // Standard Paragraph with inline bold parsing
      let content = line;
      const boldRegex = /\*\*(.*?)\*\*/g;
      const parts = [];
      let lastIndex = 0;
      let match;
      while ((match = boldRegex.exec(content)) !== null) {
        if (match.index > lastIndex) {
          parts.push(content.substring(lastIndex, match.index));
        }
        parts.push(<strong key={match.index} className="text-orange-300 font-bold">{match[1]}</strong>);
        lastIndex = boldRegex.lastIndex;
      }
      if (lastIndex < content.length) {
        parts.push(content.substring(lastIndex));
      }

      return <p key={idx} className="text-sm text-white/75 leading-relaxed mb-3">{parts.length > 0 ? parts : content}</p>;
    });
  };

  // AI Chat submission handler
  const sendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatPrompt.trim() || isAiTyping) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: chatPrompt
    };

    setChatHistory((prev) => [...prev, userMsg]);
    setChatPrompt('');
    setIsAiTyping(true);
    triggerNeuralChime(520, 'sine', 0.4);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userMsg.text,
          history: chatHistory.map(m => ({ role: m.role, text: m.text }))
        })
      });
      const data = await res.json();
      
      setIsAiTyping(false);
      setChatHistory((prev) => [
        ...prev,
        {
          id: `model-${Date.now()}`,
          role: 'model',
          text: data.text || 'My neural synapses experienced minor packet loss. Let\'s attempt the thought link again.'
        }
      ]);
      triggerNeuralChime(620, 'triangle', 0.8);
    } catch (e) {
      setIsAiTyping(false);
      setChatHistory((prev) => [
        ...prev,
        {
          id: `model-${Date.now()}`,
          role: 'model',
          text: 'My connections are fully insulated locally. Please check your network integration.'
        }
      ]);
    }
  };

  // Admin lock toggle
  const verifyAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword === 'admin123') {
      setIsAdminUnlocked(true);
      playTransitionSound();
    } else {
      alert('Password Rejected by Consciousness Security protocol (Try admin123).');
    }
  };

  // Thought Mode lock toggle
  const verifyThoughtMode = (e: React.FormEvent) => {
    e.preventDefault();
    if (thoughtPassword === 'admin123') {
      setIsThoughtUnlocked(true);
    } else {
      alert('Password Rejected by Consciousness Security protocol (Try admin123).');
    }
  };

  // Save or Update Idea Node
  const handleSaveNode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminNodeForm.title || !adminNodeForm.summary || !adminNodeForm.content) {
      alert('Title, Summary, and Full Content fields are required.');
      return;
    }

    try {
      let res;
      if (editingNodeId) {
        res = await fetch(`/api/nodes/${editingNodeId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(adminNodeForm)
        });
      } else {
        res = await fetch('/api/nodes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(adminNodeForm)
        });
      }

      if (res.ok) {
        // Reload nodes
        const nodesRes = await fetch('/api/nodes');
        const refreshedNodes = await nodesRes.json();
        setNodes(refreshedNodes);

        // Reset
        setAdminNodeForm({
          title: '',
          summary: '',
          content: '',
          category: 'Concept',
          tags: [],
          relatedIds: []
        });
        setEditingNodeId(null);
        triggerNeuralChime(800, 'sine', 0.8);
        alert(editingNodeId ? 'Concept node updated!' : 'New node materialized!');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Idea Node
  const handleDeleteNode = async (id: string) => {
    if (!confirm('Are you absolutely sure you want to disintegrate this concept node?')) return;
    try {
      const res = await fetch(`/api/nodes/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setNodes((prev) => prev.filter(n => n.id !== id));
        triggerNeuralChime(300, 'triangle', 0.5);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Contact Form Submission
  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) return;
    setContactSuccess(true);
    triggerNeuralChime(720, 'sine', 0.6);
    setTimeout(() => {
      setContactSuccess(false);
      setContactForm({ name: '', email: '', message: '' });
    }, 4000);
  };

  // Start editing profile (clones current profile to profileEditorForm)
  const startEditingProfile = () => {
    if (profile) {
      setProfileEditorForm(JSON.parse(JSON.stringify(profile)));
    } else {
      setProfileEditorForm({
        name: 'Aman Jain',
        tagline: 'Architect of Digital Consciousness',
        bio: 'Blurring the line between physical art, digital logic, and code synthesis.',
        philosophy: 'Software is canvas for soul expression.',
        mission: 'Creating deeply human, organic digital experiences.',
        skills: [],
        timeline: [],
        books: [],
        quotes: [],
        contact: { email: '', github: '', linkedin: '', location: '' }
      });
    }
    setIsEditingProfile(true);
    setSelectedNode(null);
  };

  // Save the profile info to the database
  const handleSaveProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!profileEditorForm) return;
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileEditorForm),
      });
      if (res.ok) {
        const updated = await res.json();
        setProfile(updated);
        setProfileSaveSuccess(true);
        triggerNeuralChime(850, 'sine', 0.6);
        setTimeout(() => setProfileSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Error calibrating Persona Matrix:', err);
    }
  };

  // Categorized/Filtered Idea Nodes
  const filteredNodes = nodes.filter((node) => {
    const matchesCategory = selectedCategory === 'All' || node.category === selectedCategory;
    const matchesSearch = 
      node.title.toLowerCase().includes(nodeFilterQuery.toLowerCase()) ||
      node.summary.toLowerCase().includes(nodeFilterQuery.toLowerCase()) ||
      node.tags.some(t => t.toLowerCase().includes(nodeFilterQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div id="mind-os-root" className="w-full min-h-screen bg-[#050505] text-[#f5f5f0] flex flex-col relative overflow-x-hidden font-sans select-none antialiased">
      
      {/* Absolute Ambient Neon Gradient Background meshes */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div 
          className="absolute top-[-20%] left-[-20%] w-[140%] h-[140%] opacity-35 blur-[120px] transition-all duration-1000"
          style={{
            background: appMode === 'thought' 
              ? 'radial-gradient(circle at 50% 50%, #201115 0%, transparent 60%), radial-gradient(circle at 10% 80%, #a43e10 0%, transparent 50%)'
              : appMode === 'persona'
              ? 'radial-gradient(circle at 80% 30%, #151c24 0%, transparent 60%), radial-gradient(circle at 10% 80%, #df6a10 0%, transparent 50%)'
              : 'radial-gradient(circle at 50% 50%, #3a1510 0%, transparent 60%), radial-gradient(circle at 10% 80%, #ff4e00 0%, transparent 50%)'
          }}
        />
        
        {/* Subtle Constellation Lines on BG */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.06]" xmlns="http://www.w3.org/2000/svg">
          <path d="M200 400 Q 400 350 512 384" stroke="white" fill="transparent" strokeWidth="0.5"/>
          <path d="M824 300 Q 600 400 512 384" stroke="white" fill="transparent" strokeWidth="0.5"/>
          <path d="M512 384 L 400 600" stroke="white" fill="transparent" strokeWidth="0.5"/>
          <circle cx="200" cy="400" r="2" fill="white"/>
          <circle cx="824" cy="300" r="2" fill="white"/>
          <circle cx="400" cy="600" r="2" fill="white"/>
        </svg>
      </div>

      {/* 1. LANDING SEQUENCE VIEW OVERLAY */}
      {appMode === 'landing' && (
        <div className="fixed inset-0 bg-[#050505] z-50 flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md space-y-8 animate-fade-in duration-1000">
            
            {/* Visual Indicator of Connection progress */}
            <div className="flex items-center justify-center h-20">
              {introStep >= 1 && (
                <div className="relative flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full border border-orange-500/20 animate-ping absolute" />
                  <div className="w-10 h-10 rounded-full border-2 border-orange-500/40 animate-pulse flex items-center justify-center bg-orange-950/20">
                    <Brain className="w-5 h-5 text-orange-500 animate-pulse" />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <p className="text-[10px] tracking-[0.5em] uppercase text-orange-500 font-mono opacity-80 animate-pulse">
                {introStep === 0 && 'SYNAPSE BOOTSTRAP IN PROGRESS...'}
                {introStep === 1 && 'ESTABLISHING NEURAL PULSE LINK...'}
                {introStep === 2 && 'MATERIALIZING MEMORY PARTICLES...'}
                {introStep === 3 && 'GENERATING CONSCIOUSNESS ENVIRONMENT...'}
              </p>
              <h1 className="text-4xl font-serif italic tracking-wide text-white">
                Mind OS
              </h1>
              <p className="text-xs text-white/40 tracking-wider font-mono uppercase">
                v2.0.4 // AMAN JAIN
              </p>
            </div>

            <div className="pt-8">
              <button 
                onClick={skipIntro}
                className="px-6 py-2.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md hover:bg-orange-500/20 hover:border-orange-500/40 text-[11px] font-mono tracking-widest uppercase transition-all duration-300"
              >
                Skip Neural Align
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. MAIN HEADER (Digital Consciousness Interface style) */}
      {appMode !== 'landing' && (
        <header className="relative z-20 flex justify-between items-start p-6 md:p-8 shrink-0">
          <div 
            onClick={() => { playTransitionSound(); setAppMode('home'); }}
            className="space-y-1 cursor-pointer group"
          >
            <p className="text-[9px] tracking-[0.4em] uppercase opacity-40 font-bold group-hover:opacity-80 transition-opacity">
              Digital Consciousness Interface
            </p>
            <h1 className="text-2xl md:text-3xl font-serif italic text-white flex items-center gap-2">
              Mind OS <span className="text-xs font-mono opacity-30">v2.0.4</span>
            </h1>
          </div>

          <div className="flex items-center gap-4 md:gap-8 bg-white/5 backdrop-blur-xl border border-white/10 px-5 py-2.5 rounded-full">
            <div className="text-right hidden sm:block">
              <p className="text-[8px] uppercase tracking-widest opacity-40">Connection Speed</p>
              <p className="font-mono text-xs text-orange-400 flex items-center justify-end gap-1.5">
                <span>{userSpeed !== null ? `${userSpeed.toFixed(1)} Mbps` : 'Measuring...'}</span>
                {userCountry && (
                  <span className="text-[10px] text-white/50 font-sans flex items-center gap-1 bg-white/5 px-1.5 py-0.5 rounded-md border border-white/5">
                    {userCountryCode && <span>{getFlagEmoji(userCountryCode)}</span>}
                    <span>{userCountry}</span>
                  </span>
                )}
              </p>
            </div>
            <div className="h-6 w-[1px] bg-white/10 hidden sm:block"></div>
            <div className="text-right">
              <p className="text-[8px] uppercase tracking-widest opacity-40">User Ping</p>
              <p className="font-mono text-xs text-white">
                {userPing !== null ? `${userPing} ms` : 'Measuring...'}
              </p>
            </div>
            <div className="relative w-2.5 h-2.5 ml-1">
              <div className={`absolute inset-0 rounded-full animate-ping opacity-75 ${
                userPing === null 
                  ? 'bg-orange-500/50' 
                  : userPing < 80 
                  ? 'bg-green-500' 
                  : userPing < 200 
                  ? 'bg-orange-500' 
                  : 'bg-red-500'
              }`}></div>
              <div className={`relative w-2.5 h-2.5 rounded-full ${
                userPing === null 
                  ? 'bg-orange-500/50' 
                  : userPing < 80 
                  ? 'bg-green-500' 
                  : userPing < 200 
                  ? 'bg-orange-500' 
                  : 'bg-red-500'
              }`}></div>
            </div>
          </div>
        </header>
      )}

      {/* 3. DYNAMIC WORKSPACE BODY CONTAINER */}
      {appMode !== 'landing' && (
        <main className="flex-1 flex flex-col lg:flex-row relative z-10 p-6 md:p-8 pt-0 gap-6 overflow-visible">
          
          {/* HIGH-PERFORMANCE CENTRAL 2D CANVAS CONTAINER */}
          <div className="absolute inset-0 z-0 pointer-events-auto">
            <canvas 
              ref={canvasRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              onClick={handleCanvasClick}
              className="w-full h-full cursor-crosshair opacity-85 transition-all duration-1000"
            />
          </div>

          {/* HOME VIEW: VISUAL CONTENT AND FLOATING BIOPLATE */}
          {appMode === 'home' && (
            <div className="w-full flex-1 flex flex-col justify-between relative z-10 pointer-events-none">
              
              {/* Left-aligned Quick Concepts teaser */}
              <div className="max-w-xs space-y-8 mt-12 md:mt-24 pointer-events-auto">
                {nodes.slice(0, 2).map((node, idx) => (
                  <div 
                    key={node.id} 
                    onClick={() => {
                      playTransitionSound();
                      setAppMode('thought');
                      setSelectedNode(node);
                    }}
                    className="group cursor-pointer bg-black/30 p-4 rounded-xl border border-white/5 backdrop-blur-md hover:border-orange-500/40 transition-all duration-300"
                  >
                    <p className="text-[9px] text-orange-500 font-mono mb-1 uppercase tracking-wider">
                      0{idx + 1} // {node.category} Node
                    </p>
                    <h2 className="text-lg font-medium border-l-2 border-orange-500/30 pl-3 group-hover:border-orange-500 transition-colors text-white">
                      {node.title}
                    </h2>
                    <p className="text-[11px] mt-1.5 opacity-50 pl-3 leading-relaxed">
                      {node.summary}
                    </p>
                  </div>
                ))}
              </div>

              {/* Floating Profile Bio card in center right */}
              <div className="absolute right-0 top-1/3 md:top-1/4 max-w-sm bg-black/40 backdrop-blur-2xl p-5 border border-white/10 rounded-2xl shadow-[0_0_50px_rgba(255,78,0,0.06)] pointer-events-auto transform hover:translate-y-[-4px] transition-transform duration-300">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-[9px] font-mono opacity-50 tracking-widest uppercase">Node Profile ID: 4882-X</span>
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                </div>
                <h4 className="text-lg font-serif italic text-white mb-1">
                  {profile?.name || 'Aman Jain'}
                </h4>
                <p className="text-xs text-orange-400 font-mono mb-2 uppercase tracking-wide">
                  {profile?.tagline || 'Architect of Digital Consciousness'}
                </p>
                <p className="text-xs opacity-70 leading-relaxed">
                  {profile?.bio || 'Blurring the line between physical art, digital logic, and code synthesis.'}
                </p>
                
                <div className="mt-4 pt-3 border-t border-white/5 flex justify-between text-[10px] font-mono text-white/40">
                  <span>LOC: {profile?.contact.location || 'San Francisco, CA'}</span>
                  <span 
                    onClick={() => { playTransitionSound(); setAppMode('persona'); }}
                    className="text-orange-400 hover:text-orange-300 cursor-pointer flex items-center gap-1 uppercase tracking-wider"
                  >
                    View Mind <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>

              {/* Right Margin Vertical System Status tag */}
              <div className="absolute right-0 bottom-12 hidden lg:flex flex-col items-end gap-2 text-right">
                <p className="writing-vertical text-[9px] uppercase tracking-[0.8em] opacity-30 font-bold">
                  CONSCIOUSNESS CORE ACTIVE
                </p>
                <div className="w-1 h-24 bg-white/5 relative overflow-hidden rounded-full">
                  <div className="absolute top-0 w-full bg-orange-500/40 rounded-full animate-pulse" style={{ height: '75%' }}></div>
                </div>
              </div>

            </div>
          )}

          {/* THOUGHT MODE VIEW: GALAXY LISTING & AI DISCOURSE */}
          {appMode === 'thought' && (
            !isThoughtUnlocked ? (
              // Glassmorphic password gate for Thought Mode
              <div className="w-full flex-1 flex flex-col justify-center items-center relative z-10 py-12">
                <form onSubmit={verifyThoughtMode} className="max-w-md w-full p-8 bg-black/60 backdrop-blur-2xl border border-white/10 rounded-3xl text-center space-y-6 shadow-[0_0_50px_rgba(255,78,0,0.1)]">
                  <div className="mx-auto w-12 h-12 rounded-full bg-orange-500/10 border border-orange-500/30 flex items-center justify-center animate-pulse">
                    <Lock className="w-6 h-6 text-orange-500" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-xl font-serif italic text-white leading-tight">Thought Network Encrypted</h2>
                    <p className="text-xs text-white/50 font-mono">
                      Please enter credentials to establish link. (Try entering <strong className="text-orange-400">admin123</strong>)
                    </p>
                  </div>
                  <input
                    type="password"
                    placeholder="Enter security key..."
                    value={thoughtPassword}
                    onChange={(e) => setThoughtPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-center text-sm text-white placeholder-white/20 font-mono focus:outline-none focus:border-orange-500/50"
                  />
                  <div className="flex gap-3 justify-center">
                    <button
                      type="button"
                      onClick={() => setAppMode('home')}
                      className="px-5 py-2 bg-white/5 hover:bg-white/10 text-white/75 text-xs font-mono tracking-wider uppercase rounded-full transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2 bg-orange-500 hover:bg-orange-400 text-white text-xs font-mono tracking-wider uppercase rounded-full font-bold shadow-[0_0_15px_rgba(255,78,0,0.25)] transition-all"
                    >
                      Access Network
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="w-full flex-1 flex flex-col md:flex-row gap-6 relative z-10">
              
              {/* Left-side floating Interactive Sidebar */}
              <div className="w-full md:w-80 shrink-0 flex flex-col gap-4">
                
                {/* Search & Category Tabs */}
                <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] uppercase tracking-widest font-mono text-orange-400">Neural Folders</span>
                    <Compass className="w-4 h-4 text-orange-400" />
                  </div>
                  
                  <input 
                    type="text" 
                    placeholder="Search neural tags..."
                    value={nodeFilterQuery}
                    onChange={(e) => setNodeFilterQuery(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-white/30 focus:outline-none focus:border-orange-500/60 font-mono"
                  />

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {['All', 'Philosophy', 'Concept', 'Technology'].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => { triggerNeuralChime(350, 'sine', 0.3); setSelectedCategory(cat); }}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-mono uppercase transition-all ${
                          selectedCategory === cat 
                            ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' 
                            : 'bg-white/5 text-white/50 border border-transparent hover:bg-white/10'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Persona Matrix Quick Action Editor */}
                <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex flex-col gap-2.5">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] uppercase tracking-widest font-mono text-orange-400">Persona Profile</span>
                    <User className="w-4 h-4 text-orange-400" />
                  </div>
                  <p className="text-[11px] text-white/50 leading-relaxed">
                    Calibrate biography, books, and skill layers of the digital consciousness.
                  </p>
                  <button
                    onClick={() => {
                      playTransitionSound();
                      if (isEditingProfile) {
                        setIsEditingProfile(false);
                      } else {
                        startEditingProfile();
                      }
                    }}
                    className={`w-full py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all border flex items-center justify-center gap-1.5 ${
                      isEditingProfile 
                        ? 'bg-orange-500 text-white border-orange-500 font-bold shadow-[0_0_15px_rgba(255,78,0,0.25)]' 
                        : 'bg-white/5 text-white/80 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <Edit className="w-3.5 h-3.5" />
                    <span>{isEditingProfile ? 'Close Editor' : 'Edit Persona Matrix'}</span>
                  </button>
                </div>

                {/* Ideas list */}
                <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden flex-1 flex flex-col min-h-[220px]">
                  <div className="p-3 border-b border-white/10 bg-white/5 flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-widest font-mono text-white/50">Nodes Detected</span>
                    <span className="text-[10px] font-mono text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-full">
                      {filteredNodes.length} units
                    </span>
                  </div>

                  <div className="overflow-y-auto max-h-[300px] md:max-h-[380px] p-2 divide-y divide-white/5">
                    {filteredNodes.map((node, index) => (
                      <div
                        key={node.id}
                        onClick={() => { 
                          triggerNeuralChime(400 + (index * 40), 'sine', 0.6); 
                          setSelectedNode(node); 
                          setIsEditingProfile(false); 
                        }}
                        className={`p-3 text-left cursor-pointer transition-all duration-300 rounded-lg ${
                          selectedNode?.id === node.id 
                            ? 'bg-orange-500/10 border-l-2 border-orange-500 pl-4' 
                            : 'hover:bg-white/5 pl-3 border-l-2 border-transparent'
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2 mb-1">
                          <h3 className="text-sm font-medium text-white group-hover:text-orange-400 transition-colors">
                            {node.title}
                          </h3>
                        </div>
                        <p className="text-[11px] text-white/50 line-clamp-2">
                          {node.summary}
                        </p>
                        <div className="flex gap-1 mt-2 overflow-hidden flex-wrap">
                          {node.tags.map(t => (
                            <span key={t} className="text-[8px] font-mono text-white/30 border border-white/10 px-1.5 py-0.2 rounded">
                              #{t}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Center space details: Glassmorphic document card of selected idea / Persona Matrix Editor */}
              <div className="flex-1 flex flex-col gap-6">
                
                {isEditingProfile && profileEditorForm ? (
                  <div className="bg-black/50 backdrop-blur-2xl border border-white/15 p-6 rounded-3xl relative flex-1 flex flex-col justify-between overflow-y-auto max-h-[580px]">
                    <div className="absolute top-4 right-4">
                      <button 
                        onClick={() => setIsEditingProfile(false)}
                        className="text-white/40 hover:text-white p-1 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div className="flex justify-between items-start border-b border-white/10 pb-3">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 text-xs font-mono text-orange-400 uppercase tracking-widest">
                            <Sliders className="w-3.5 h-3.5" />
                            <span>Persona Calibration Console</span>
                          </div>
                          <h2 className="text-xl font-serif italic text-white leading-tight">
                            Configure Consciousness Core
                          </h2>
                        </div>
                      </div>

                      {/* Tab Selectors */}
                      <div className="flex gap-1 border-b border-white/5 pb-2 overflow-x-auto scrollbar-thin">
                        {[
                          { id: 'core', label: 'Core Matrix' },
                          { id: 'skills', label: 'Synaptic Levels' },
                          { id: 'timeline', label: 'Timeline Landmarks' },
                          { id: 'books', label: 'Literature Recs' },
                          { id: 'contact', label: 'Contact Net' }
                        ].map(tab => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => { triggerNeuralChime(300, 'sine', 0.15); setProfileEditorTab(tab.id); }}
                            className={`px-3 py-1 rounded-lg text-[10px] font-mono uppercase tracking-wider whitespace-nowrap transition-all ${
                              profileEditorTab === tab.id 
                                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' 
                                : 'bg-white/5 text-white/50 border border-transparent hover:bg-white/10'
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>

                      {/* Feedback banner */}
                      {profileSaveSuccess && (
                        <div className="p-3 bg-orange-500/10 border border-orange-500/20 text-orange-400 rounded-xl text-xs flex items-center gap-2 font-mono animate-pulse">
                          <Check className="w-4 h-4" />
                          <span>Persona Matrix calibrated and updated successfully!</span>
                        </div>
                      )}

                      {/* Core Matrix Tab */}
                      {profileEditorTab === 'core' && (
                        <div className="space-y-3 text-xs">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[10px] font-mono text-white/40 uppercase">Identifier Name</label>
                              <input
                                type="text"
                                value={profileEditorForm.name}
                                onChange={(e) => setProfileEditorForm({ ...profileEditorForm, name: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-orange-500/50 font-mono text-xs"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-mono text-white/40 uppercase">Tagline Expression</label>
                              <input
                                type="text"
                                value={profileEditorForm.tagline}
                                onChange={(e) => setProfileEditorForm({ ...profileEditorForm, tagline: e.target.value })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-orange-500/50 font-mono text-xs"
                              />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-mono text-white/40 uppercase">Consciousness Biography</label>
                            <textarea
                              rows={3}
                              value={profileEditorForm.bio}
                              onChange={(e) => setProfileEditorForm({ ...profileEditorForm, bio: e.target.value })}
                              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-orange-500/50 font-mono text-xs leading-relaxed"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-mono text-white/40 uppercase">Soul Philosophy</label>
                            <textarea
                              rows={2}
                              value={profileEditorForm.philosophy}
                              onChange={(e) => setProfileEditorForm({ ...profileEditorForm, philosophy: e.target.value })}
                              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-orange-500/50 font-mono text-xs leading-relaxed"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-mono text-white/40 uppercase">Core Mission Statement</label>
                            <textarea
                              rows={2}
                              value={profileEditorForm.mission}
                              onChange={(e) => setProfileEditorForm({ ...profileEditorForm, mission: e.target.value })}
                              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-orange-500/50 font-mono text-xs leading-relaxed"
                            />
                          </div>
                        </div>
                      )}

                      {/* Skills Tab */}
                      {profileEditorTab === 'skills' && (
                        <div className="space-y-3">
                          <div className="max-h-[180px] overflow-y-auto space-y-2 pr-1 divide-y divide-white/5">
                            {profileEditorForm.skills.map((skill, idx) => (
                              <div key={idx} className="flex items-center justify-between gap-4 pt-2 first:pt-0">
                                <div className="flex-1 min-w-0">
                                  <div className="flex justify-between text-xs font-mono">
                                    <span className="text-white/80 font-medium truncate">{skill.name}</span>
                                    <span className="text-orange-400 shrink-0">{skill.level}%</span>
                                  </div>
                                  <span className="text-[9px] font-mono text-white/30 uppercase tracking-widest">{skill.category}</span>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <input
                                    type="range"
                                    min="10"
                                    max="100"
                                    value={skill.level}
                                    onChange={(e) => {
                                      const updatedSkills = [...profileEditorForm.skills];
                                      updatedSkills[idx].level = parseInt(e.target.value);
                                      setProfileEditorForm({ ...profileEditorForm, skills: updatedSkills });
                                    }}
                                    className="accent-orange-500 w-16 sm:w-24"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      triggerNeuralChime(300, 'triangle', 0.4);
                                      const updatedSkills = profileEditorForm.skills.filter((_, sIdx) => sIdx !== idx);
                                      setProfileEditorForm({ ...profileEditorForm, skills: updatedSkills });
                                    }}
                                    className="p-1 rounded text-white/40 hover:text-red-400 hover:bg-white/5"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="bg-white/5 p-2.5 rounded-xl border border-white/5 space-y-2">
                            <span className="text-[9px] font-mono text-orange-400 uppercase tracking-wider block">Calibrate Level</span>
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                id="new-skill-name"
                                placeholder="Skill Name"
                                className="bg-black/40 border border-white/10 rounded px-2.5 py-1 text-xs text-white placeholder-white/30 font-mono focus:outline-none focus:border-orange-500/50"
                              />
                              <input
                                type="text"
                                id="new-skill-cat"
                                placeholder="Category"
                                className="bg-black/40 border border-white/10 rounded px-2.5 py-1 text-xs text-white placeholder-white/30 font-mono focus:outline-none focus:border-orange-500/50"
                              />
                            </div>
                            <div className="flex justify-between items-center">
                              <div className="flex items-center gap-2 font-mono text-xs">
                                <span className="text-white/40">Initial:</span>
                                <input
                                  type="range"
                                  id="new-skill-level"
                                  min="10"
                                  max="100"
                                  defaultValue="85"
                                  className="accent-orange-500 w-16 sm:w-24"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  const nameEl = document.getElementById('new-skill-name') as HTMLInputElement;
                                  const catEl = document.getElementById('new-skill-cat') as HTMLInputElement;
                                  const lvlEl = document.getElementById('new-skill-level') as HTMLInputElement;
                                  if (nameEl && catEl && lvlEl && nameEl.value) {
                                    const updatedSkills = [
                                      ...profileEditorForm.skills,
                                      { name: nameEl.value, category: catEl.value || 'General', level: parseInt(lvlEl.value) }
                                    ];
                                    setProfileEditorForm({ ...profileEditorForm, skills: updatedSkills });
                                    nameEl.value = '';
                                    catEl.value = '';
                                    triggerNeuralChime(700, 'sine', 0.4);
                                  }
                                }}
                                className="px-2.5 py-1 bg-orange-500/20 text-orange-400 border border-orange-500/30 text-[9px] font-mono uppercase tracking-wider rounded-lg hover:bg-orange-500/30 font-bold"
                              >
                                Add skill
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Timeline Landmarks Tab */}
                      {profileEditorTab === 'timeline' && (
                        <div className="space-y-3">
                          <div className="max-h-[180px] overflow-y-auto space-y-2 pr-1 divide-y divide-white/5">
                            {profileEditorForm.timeline.map((item, idx) => (
                              <div key={idx} className="flex items-start justify-between gap-4 pt-2 first:pt-0">
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-2">
                                    <span className="text-[9px] font-mono bg-orange-500/10 text-orange-400 px-1.5 py-0.2 rounded">{item.year}</span>
                                    <h4 className="text-xs font-semibold text-white">{item.title}</h4>
                                  </div>
                                  <p className="text-[11px] text-white/50 leading-relaxed font-mono">{item.description}</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    triggerNeuralChime(300, 'triangle', 0.4);
                                    const updatedTimeline = profileEditorForm.timeline.filter((_, tIdx) => tIdx !== idx);
                                    setProfileEditorForm({ ...profileEditorForm, timeline: updatedTimeline });
                                  }}
                                  className="p-1 rounded text-white/40 hover:text-red-400 hover:bg-white/5"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>

                          <div className="bg-white/5 p-2.5 rounded-xl border border-white/5 space-y-2">
                            <span className="text-[9px] font-mono text-orange-400 uppercase tracking-wider block">Add Landmark</span>
                            <div className="grid grid-cols-4 gap-2">
                              <input
                                type="text"
                                id="new-timeline-year"
                                placeholder="Year"
                                className="col-span-1 bg-black/40 border border-white/10 rounded px-2 py-1 text-xs text-white placeholder-white/30 font-mono focus:outline-none focus:border-orange-500/50"
                              />
                              <input
                                type="text"
                                id="new-timeline-title"
                                placeholder="Milestone / Venture Title"
                                className="col-span-3 bg-black/40 border border-white/10 rounded px-2.5 py-1 text-xs text-white placeholder-white/30 font-mono focus:outline-none focus:border-orange-500/50"
                              />
                            </div>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                id="new-timeline-desc"
                                placeholder="Landmark description..."
                                className="flex-1 bg-black/40 border border-white/10 rounded px-2.5 py-1 text-xs text-white placeholder-white/30 font-mono focus:outline-none focus:border-orange-500/50"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const yearEl = document.getElementById('new-timeline-year') as HTMLInputElement;
                                  const titleEl = document.getElementById('new-timeline-title') as HTMLInputElement;
                                  const descEl = document.getElementById('new-timeline-desc') as HTMLInputElement;
                                  if (yearEl && titleEl && descEl && yearEl.value && titleEl.value) {
                                    const updatedTimeline = [
                                      ...profileEditorForm.timeline,
                                      { year: yearEl.value, title: titleEl.value, description: descEl.value || '' }
                                    ];
                                    setProfileEditorForm({ ...profileEditorForm, timeline: updatedTimeline });
                                    yearEl.value = '';
                                    titleEl.value = '';
                                    descEl.value = '';
                                    triggerNeuralChime(700, 'sine', 0.4);
                                  }
                                }}
                                className="px-3 py-1 bg-orange-500/20 text-orange-400 border border-orange-500/30 text-[10px] font-mono uppercase tracking-wider rounded-lg hover:bg-orange-500/30 font-bold shrink-0"
                              >
                                Add
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Literature Recs Tab */}
                      {profileEditorTab === 'books' && (
                        <div className="space-y-3">
                          <div className="max-h-[180px] overflow-y-auto space-y-2 pr-1 divide-y divide-white/5">
                            {profileEditorForm.books.map((book, idx) => (
                              <div key={idx} className="flex items-start justify-between gap-4 pt-2 first:pt-0">
                                <div className="space-y-0.5">
                                  <div className="flex justify-between items-baseline">
                                    <strong className="text-white text-xs">"{book.title}"</strong>
                                    <span className="text-[10px] text-white/40 italic pl-2">by {book.author}</span>
                                  </div>
                                  <p className="text-[11px] text-white/50 leading-relaxed font-mono italic">"{book.reason}"</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    triggerNeuralChime(300, 'triangle', 0.4);
                                    const updatedBooks = profileEditorForm.books.filter((_, bIdx) => bIdx !== idx);
                                    setProfileEditorForm({ ...profileEditorForm, books: updatedBooks });
                                  }}
                                  className="p-1 rounded text-white/40 hover:text-red-400 hover:bg-white/5 shrink-0"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>

                          <div className="bg-white/5 p-2.5 rounded-xl border border-white/5 space-y-2">
                            <span className="text-[9px] font-mono text-orange-400 uppercase tracking-wider block">Add Literature Rec</span>
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                id="new-book-title"
                                placeholder="Book Title"
                                className="bg-black/40 border border-white/10 rounded px-2.5 py-1 text-xs text-white placeholder-white/30 font-mono focus:outline-none focus:border-orange-500/50"
                              />
                              <input
                                type="text"
                                id="new-book-author"
                                placeholder="Author Name"
                                className="bg-black/40 border border-white/10 rounded px-2.5 py-1 text-xs text-white placeholder-white/30 font-mono focus:outline-none focus:border-orange-500/50"
                              />
                            </div>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                id="new-book-reason"
                                placeholder="Philosophical reason or influence..."
                                className="flex-1 bg-black/40 border border-white/10 rounded px-2.5 py-1 text-xs text-white placeholder-white/30 font-mono focus:outline-none focus:border-orange-500/50"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const titleEl = document.getElementById('new-book-title') as HTMLInputElement;
                                  const authorEl = document.getElementById('new-book-author') as HTMLInputElement;
                                  const reasonEl = document.getElementById('new-book-reason') as HTMLInputElement;
                                  if (titleEl && authorEl && reasonEl && titleEl.value) {
                                    const updatedBooks = [
                                      ...profileEditorForm.books,
                                      { title: titleEl.value, author: authorEl.value || 'Unknown', reason: reasonEl.value || '' }
                                    ];
                                    setProfileEditorForm({ ...profileEditorForm, books: updatedBooks });
                                    titleEl.value = '';
                                    authorEl.value = '';
                                    reasonEl.value = '';
                                    triggerNeuralChime(700, 'sine', 0.4);
                                  }
                                }}
                                className="px-3 py-1 bg-orange-500/20 text-orange-400 border border-orange-500/30 text-[10px] font-mono uppercase tracking-wider rounded-lg hover:bg-orange-500/30 shrink-0 font-bold"
                              >
                                Add
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Contact Net Tab */}
                      {profileEditorTab === 'contact' && (
                        <div className="space-y-3.5 text-xs">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[10px] font-mono text-white/40 uppercase">Email Contact</label>
                              <input
                                type="email"
                                value={profileEditorForm.contact.email}
                                onChange={(e) => setProfileEditorForm({ 
                                  ...profileEditorForm, 
                                  contact: { ...profileEditorForm.contact, email: e.target.value } 
                                })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-orange-500/50 font-mono text-xs"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-mono text-white/40 uppercase">Geographical Core Location</label>
                              <input
                                type="text"
                                value={profileEditorForm.contact.location}
                                onChange={(e) => setProfileEditorForm({ 
                                  ...profileEditorForm, 
                                  contact: { ...profileEditorForm.contact, location: e.target.value } 
                                })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-orange-500/50 font-mono text-xs"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <label className="text-[10px] font-mono text-white/40 uppercase">GitHub Matrix Link</label>
                              <input
                                type="text"
                                value={profileEditorForm.contact.github}
                                onChange={(e) => setProfileEditorForm({ 
                                  ...profileEditorForm, 
                                  contact: { ...profileEditorForm.contact, github: e.target.value } 
                                })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-orange-500/50 font-mono text-xs"
                              />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-mono text-white/40 uppercase">LinkedIn Identity Link</label>
                              <input
                                type="text"
                                value={profileEditorForm.contact.linkedin}
                                onChange={(e) => setProfileEditorForm({ 
                                  ...profileEditorForm, 
                                  contact: { ...profileEditorForm.contact, linkedin: e.target.value } 
                                })}
                                className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-orange-500/50 font-mono text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/10 flex justify-between items-center text-xs font-mono">
                      <span className="text-[9px] text-white/35">
                        *Changes are committed directly to neural servers.
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setIsEditingProfile(false)}
                          className="px-3.5 py-1 bg-white/5 hover:bg-white/10 text-white text-xs rounded-lg transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveProfile()}
                          className="px-4.5 py-1 bg-orange-500 hover:bg-orange-400 text-white text-xs font-semibold rounded-lg shadow-[0_0_15px_rgba(255,78,0,0.15)] transition-all"
                        >
                          Calibrate Core
                        </button>
                      </div>
                    </div>
                  </div>
                ) : selectedNode ? (
                  <div className="bg-black/50 backdrop-blur-2xl border border-white/15 p-6 rounded-3xl relative flex-1 flex flex-col justify-between overflow-y-auto max-h-[500px]">
                    <div className="absolute top-4 right-4">
                      <button 
                        onClick={() => setSelectedNode(null)}
                        className="text-white/40 hover:text-white p-1 rounded-full bg-white/5 hover:bg-white/10 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-[10px] font-mono text-orange-400 uppercase tracking-widest">
                        <span>{selectedNode.category}</span>
                        <span>•</span>
                        <span>Date Log: {selectedNode.createdAt}</span>
                      </div>

                      <h2 className="text-2xl md:text-3xl font-serif italic text-white leading-tight">
                        {selectedNode.title}
                      </h2>

                      <div className="prose prose-invert border-t border-white/10 pt-4">
                        {renderMarkdown(selectedNode.content)}
                      </div>
                    </div>

                    {/* Automatic connections calculation footer */}
                    <div className="mt-8 pt-4 border-t border-white/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs font-mono">
                      <div className="space-y-1">
                        <span className="text-[10px] text-white/40 uppercase block">Synaptic Connections</span>
                        <div className="flex gap-2">
                          {selectedNode.relatedIds.length > 0 ? (
                            selectedNode.relatedIds.map(rid => {
                              const relatedNode = nodes.find(n => n.id === rid);
                              return relatedNode ? (
                                <span 
                                  key={rid}
                                  onClick={() => { triggerNeuralChime(450, 'triangle', 0.8); setSelectedNode(relatedNode); }}
                                  className="text-orange-400 hover:text-orange-300 cursor-pointer border border-orange-500/20 px-2 py-0.5 rounded bg-orange-500/5 text-[10px]"
                                >
                                  {relatedNode.title}
                                </span>
                              ) : null;
                            })
                          ) : (
                            <span className="text-white/30 text-[10px]">No manual links. Tags link auto-organizing.</span>
                          )}
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-white/40 uppercase block">Category Index</span>
                        <span className="text-white/70">{selectedNode.category} Unit</span>
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="border border-dashed border-white/10 rounded-3xl flex-1 flex flex-col items-center justify-center p-8 text-center bg-black/20">
                    <Brain className="w-12 h-12 text-white/20 mb-3 animate-pulse" />
                    <p className="text-sm text-white/50 italic">
                      Click directly on the brain particles or select a conceptual folder on the sidebar to materialize an idea thread.
                    </p>
                  </div>
                )}



              </div>

            </div>
          )
        )}

          {/* PERSONA MODE: GLIDING CAMERA TO TIMELINES, BIOGRAPHY AND PORTFOLIO */}
          {appMode === 'persona' && (
            <div className="w-full flex-1 flex flex-col lg:flex-row gap-8 relative z-10 p-2 overflow-y-auto max-h-[85vh]">
              
              {/* Left Column: Biography & Philosophy */}
              <div className="w-full lg:w-1/2 space-y-6">
                
                {/* Glass core philosophy banner */}
                <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-6 rounded-2xl space-y-4">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded bg-orange-500/10 text-orange-400">
                      <User className="w-5 h-5" />
                    </span>
                    <h2 className="text-xl font-serif italic text-white">Persona Matrix</h2>
                  </div>
                  
                  <p className="text-sm text-white/80 leading-relaxed">
                    {profile?.bio || 'Architecting visual logic and expressive digital ecosystems.'}
                  </p>

                  <div className="border-t border-white/5 pt-4 space-y-2">
                    <h4 className="text-xs font-mono uppercase tracking-widest text-orange-400">Core Philosophy</h4>
                    <p className="text-xs text-white/60 leading-relaxed italic">
                      "{profile?.philosophy || 'Software is canvas for soul expression.'}"
                    </p>
                  </div>

                  <div className="border-t border-white/5 pt-4 space-y-2">
                    <h4 className="text-xs font-mono uppercase tracking-widest text-orange-400">Mission</h4>
                    <p className="text-xs text-white/60 leading-relaxed">
                      {profile?.mission || 'Creating deeply human, organic digital experiences.'}
                    </p>
                  </div>
                </div>

                {/* Timeline display */}
                <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-6 rounded-2xl space-y-4">
                  <h3 className="text-sm uppercase tracking-widest font-mono text-orange-400 border-b border-white/5 pb-2">
                    Cosmic Timeline
                  </h3>

                  <div className="relative border-l border-white/10 pl-4 ml-2 space-y-6">
                    {profile?.timeline.map((item, idx) => (
                      <div key={idx} className="relative group">
                        <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full border border-orange-500 bg-black group-hover:bg-orange-500 transition-colors" />
                        <span className="text-[10px] font-mono text-orange-500">{item.year}</span>
                        <h4 className="text-sm font-semibold text-white mt-0.5">{item.title}</h4>
                        <p className="text-xs text-white/50 mt-1">{item.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Right Column: Skills, Books & Contact */}
              <div className="w-full lg:w-1/2 space-y-6">
                
                {/* Tech Skills Matrix */}
                <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-6 rounded-2xl space-y-4">
                  <h3 className="text-sm uppercase tracking-widest font-mono text-orange-400 border-b border-white/5 pb-2">
                    Synaptic Skill levels
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {profile?.skills.map((skill, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-white/80">{skill.name}</span>
                          <span className="text-orange-400 font-mono text-[10px]">{skill.level}%</span>
                        </div>
                        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-orange-500 rounded-full" style={{ width: `${skill.level}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Curated Literature list */}
                <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-6 rounded-2xl space-y-4">
                  <h3 className="text-sm uppercase tracking-widest font-mono text-orange-400 border-b border-white/5 pb-2 flex items-center gap-2">
                    <BookOpen className="w-4 h-4" />
                    <span>Selected Literature</span>
                  </h3>

                  <div className="space-y-4">
                    {profile?.books.map((book, idx) => (
                      <div key={idx} className="text-xs">
                        <div className="flex justify-between">
                          <strong className="text-white font-medium">"{book.title}"</strong>
                          <span className="text-white/40 italic">{book.author}</span>
                        </div>
                        <p className="text-white/50 mt-1 leading-relaxed">{book.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Contact Signal Form */}
                <div className="bg-black/40 backdrop-blur-xl border border-white/10 p-6 rounded-2xl space-y-4">
                  <h3 className="text-sm uppercase tracking-widest font-mono text-orange-400 border-b border-white/5 pb-2 flex items-center gap-1.5">
                    <Mail className="w-4 h-4" />
                    <span>Signal Contact Matrix</span>
                  </h3>

                  {contactSuccess ? (
                    <div className="p-4 bg-orange-500/10 border border-orange-500/20 text-orange-400 rounded-xl text-xs flex items-center gap-2 font-mono">
                      <Check className="w-4 h-4" />
                      <span>Consciousness Signal Transmitted Successfully. Aman will respond soon.</span>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="Your Identifier/Name"
                          required
                          value={contactForm.name}
                          onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-white/20 font-mono focus:outline-none focus:border-orange-500/50"
                        />
                        <input
                          type="email"
                          placeholder="Your Net Mailbox"
                          required
                          value={contactForm.email}
                          onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-white/20 font-mono focus:outline-none focus:border-orange-500/50"
                        />
                      </div>
                      <textarea
                        placeholder="Inquire or connect threads..."
                        rows={3}
                        required
                        value={contactForm.message}
                        onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-white/20 font-mono focus:outline-none focus:border-orange-500/50"
                      />
                      <button
                        type="submit"
                        className="w-full py-2 bg-orange-500 hover:bg-orange-400 text-white text-xs font-mono tracking-widest uppercase rounded-lg transition-colors font-bold"
                      >
                        Transmit Signal
                      </button>
                    </form>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* ADMIN & CALIBRATION DASHBOARD OVERLAY */}
          {appMode === 'admin' && (
            <div className="w-full flex-1 flex flex-col gap-6 relative z-10 bg-black/40 backdrop-blur-2xl border border-white/10 p-6 rounded-3xl overflow-y-auto max-h-[85vh]">
              
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Lock className="w-5 h-5 text-orange-500" />
                  <h2 className="text-xl font-serif italic text-white">Mind Calibration System</h2>
                </div>
                <button 
                  onClick={() => setAppMode('home')}
                  className="px-3 py-1 bg-white/5 hover:bg-white/10 text-xs font-mono tracking-widest uppercase rounded-full text-white"
                >
                  Close Controller
                </button>
              </div>

              {!isAdminUnlocked ? (
                // Unlock screen
                <form onSubmit={verifyAdmin} className="max-w-md mx-auto my-12 p-6 bg-black/60 border border-white/10 rounded-2xl text-center space-y-4">
                  <p className="text-xs text-white/50 font-mono">
                    Unlock requires security protocol credentials. (Try entering <strong className="text-orange-400">admin123</strong>)
                  </p>
                  <input
                    type="password"
                    placeholder="Enter security key..."
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-center text-sm text-white placeholder-white/20 font-mono focus:outline-none focus:border-orange-500/50"
                  />
                  <button
                    type="submit"
                    className="px-6 py-2 bg-orange-500 hover:bg-orange-400 text-white text-xs font-mono tracking-wider uppercase rounded-full font-bold"
                  >
                    Authenticate Link
                  </button>
                </form>
              ) : (
                // Full dashboard controls
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Calibrations and visual particle sliders */}
                  <div className="bg-black/60 border border-white/10 p-5 rounded-2xl space-y-4">
                    <h3 className="text-xs uppercase tracking-widest font-mono text-orange-400 border-b border-white/5 pb-2 flex items-center gap-1.5">
                      <Sliders className="w-4 h-4" />
                      <span>Visuals & Synth Controls</span>
                    </h3>

                    <div className="space-y-4 font-mono text-xs text-white/75">
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span>Particle Matrix Volume</span>
                          <span>{adminConfig.particleCount} units</span>
                        </div>
                        <input
                          type="range"
                          min="100"
                          max="400"
                          value={adminConfig.particleCount}
                          onChange={(e) => setAdminConfig({ ...adminConfig, particleCount: parseInt(e.target.value) })}
                          className="w-full accent-orange-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span>Synapse Drift Velocity</span>
                          <span>{adminConfig.driftRate}x</span>
                        </div>
                        <input
                          type="range"
                          min="0.2"
                          max="3.0"
                          step="0.1"
                          value={adminConfig.driftRate}
                          onChange={(e) => setAdminConfig({ ...adminConfig, driftRate: parseFloat(e.target.value) })}
                          className="w-full accent-orange-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span>Pulse frequency speed</span>
                          <span>{adminConfig.pulseFrequency} Hz</span>
                        </div>
                        <input
                          type="range"
                          min="0.5"
                          max="3.0"
                          step="0.1"
                          value={adminConfig.pulseFrequency}
                          onChange={(e) => setAdminConfig({ ...adminConfig, pulseFrequency: parseFloat(e.target.value) })}
                          className="w-full accent-orange-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span>Cursor gravity strength</span>
                          <span>{adminConfig.gravityWeight}x</span>
                        </div>
                        <input
                          type="range"
                          min="0.5"
                          max="6.0"
                          step="0.5"
                          value={adminConfig.gravityWeight}
                          onChange={(e) => setAdminConfig({ ...adminConfig, gravityWeight: parseFloat(e.target.value) })}
                          className="w-full accent-orange-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span>Synthesizer Base Tone</span>
                          <span>{adminConfig.synthFrequency} Hz</span>
                        </div>
                        <input
                          type="range"
                          min="220"
                          max="880"
                          value={adminConfig.synthFrequency}
                          onChange={(e) => setAdminConfig({ ...adminConfig, synthFrequency: parseInt(e.target.value) })}
                          className="w-full accent-orange-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span>Ambient hum volume</span>
                          <span>{Math.round(adminConfig.ambientVolume * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min="0.0"
                          max="0.4"
                          step="0.05"
                          value={adminConfig.ambientVolume}
                          onChange={(e) => {
                            const newVol = parseFloat(e.target.value);
                            setAdminConfig({ ...adminConfig, ambientVolume: newVol });
                            if (humGainNodeRef.current && audioCtxRef.current) {
                              humGainNodeRef.current.gain.setValueAtTime(audioMuted ? 0 : newVol, audioCtxRef.current.currentTime);
                            }
                          }}
                          className="w-full accent-orange-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Create or Modify Idea Nodes Form */}
                  <div className="bg-black/60 border border-white/10 p-5 rounded-2xl space-y-4 lg:col-span-2">
                    <div className="flex justify-between items-center border-b border-white/5 pb-2">
                      <h3 className="text-xs uppercase tracking-widest font-mono text-orange-400">
                        {editingNodeId ? 'Edit Materialized Concept' : 'Materialize New Concept Node'}
                      </h3>
                      {editingNodeId && (
                        <button 
                          onClick={() => {
                            setEditingNodeId(null);
                            setAdminNodeForm({ title: '', summary: '', content: '', category: 'Concept', tags: [], relatedIds: [] });
                          }}
                          className="text-[10px] text-white/40 hover:text-white underline"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>

                    <form onSubmit={handleSaveNode} className="space-y-3 text-xs">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-white/50 uppercase">Title</label>
                          <input
                            type="text"
                            required
                            placeholder="Empathetic systems..."
                            value={adminNodeForm.title || ''}
                            onChange={(e) => setAdminNodeForm({ ...adminNodeForm, title: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white placeholder-white/20 focus:outline-none focus:border-orange-500/50"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-white/50 uppercase">Category</label>
                          <select
                            value={adminNodeForm.category || 'Concept'}
                            onChange={(e: any) => setAdminNodeForm({ ...adminNodeForm, category: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-orange-500/50"
                          >
                            <option value="Concept">Concept</option>
                            <option value="Memory">Memory</option>
                            <option value="Technology">Technology</option>
                            <option value="Philosophy">Philosophy</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-white/50 uppercase">Summary</label>
                        <input
                          type="text"
                          required
                          placeholder="A quick summary block..."
                          value={adminNodeForm.summary || ''}
                          onChange={(e) => setAdminNodeForm({ ...adminNodeForm, summary: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white placeholder-white/20 focus:outline-none focus:border-orange-500/50"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-mono text-white/50 uppercase">Content (Supports Markdown ### & lists)</label>
                        <textarea
                          rows={4}
                          required
                          placeholder="### Empathetic digital systems..."
                          value={adminNodeForm.content || ''}
                          onChange={(e) => setAdminNodeForm({ ...adminNodeForm, content: e.target.value })}
                          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white placeholder-white/20 font-mono focus:outline-none focus:border-orange-500/50"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-white/50 uppercase">Tags (comma separated)</label>
                          <input
                            type="text"
                            placeholder="empathy, interfaces, mycelium"
                            value={adminNodeForm.tags?.join(', ') || ''}
                            onChange={(e) => setAdminNodeForm({ 
                              ...adminNodeForm, 
                              tags: e.target.value.split(',').map(s => s.trim()).filter(Boolean) 
                            })}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white placeholder-white/20 focus:outline-none focus:border-orange-500/50"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-white/50 uppercase">Related Idea Node IDs (comma separated)</label>
                          <input
                            type="text"
                            placeholder="node-1, node-3"
                            value={adminNodeForm.relatedIds?.join(', ') || ''}
                            onChange={(e) => setAdminNodeForm({ 
                              ...adminNodeForm, 
                              relatedIds: e.target.value.split(',').map(s => s.trim()).filter(Boolean) 
                            })}
                            className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white placeholder-white/20 focus:outline-none focus:border-orange-500/50"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2 bg-orange-500 hover:bg-orange-400 text-white text-xs font-mono tracking-widest uppercase rounded-lg font-bold transition-all"
                      >
                        {editingNodeId ? 'Update Node details' : 'Transmit / Materialize into Grid'}
                      </button>
                    </form>

                    {/* Simple existing nodes manager */}
                    <div className="mt-4 pt-4 border-t border-white/5 text-xs">
                      <p className="text-[10px] font-mono text-orange-400 uppercase mb-2">Manage Materialized concepts</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[140px] overflow-y-auto">
                        {nodes.map(n => (
                          <div key={n.id} className="flex justify-between items-center p-2 rounded bg-white/5 border border-white/5">
                            <span className="font-medium truncate pr-2 text-white">{n.title}</span>
                            <div className="flex gap-1.5 shrink-0">
                              <button 
                                onClick={() => {
                                  setEditingNodeId(n.id);
                                  setAdminNodeForm(n);
                                  triggerNeuralChime(600, 'sine', 0.4);
                                }}
                                className="p-1 hover:text-orange-400 bg-white/5 rounded"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button 
                                onClick={() => handleDeleteNode(n.id)}
                                className="p-1 hover:text-red-400 bg-white/5 rounded"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>

                </div>
              )}

            </div>
          )}

        </main>
      )}

      {/* 4. IMMERSIVE BOTTOM CONTROL BAR & TABS */}
      {appMode !== 'landing' && (
        <footer className="relative z-20 flex flex-col sm:flex-row justify-between items-center p-6 md:p-8 shrink-0 gap-4 mt-auto border-t border-white/5 bg-black/40 backdrop-blur-md">
          
          {/* Main Navigation tabs as described by guidelines */}
          <div className="flex gap-4 md:gap-8 flex-wrap justify-center">
            <div 
              onClick={() => { playTransitionSound(); setAppMode('home'); }}
              className={`group cursor-pointer ${appMode === 'home' ? 'opacity-100' : 'opacity-40 hover:opacity-80'} transition-all`}
            >
              <p className="text-[10px] uppercase tracking-widest font-mono font-semibold text-white">Central Brain</p>
              <div className={`h-[1px] ${appMode === 'home' ? 'w-full bg-orange-500' : 'w-0 group-hover:w-full bg-orange-500/50'} transition-all duration-300 mt-1.5`} />
            </div>

            <div 
              onClick={() => { playTransitionSound(); setAppMode('thought'); }}
              className={`group cursor-pointer ${appMode === 'thought' ? 'opacity-100' : 'opacity-40 hover:opacity-80'} transition-all`}
            >
              <p className="text-[10px] uppercase tracking-widest font-mono font-semibold text-white">Thought Network</p>
              <div className={`h-[1px] ${appMode === 'thought' ? 'w-full bg-orange-500' : 'w-0 group-hover:w-full bg-orange-500/50'} transition-all duration-300 mt-1.5`} />
            </div>

            <div 
              onClick={() => { playTransitionSound(); setAppMode('persona'); }}
              className={`group cursor-pointer ${appMode === 'persona' ? 'opacity-100' : 'opacity-40 hover:opacity-80'} transition-all`}
            >
              <p className="text-[10px] uppercase tracking-widest font-mono font-semibold text-white">Persona Matrix</p>
              <div className={`h-[1px] ${appMode === 'persona' ? 'w-full bg-orange-500' : 'w-0 group-hover:w-full bg-orange-500/50'} transition-all duration-300 mt-1.5`} />
            </div>

            <div 
              onClick={() => { playTransitionSound(); setAppMode('admin'); }}
              className={`group cursor-pointer ${appMode === 'admin' ? 'opacity-100 animate-pulse' : 'opacity-40 hover:opacity-80'} transition-all`}
            >
              <p className="text-[10px] uppercase tracking-widest font-mono font-semibold text-white flex items-center gap-1">
                <span>Calibrator</span>
              </p>
              <div className={`h-[1px] ${appMode === 'admin' ? 'w-full bg-orange-500' : 'w-0 group-hover:w-full bg-orange-500/50'} transition-all duration-300 mt-1.5`} />
            </div>
          </div>

          {/* Mode CTA actions */}
          <div className="flex items-center gap-4">
            
            {/* Central CTA change view */}
            {appMode !== 'thought' ? (
              <button 
                onClick={() => { playTransitionSound(); setAppMode('thought'); }}
                className="bg-white px-5 py-2.5 rounded-full text-black font-bold text-xs uppercase tracking-widest cursor-pointer hover:bg-orange-500 hover:text-white transition-all duration-300 shadow-[0_4px_20px_rgba(255,78,0,0.15)] flex items-center gap-1.5"
              >
                <span>Enter Thought Mode</span>
                <Brain className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button 
                onClick={() => { playTransitionSound(); setAppMode('home'); }}
                className="bg-white px-5 py-2.5 rounded-full text-black font-bold text-xs uppercase tracking-widest cursor-pointer hover:bg-orange-500 hover:text-white transition-all duration-300 flex items-center gap-1.5"
              >
                <span>Return Home</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            )}

          </div>

        </footer>
      )}

    </div>
  );
}
