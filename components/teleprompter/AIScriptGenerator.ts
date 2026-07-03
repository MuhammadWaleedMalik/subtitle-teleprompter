export interface AIScriptInput {
  jobTitle: string;
  skills: string;
  experience: string;
  tone: 'professional' | 'friendly' | 'confident';
  highlights?: string;
}

const TONE_OPENERS: Record<string, string[]> = {
  professional: [
    'I am a dedicated',
    'With extensive background as a',
    'As an experienced',
  ],
  friendly: [
    'Hi! I am a passionate',
    'Hey there — I am a',
    'I am an enthusiastic',
  ],
  confident: [
    'I am a high-performing',
    'I am a results-driven',
    'I am a proven',
  ],
};

const TONE_TRANSITIONS: Record<string, string[]> = {
  professional: ['Furthermore,', 'Additionally,', 'Building on this,'],
  friendly: ['On top of that,', 'And here is the exciting part —', 'What I am also really proud of is'],
  confident: ['Beyond that,', 'Adding to this,', 'What truly sets me apart is'],
};

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function formatSkillsList(skills: string): string {
  const items = skills
    .split(/[,\n]/)
    .map(s => s.trim())
    .filter(Boolean);

  if (items.length === 0) return 'a diverse skill set';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;

  const last = items.pop();
  return `${items.join(', ')}, and ${last}`;
}

/**
 * Generates a structured CV video script from user inputs.
 * This is a fully client-side, template-interpolation based generator —
 * no API key or network request needed.
 */
export function generateAIScript(input: AIScriptInput): string {
  const { jobTitle, skills, experience, tone, highlights } = input;

  const displayTitle = jobTitle.trim() || 'professional';
  const formattedSkills = formatSkillsList(skills);
  const experienceText = experience.trim() || 'several years of hands-on industry experience';
  const opener = pickRandom(TONE_OPENERS[tone]);
  const transition = pickRandom(TONE_TRANSITIONS[tone]);

  const lines: string[] = [];

  // Opening paragraph
  lines.push(
    `${opener} ${displayTitle} with ${experienceText}.`,
    '',
    `My core expertise spans ${formattedSkills}. I have consistently applied these skills to solve real-world problems and deliver measurable value to the teams and organizations I have worked with.`,
    '',
  );

  // Highlights paragraph (optional)
  if (highlights && highlights.trim()) {
    lines.push(
      `${transition} ${highlights.trim()}`,
      '',
    );
  }

  // Middle section
  lines.push(
    `What drives me professionally is the opportunity to take on complex challenges and turn them into clear, impactful solutions. I thrive in collaborative environments where innovation and accountability go hand in hand.`,
    '',
  );

  // Closing CTA
  const closings: Record<string, string> = {
    professional: `I am actively seeking a role where I can leverage my background in ${formattedSkills} to contribute meaningfully from day one. I look forward to connecting with you and discussing how I can add value to your team. Thank you for your time.`,
    friendly: `I would love to find a place where I can keep growing, learning, and making a real difference. If you think I could be a great fit, let us have a conversation — I am excited to hear from you!`,
    confident: `I am ready to make an immediate impact. My track record speaks for itself, and I am confident that I can bring the same level of excellence to your organization. Let us connect.`,
  };

  lines.push(closings[tone]);

  return lines.join('\n');
}
