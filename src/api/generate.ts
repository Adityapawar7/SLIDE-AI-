/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable prefer-const */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable react/display-name */
// Gemini API integration - using Gemini 2.5 Flash
export async function generatePresentation(topic: string, description: string, _template: string) {
  try {
    console.log('⚡ Generating with Groq...');

    const prompt = `You are an expert presentation designer and AI content generator. 

First, act as an AI Prompt Enhancer. Take the user's topic: "${topic}" and enhance it into a professional, compelling presentation title.
Additional details provided by user: ${description || 'None'}

Second, act as a Presentation Architect. Determine the exact number of slides needed to thoroughly cover this enhanced topic (between 5 and 12 slides depending on complexity).

Third, generate a JSON array of slides with this EXACT structure (only output valid JSON):
{
  "slides": [
    {
      "id": 1,
      "title": "[enhanced presentation title in all lowercase]",
      "content": ["High-level engaging hook", "Core purpose of this presentation"],
      "type": "title",
      "layout": "center",
      "imagePrompt": "Cinematic wide-angle photograph of [topic-specific subject], dramatic volumetric lighting, moody dark background with warm gold accent lights, ultra-realistic, 8K, shallow depth of field, professional studio quality",
      "stockKeywords": "technology digital abstract",
      "speakerNotes": "Welcome everyone to our presentation today. We will be discussing..."
    },
    {
      "id": 2,
      "title": "[Concept Overview]",
      "content": ["Detailed explanation point 1", "Detailed explanation point 2", "Detailed explanation point 3", "Detailed explanation point 4"],
      "type": "bullet",
      "layout": "left",
      "stockKeywords": "business strategy growth",
      "speakerNotes": "Let's dive right into the core concepts..."
    },
    {
      "id": 3,
      "title": "[System Architecture or Visual Concept]",
      "content": ["Write a full sentence explaining this visual", "Write a second sentence providing context"],
      "type": "image",
      "layout": "split",
      "imagePrompt": "Hyper-realistic 3D render of [specific visual for slide topic], cinematic studio lighting with volumetric fog, dark moody background with subtle colored accent lights, unreal engine quality, 8K detail, professional product photography style",
      "stockKeywords": "network server technology",
      "speakerNotes": "As you can see in this diagram..."
    },
    {
      "id": 4,
      "title": "[Data or Comparison]",
      "content": ["Explain what this data tells us", "Insight into why this trend matters", "Projected outcome based on metrics"],
      "type": "chart",
      "layout": "left",
      "chartData": [{"label": "Ad Revenue", "value": 50}, {"label": "Subscriptions", "value": 80}, {"label": "Enterprise", "value": 120}],
      "stockKeywords": "analytics chart business",
      "speakerNotes": "Looking at the numbers..."
    }
,
    {
      "id": 5,
      "title": "[Interactive Knowledge Check]",
      "content": ["Multiple choice question related to the topic?", "Option A", "Option B", "Option C", "Option D"],
      "type": "quiz",
      "layout": "center",
      "correctAnswer": 2,
      "speakerNotes": "Let's pause and see what you think about this..."
    }
  ]
}

CRITICAL INSTRUCTIONS:
1. Available slide types: "title", "bullet", "content", "chart", "image", "timeline", "comparison", "process", "quiz", "conclusion".
2. "title" SLIDES MUST BE IN ALL LOWERCASE. ALL OTHER SLIDES MUST HAVE PROPER TITLE CASING.
3. NEVER USE PLACEHOLDERS LIKE "Benefit 1" OR "Detailed point 1". YOU MUST WRITE ACTUAL, RESEARCHED, THOROUGH CONTENT FOR EVERY BULLET POINT.
4. "process" TYPE SLIDES MUST EXPLAIN EACH PHASE (e.g., "Phase 1: Planning - We must identify user requirements first.")
5. "image" TYPE SLIDES MUST INCLUDE A REAL DESCRIPTION IN THE 'content' ARRAY ALONG WITH A HIGHLY DESCRIPTIVE 'imagePrompt'. The imagePrompt MUST be written like a professional AI art prompt with these elements:
   - SPECIFIC SUBJECT: Describe exactly what should be in the image (e.g., "a humanoid robot hand holding a glowing origami crane")
   - ART STYLE: Specify the style (e.g., "cinematic photograph", "hyper-realistic 3D render", "editorial product photography")
   - LIGHTING: Always include lighting description (e.g., "dramatic volumetric lighting", "warm golden hour light", "moody neon accent lights")
   - MOOD/COLORS: Include color grading (e.g., "dark moody background with warm gold accents", "deep blue and teal color palette")
   - QUALITY: Always end with "8K, ultra-detailed, professional quality"
   EXAMPLE GOOD PROMPTS:
   - "Cinematic close-up photograph of a robotic arm assembling microchips on a circuit board, dramatic blue LED lighting, dark background, shallow depth of field, 8K ultra-detailed"
   - "Hyper-realistic 3D render of a futuristic city skyline with holographic data displays, volumetric fog, neon purple and cyan accents, unreal engine quality, 8K"
   - "Editorial photograph of a diverse team collaborating around a holographic display table, warm golden lighting, modern glass office, professional quality, 8K"
   NEVER USE GENERIC PROMPTS LIKE "professional photography of technology" — BE SPECIFIC AND CINEMATIC.
6. EVERY slide MUST include "stockKeywords" containing 3-4 professional keywords (e.g., "technology code futuristic") that would return high-quality results in an Unsplash search.
7. "chart" TYPE SLIDES MUST INCLUDE SYNTHESIZED DATA IN 'chartData'. The 'label' MUST BE HIGHLY SPECIFIC TO THE TOPIC (e.g. "Q1 Sales", "Mobile Users") and NEVER generic things like "Data 1", "Data 2". Include 4-6 data points. Provide real text explaining the numbers in 'content'.
8. "quiz" TYPE SLIDES MUST INCLUDE a question as content[0], and 3-4 possible answers as the remaining content array items. 'correctAnswer' must be the index (1-based from the options) of the right answer.
9. AVOID ABRUPT ENDINGS OR DUPLICATE CONCLUSION TEXT. Provide a final wrap-up thought instead of just repeating "Conclusion".
10. EVERY SLIDE MUST INCLUDE A DESCRIPTIVE "title". DO NOT LEAVE THE TITLE BLANK.
11. EVERY slide MUST include "speakerNotes" with a natural-sounding script.
12. Return ONLY valid JSON, no markdown blocks around it, no conversational text.`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile', // Fast, powerful model
        messages: [
          { role: 'system', content: 'You are an elite presentation creator similar to Gamma AI. You only reply with perfect, raw JSON. Never include markdown blocks.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 6000
      })
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Groq API error: ${response.status} - ${error}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    // Extract JSON from response (even if strictly application/json, it never hurts to be safe)
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid JSON response');

    const parsed = JSON.parse(jsonMatch[0]);
    console.log('✅ Groq generation successful!');
    
    // Check if the slides exist in the structure
    if (!parsed.slides || !Array.isArray(parsed.slides)) {
      throw new Error("JSON response did not contain the 'slides' array property.");
    }
    
    return parsed.slides;

  } catch (error) {
    console.error('❌ Groq Error:', error);
    // Fallback to mock data - pass description to the function
    return generateMockSlides(topic, description);
  }
}

// Mock data function (fallback) - NOW WITH description PARAMETER
function generateMockSlides(topic: string, description: string) {
  // Use description if available, otherwise use default benefits
  const benefits = description
    ? description.split(' ').slice(0, 4)
    : ['Reduced cognitive load for designers and engineers', 'Faster iteration cycles allows for 10x output', 'Seamlessly integrates with your current workflow stack', 'Significantly lower cost per asset generated'];

  return [
    {
      id: 1,
      title: topic.toLowerCase(),
      content: ['A modern approach to automation', 'Powered by the next generation of generative AI models'],
      type: 'title',
      layout: 'center',
      imagePrompt: `Cinematic wide-angle photograph of a futuristic workspace representing ${topic}, dramatic volumetric lighting with warm gold and cool blue accents, dark moody background, shallow depth of field, ultra-realistic, 8K, professional studio quality`,
      stockKeywords: 'technology futuristic abstract dark',
      speakerNotes: `Welcome everyone to this presentation on ${topic}. Today we'll cover its impact, applications, and what the future holds for this technology.`
    },
    {
      id: 2,
      title: 'Introduction & Core Concepts',
      content: [
        'Breaking down the fundamental pillars of this technology',
        'Understanding how contextual syntax processing really works under the hood',
        'Why current industry leaders are rapidly adopting these systems',
        'Defining the strict scope and objectives for Q3 implementation'
      ],
      type: 'bullet',
      layout: 'left',
      stockKeywords: 'technology light bulb brain',
      speakerNotes: `Let's start by defining our core concepts. Understanding these fundamentals is crucial for grasping the broader implications.`
    },
    {
      id: 3,
      title: 'Visual Architecture & Flow',
      content: ['This diagram illustrates the interconnected neural pathways required to process the data effectively in real-time.', 'Notice how the load balancers actively distribute queries to prevent bottlenecking the core generation module.'],
      type: 'image',
      layout: 'split',
      imagePrompt: `Hyper-realistic 3D render of glowing interconnected neural network nodes representing ${topic}, cinematic studio lighting with volumetric fog, dark moody background with subtle neon blue accent lights, unreal engine quality, 8K detail`,
      stockKeywords: 'technology network infrastructure futuristic',
      speakerNotes: `As you can see in this visualization, the architecture is designed to be highly interconnected without creating any single points of failure.`
    },
    {
      id: 4,
      title: 'Exponential Growth & Adoption',
      content: ['Enterprise adoption rates have doubled every 6 months', 'Global market expansion is currently exceeding previous analyst expectations', 'Long-term forecasting predicts market saturation by 2028'],
      type: 'chart',
      layout: 'left',
      chartData: [
        { label: "North America", value: 35 },
        { label: "Europe", value: 65 },
        { label: "Asia Pacific", value: 110 },
        { label: "Latin America", value: 45 },
        { label: "Middle East", value: 25 }
      ],
      stockKeywords: 'chart growth data',
      speakerNotes: `The numbers speak for themselves. We've seen massive, exponential growth over the last three years across all key demographics.`
    },
    {
      id: 5,
      title: 'Interactive Knowledge Check',
      content: [
        'Which region saw the highest exponential growth metric in Q1 2023?',
        'North America',
        'Europe',
        'Asia Pacific',
        'Latin America'
      ],
      type: 'quiz',
      layout: 'center',
      correctAnswer: 3,
      stockKeywords: 'question quiz mark',
      speakerNotes: `Before we move onto strategic advantages, let's see who's been paying attention to the data.`
    },
    {
      id: 6,
      title: 'Strategic Advantages',
      content: benefits,
      type: 'bullet',
      layout: 'left',
      stockKeywords: 'success strategy business',
      speakerNotes: `Implementing these strategies yields several immediate, measurable benefits for both your short-term sprint goals and long-term OKRs.`
    },
    {
      id: 7,
      title: 'Implementation Workflow',
      content: [
        'Phase 1: Discovery - Auditing existing systems and assigning initial resources',
        'Phase 2: Integration - Connecting the new APIs alongside legacy codebases safely',
        'Phase 3: Deployment - Slowly rolling out the feature flag to 10% of users'
      ],
      type: 'process',
      layout: 'center',
      stockKeywords: 'workflow process project',
      speakerNotes: `This clearly defined three-phase workflow ensures that absolutely nothing falls through the cracks during the transition.`
    },
    {
      id: 8,
      title: 'Final Thoughts & Next Steps',
      content: ['We must act now to secure our competitive moat', 'Initial team training begins next Monday', 'Please drop any questions in the Slack channel'],
      type: 'conclusion',
      layout: 'center',
      stockKeywords: 'finish end success',
      speakerNotes: `To summarize, the future looks extremely bright if we execute correctly. Thank you for your time and attention today, I look forward to working with all of you on this.`
    }
  ];
}

export async function refineSpeakerNotes(currentNotes: string, slideTitle: string, topic: string) {
  try {
    const prompt = `You are an expert presentation coach. 
Refine the following speaker notes for a slide titled "${slideTitle}" in a presentation about "${topic}".
Current notes: "${currentNotes}"

Make the notes more professional, engaging, and persuasive. Use a natural speaking tone. 
Keep the refined version to a similar length (2-4 sentences).
Return ONLY the refined text, no conversational filler or markdown.`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: 'You are a professional presentation coach. You only reply with the refined text.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 500
      })
    });

    if (!response.ok) throw new Error('API request failed');

    const data = await response.json();
    return data.choices[0].message.content.trim();
  } catch (error) {
    console.error('Refine error:', error);
    return currentNotes; // Fallback to original
  }
}

export async function rewriteSlideContent(
  currentContent: string[],
  slideTitle: string,
  slideType: string,
  topic: string
): Promise<{ title: string; content: string[] }> {
  try {
    const prompt = `You are an expert presentation content writer.
You are rewriting a slide for a presentation about "${topic}".
The slide is of type "${slideType}" and is titled "${slideTitle}".
The current content bullet points are:
${currentContent.map((c, i) => `${i + 1}. ${c}`).join('\n')}

Rewrite this slide to be more professional, engaging, and data-rich. 
- Keep the same number of bullet points (${currentContent.length}).
- Make each point more specific, insightful, and actionable.
- If the slide type is "chart", also suggest better chart labels.
- If titles can be improved, suggest a better title too.

Return ONLY valid JSON in this exact format, no markdown:
{
  "title": "Improved Slide Title",
  "content": ["Improved point 1", "Improved point 2", "..."]
}`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: 'You are a professional presentation writer. You only reply with raw JSON.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 1500
      })
    });

    if (!response.ok) throw new Error('API request failed');

    const data = await response.json();
    const raw = data.choices[0].message.content.trim();
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid JSON response');

    const parsed = JSON.parse(jsonMatch[0]);
    return {
      title: parsed.title || slideTitle,
      content: Array.isArray(parsed.content) ? parsed.content : currentContent
    };
  } catch (error) {
    console.error('Rewrite error:', error);
    return { title: slideTitle, content: currentContent };
  }
}