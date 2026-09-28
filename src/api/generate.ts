// Server-side AI integration with Gemini 3.8 Flash via /api/* routes
export async function generatePresentation(topic: string, description: string, template: string) {
  try {
    const response = await fetch('/api/generate-presentation', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        topic,
        description,
        template
      })
    });

    if (response.ok) {
      const data = await response.json();
      if (data.slides && Array.isArray(data.slides) && data.slides.length > 0) {
        return data.slides;
      }
    }
    return generateMockSlides(topic, description);
  } catch (error) {
    console.warn('API error, using fallback slides:', error);
    return generateMockSlides(topic, description);
  }
}

// Mock data function (fallback)
function generateMockSlides(topic: string, description: string) {
  const cleanTopic = topic.trim() || 'Modern Technology';
  const benefits = description
    ? description.split(/\s+/).slice(0, 4)
    : ['Reduced cognitive load for designers and engineers', 'Faster iteration cycles allows for 10x output', 'Seamlessly integrates with your current workflow stack', 'Significantly lower cost per asset generated'];

  return [
    {
      id: 1,
      title: cleanTopic.toLowerCase(),
      content: ['A modern approach to automation', 'Powered by the next generation of generative AI models'],
      type: 'title',
      layout: 'center',
      imagePrompt: `Cinematic wide-angle photograph of a futuristic workspace representing ${cleanTopic}, dramatic volumetric lighting with warm gold and cool blue accents, dark moody background, shallow depth of field, ultra-realistic, 8K, professional studio quality`,
      stockKeywords: 'technology futuristic abstract dark',
      speakerNotes: `Welcome everyone to this presentation on ${cleanTopic}. Today we'll cover its impact, applications, and what the future holds for this technology.`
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
      content: [
        'This diagram illustrates the interconnected neural pathways required to process the data effectively in real-time.',
        'Notice how the load balancers actively distribute queries to prevent bottlenecking the core generation module.'
      ],
      type: 'image',
      layout: 'split',
      imagePrompt: `Hyper-realistic 3D render of glowing interconnected neural network nodes representing ${cleanTopic}, cinematic studio lighting with volumetric fog, dark moody background with subtle neon blue accent lights, unreal engine quality, 8K detail`,
      stockKeywords: 'technology network infrastructure futuristic',
      speakerNotes: `As you can see in this visualization, the architecture is designed to be highly interconnected without creating any single points of failure.`
    },
    {
      id: 4,
      title: 'Exponential Growth & Adoption',
      content: [
        'Enterprise adoption rates have doubled every 6 months',
        'Global market expansion is currently exceeding previous analyst expectations',
        'Long-term forecasting predicts market saturation by 2028'
      ],
      type: 'chart',
      layout: 'left',
      chartData: [
        { label: 'North America', value: 35 },
        { label: 'Europe', value: 65 },
        { label: 'Asia Pacific', value: 110 },
        { label: 'Latin America', value: 45 },
        { label: 'Middle East', value: 25 }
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
      content: [
        'We must act now to secure our competitive moat',
        'Initial team training begins next Monday',
        'Please drop any questions in the Slack channel'
      ],
      type: 'conclusion',
      layout: 'center',
      stockKeywords: 'finish end success',
      speakerNotes: `To summarize, the future looks extremely bright if we execute correctly. Thank you for your time and attention today, I look forward to working with all of you on this.`
    }
  ];
}

export async function refineSpeakerNotes(currentNotes: string, slideTitle: string, topic: string) {
  try {
    const response = await fetch('/api/refine-notes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        currentNotes,
        slideTitle,
        topic
      })
    });

    if (response.ok) {
      const data = await response.json();
      if (data.refinedNotes) {
        return data.refinedNotes;
      }
    }
    return currentNotes;
  } catch (error) {
    console.warn('Refine error:', error);
    return currentNotes;
  }
}

export async function rewriteSlideContent(
  currentContent: string[],
  slideTitle: string,
  slideType: string,
  topic: string
): Promise<{ title: string; content: string[] }> {
  try {
    const response = await fetch('/api/rewrite-slide', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        currentContent,
        slideTitle,
        slideType,
        topic
      })
    });

    if (response.ok) {
      const data = await response.json();
      return {
        title: data.title || slideTitle,
        content: Array.isArray(data.content) ? data.content : currentContent
      };
    }
    return { title: slideTitle, content: currentContent };
  } catch (error) {
    console.warn('Rewrite error:', error);
    return { title: slideTitle, content: currentContent };
  }
}
