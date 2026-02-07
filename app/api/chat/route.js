import { NextResponse } from 'next/server';
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../convex/_generated/api";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL);

// OpenRouter API Configuration
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_BASE_URL = 'https://openrouter.ai/api/v1';
const MODEL = 'meta-llama/llama-3.1-8b-instruct';

// PED Keywords for safety
const PED_KEYWORDS = [
  'steroids', 'sarms', 'peds', 'testosterone', 'cycle', 'stack',
  'clenbuterol', 'hgh', 'insulin', 'anavar', 'dianabol', 'trenbolone'
];

// Agent triggers
const AGENT_TRIGGERS = {
  strength: ['muscle', 'strength', 'bench', 'squat', 'deadlift', 'hypertrophy', 'weights', 'lifting', 'program', 'workout'],
  calisthenics: ['bodyweight', 'calisthenics', 'pullup', 'pushup', 'handstand', 'muscle-up'],
  physio: ['pain', 'injury', 'hurt', 'swelling', 'strain', 'sprain', 'safe', 'modification', 'avoid'],
  dietitian: ['diet', 'nutrition', 'food', 'calories', 'protein', 'meal', 'eating', 'macro', 'eat'],
  athlete: ['sport', 'athlete', 'cricket', 'football', 'speed', 'agility', 'competition'],
  female: ['menstrual', 'cycle', 'pcos', 'pregnancy', 'period', 'women', 'female'],
  pt_form_analysis: ['form', 'technique', 'check', 'video', 'webcam', 'posture', 'angle', 'movement', 'correction'],
};

// RAG Content
const RAG_CONTENT = {
  strength: `
# STRENGTH TRAINING KNOWLEDGE
- Progressive overload: Increase weight 2.5-5% weekly
- Rep ranges: Hypertrophy 8-12, Strength 3-6, Endurance 12-20
- Key exercises: Squat, Deadlift, Bench Press, Rows, Overhead Press
- Rest periods: 2-3 min for strength, 60-90s for hypertrophy
- Form cues: Neutral spine, controlled tempo, full ROM
`,
  physio: `
# PHYSIO/SAFETY KNOWLEDGE  
- Red flags: Sharp pain, numbness, sudden swelling - STOP immediately
- Common issues: Knee valgus, rounded back, shoulder impingement
- Modifications: Always provide 2-3 alternatives when restricting exercises
- Recovery: RICE protocol, 48hr rest for acute injuries
- Never just remove exercises - always suggest safe alternatives
`,
  dietitian: `
# NUTRITION KNOWLEDGE
- Protein: 1.6-2.2g per kg body weight for muscle gain
- Fat loss: 300-500 calorie deficit, high protein
- Muscle gain: 200-300 calorie surplus
- Indian diet options: Paneer, dal, eggs, chicken, fish
- Hydration: 35-40ml per kg body weight
`,
  athlete: `
# ATHLETE TRAINING KNOWLEDGE
- Periodization: Off-season strength, pre-season power, in-season maintenance
- Sport-specific: Train movement patterns used in sport
- Recovery: Critical for athletes - adequate sleep, nutrition timing
- Conditioning: Sport-specific energy system training
`,
  female: `
# FEMALE-SPECIFIC KNOWLEDGE
- Menstrual phases: Follicular (high energy), Luteal (reduce intensity)
- Focus areas: Glutes, core stability, upper body strength
- Modifications: Higher rep ranges often beneficial
- Nutrition: Iron, calcium, vitamin D emphasis
`,
  calisthenics: `
# CALISTHENICS KNOWLEDGE
- Progressions: Wall pushup → Incline → Regular → Decline → One-arm
- Pull-up progression: Dead hang → Negatives → Band assisted → Full
- Skills: Handstand, muscle-up, front lever, planche
- Focus: Control, form, time under tension
`,
  pt_form_analysis: `
# FORM ANALYSIS KNOWLEDGE
- Uses pose estimation keypoints for real-time form evaluation
- Analyzes joint angles and compares to ideal ranges
- Detects: Squat, Deadlift, Push-up, Pull-up patterns

SQUAT FORM:
- Knee angle: 80-100° at bottom (parallel depth)
- Hip angle: 70-110° during descent
- Knees must track over toes (no valgus collapse)
- Torso: 45-70° forward lean acceptable
- Red flags: Knees caving in >15°, excessive rounding

DEADLIFT FORM:
- Hip hinge pattern, NOT a squat
- Spine: Must stay 165-180° (nearly straight)
- Starting hip angle: 70-110°
- STOP if back rounds <150° - disc injury risk
- Shoulders slightly ahead of bar at start

PUSHUP FORM:
- Elbow angle at bottom: 45-90°
- Elbows: 30-45° from body (not flared)
- Body line: Straight plank 165-180°
- Full ROM: Chest near ground
- Core engaged throughout

PULLUP FORM:
- Full ROM: Dead hang (175° elbow) to chin over bar (45-90° elbow)
- No excessive kipping/swinging
- Controlled tempo both directions
- Shoulder blades retracted at top

SAFETY PRIORITIES:
- STOP for: Lumbar flexion >25°, knee valgus >15°, elbow hyperextension >5°
- Always provide corrective cues with angle feedback
- Use movement-based cues (e.g., "drive knees out" not just "fix angle")
`
};

function detectAgents(query, profile) {
  const queryLower = query.toLowerCase();
  const agents = [];

  for (const [agent, triggers] of Object.entries(AGENT_TRIGGERS)) {
    if (triggers.some(trigger => queryLower.includes(trigger))) {
      agents.push(agent);
    }
  }

  // Only add physio if injuries exist AND query is fitness-related
  if (agents.length > 0 && profile?.injuries?.length > 0 && !agents.includes('physio')) {
    agents.unshift('physio');
  }

  // Only add female specialist if query is fitness-related
  if (agents.length > 0 && profile?.gender === 'female' && !agents.includes('female')) {
    agents.unshift('female');
  }

  // If no agents detected, return 'general' for conversational responses
  if (agents.length === 0) agents.push('general');

  return agents;
}

function selectProtocol(agents, profile) {
  if (profile?.injuries?.length > 0) return 'hierarchical_override';
  if (agents.length === 1) return 'direct_report';
  if (agents.length >= 3) return 'parallel_synthesis';
  return 'linear_progression';
}

async function callOpenRouter(messages) {
  const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://pt-master-ai.com',
      'X-Title': 'PT Master AI'
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      max_tokens: 800,
      temperature: 0.7
    })
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`API Error: ${error}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

export async function POST(request) {
  try {
    const { message, profile, userId } = await request.json();

    // Get or create chat session for logged-in users
    let sessionId = null;
    if (userId) {
      try {
        sessionId = await convex.mutation(api.chats.getOrCreateSession, { userId });
      } catch (error) {
        console.log('Could not create session:', error);
      }
    }

    // PED Safety Check
    const lowerMessage = message.toLowerCase();
    if (PED_KEYWORDS.some(keyword => lowerMessage.includes(keyword))) {
      const safetyResponse = `⚠️ **Important Safety Notice**

I cannot and will not provide advice on performance-enhancing drugs (PEDs), steroids, or similar substances. These can have serious health consequences.

Instead, I'm here to help you achieve your fitness goals through:
- Evidence-based training programs
- Proper nutrition strategies  
- Safe supplement recommendations (protein, creatine, etc.)
- Recovery and injury prevention

Would you like help with any of these areas?`;

      // Save to Convex
      if (userId && sessionId) {
        try {
          await convex.mutation(api.chats.addMessage, {
            sessionId,
            role: 'user',
            content: message,
          });
          await convex.mutation(api.chats.addMessage, {
            sessionId,
            role: 'assistant',
            content: safetyResponse,
            agents: [],
            protocol: 'safety_override',
          });
        } catch (error) {
          console.error('Error saving to Convex:', error);
        }
      }

      return NextResponse.json({
        response: safetyResponse,
        agents_used: [],
        protocol: 'safety_override',
        steps: [{
          agent: 'Safety Monitor',
          action: 'Blocked PED query',
          status: 'blocked'
        }]
      });
    }

    // Detect agents and build response
    const agents = detectAgents(message, profile);
    const protocol = selectProtocol(agents, profile);
    const ragContext = agents.map(a => RAG_CONTENT[a] || '').join('\n\n');

    const profileContext = profile ? `
CLIENT PROFILE:
- Name: ${profile.name}
- Age: ${profile.age}
- Gender: ${profile.gender}
- Weight: ${profile.weight_kg}kg
- Height: ${profile.height_cm}cm
- Experience: ${profile.experience}
- Goal: ${profile.goal}
- Training Days: ${profile.training_days}/week
- Session Duration: ${profile.session_duration} min
${profile.injuries?.length > 0 ? `- INJURIES: ${profile.injuries.join(', ')}` : ''}
${profile.sport ? `- Sport: ${profile.sport}` : ''}
` : '';

    const systemPrompt = `You are PT Master AI, a friendly and knowledgeable fitness assistant.

${agents.includes('general') ? '' : ragContext}

${profileContext}

IMPORTANT RULES:
1. Answer the user's ACTUAL question - don't always give workout plans
2. If they ask a general question, answer conversationally
3. Only provide workout plans when specifically asked for workouts, programs, or exercises
4. NEVER recommend steroids or PEDs
5. If injuries exist and they ask about exercises, prioritize safety and provide alternatives
6. Be specific with sets, reps, and form cues ONLY when giving workout advice
7. Be friendly, encouraging, and helpful
8. Use markdown formatting for clarity
9. Keep responses focused and relevant to what was asked

${agents.includes('general') ? 'The user is asking a general question - respond helpfully without pushing workout recommendations.' : `Agents consulted: ${agents.join(', ')}\nProtocol: ${protocol}`}`;

    const response = await callOpenRouter([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: message }
    ]);

    const steps = agents.map((agent, i) => ({
      agent: agent.charAt(0).toUpperCase() + agent.slice(1) + ' AI',
      action: i === 0 ? 'Analyzing query...' : 'Providing expertise...',
      status: 'complete'
    }));

    steps.push({
      agent: 'PT Master',
      action: 'Synthesizing response...',
      status: 'complete'
    });

    // Save to Convex
    if (userId && sessionId) {
      try {
        await convex.mutation(api.chats.addMessage, {
          sessionId,
          role: 'user',
          content: message,
        });

        await convex.mutation(api.chats.addMessage, {
          sessionId,
          role: 'assistant',
          content: response,
          agents,
          protocol,
        });
      } catch (error) {
        console.error('Error saving to Convex:', error);
      }
    }

    return NextResponse.json({
      response,
      agents_used: agents,
      protocol,
      steps
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({
      response: `Error: ${error.message}`,
      agents_used: [],
      protocol: 'error',
      steps: []
    }, { status: 500 });
  }
}
