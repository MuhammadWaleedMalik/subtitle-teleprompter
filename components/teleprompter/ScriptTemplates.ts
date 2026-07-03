export interface ScriptTemplate {
  id: string;
  label: string;
  category: string;
  description: string;
  content: string;
}

export const SCRIPT_TEMPLATES: ScriptTemplate[] = [
  {
    id: 'professional-intro',
    label: 'Professional Introduction',
    category: 'Introduction',
    description: 'A polished opening that covers your name, role, and core value proposition.',
    content: `Hello, my name is [Your Name], and I am a [Your Job Title] with [X] years of experience in [Your Industry].

Throughout my career, I have developed a strong expertise in [Key Skill 1], [Key Skill 2], and [Key Skill 3]. I am passionate about [What drives you professionally], and I consistently deliver results that align with business goals.

In my most recent role at [Company Name], I was responsible for [Brief responsibility], where I achieved [Key achievement]. This experience reinforced my ability to [Key strength].

I am currently looking for opportunities where I can bring my skills in [Skill Area] to a team that values [Company Value 1] and [Company Value 2].

I am excited to connect with you and explore how I can contribute to your organization. Thank you for taking the time to watch this introduction.`,
  },
  {
    id: 'skills-expertise',
    label: 'Skills & Expertise Showcase',
    category: 'Skills',
    description: 'Highlight your technical and soft skills in an engaging, structured format.',
    content: `I want to take a moment to walk you through the core skills that define my professional profile.

On the technical side, I have hands-on experience with [Technical Skill 1], [Technical Skill 2], and [Technical Skill 3]. I have used these skills to [Brief practical example — e.g., "build scalable web applications used by over 10,000 users"].

Beyond technical skills, I bring strong [Soft Skill 1] and [Soft Skill 2] to every team I join. I believe that great results come from great collaboration, and I take pride in my ability to [Interpersonal strength].

I hold [Certification or Degree] from [Institution], which gave me a solid foundation in [Relevant area]. I have also completed [Additional course or project] that sharpened my expertise in [Specific skill].

My unique combination of [Technical area] and [Soft skill area] allows me to bridge the gap between [Two teams or disciplines], making me a versatile asset to any team.`,
  },
  {
    id: 'experience-highlight',
    label: 'Work Experience Highlight',
    category: 'Experience',
    description: 'Walk through your most impactful professional experiences with context and results.',
    content: `I would like to share some of the highlights from my professional journey.

My career began at [First Company], where I joined as a [Entry Role] and quickly grew into [Next Role]. During this time, I led [Key project], which resulted in [Measurable outcome — e.g., "a 30% increase in team efficiency"].

At [Second Company], I expanded my scope significantly. I was part of a team of [Team size], responsible for [Main responsibility]. One of my proudest achievements here was [Specific achievement], which directly contributed to [Business impact].

Most recently, at [Current/Previous Company], I took on the challenge of [Complex responsibility]. I collaborated closely with [Cross-functional team], and together we delivered [Result] ahead of schedule.

Across all of these experiences, one consistent theme has been my ability to [Core strength — e.g., "adapt quickly and deliver under pressure"]. I am now ready to bring this experience to a new challenge and make an immediate impact.`,
  },
  {
    id: 'closing-cta',
    label: 'Closing & Call to Action',
    category: 'Closing',
    description: 'A confident, memorable closing statement that invites the recruiter to connect.',
    content: `To summarize, I am a [Your Title] with a proven track record in [Core area], a passion for [What motivates you], and the experience to contribute meaningfully from day one.

I am particularly interested in roles that involve [Specific area of interest], where I can apply my expertise in [Relevant skill] while continuing to grow professionally.

If you are looking for someone who brings [Quality 1], [Quality 2], and a genuine commitment to [Outcome or value], I would love to have a conversation.

You can find more details about my work, projects, and references in my portfolio and CV. I am available for interviews at your convenience and look forward to exploring how we can work together.

Thank you so much for watching. I hope to hear from you soon.`,
  },
];
