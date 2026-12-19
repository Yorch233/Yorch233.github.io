export interface AwardGroup {
  kind: "scholarship" | "honor" | "competition";
  title: string;
  yoHint: string;
}

export interface NewsItem {
  date?: string;
  dateTime?: string;
  // Awards that arrived together share one entry.
  awardId?: string | string[];
  headline?: string;
  kind?: string;
  paperSlug?: string;
  yoHint?: string;
  html?: string;
}

export interface Award {
  id: string;
  kind: "scholarship" | "honor" | "competition";
  featured?: boolean;
  issuer?: string;
  date: string;
  yoHint: string;
  title: string;
  distinction?: string;
  competition?: string;
  competitionChinese?: string;
  category?: string;
  role?: string;
  contribution?: string;
  topic?: string;
  technologies?: string;
}

export interface ResearchProject {
  id: string;
  title: string;
  titleChinese: string;
  program: string;
  programChinese: string;
  role: string;
  roleTone: "lead" | "contributor" | "participant";
  yoHint: string;
}

export interface TeachingItem {
  id: string;
  year: string;
  course: string;
  role: string;
  institution: string;
  yoHint: string;
}

export interface Profile {
  avatar: string;
  avatarSmall: string;
  avatarLarge: string;
  avatarSrcset: string;
  avatarSizes: string;
  name: string;
  heroRole: string;
  role: string;
  bio: string[];
  contact: { email: string; github: string; orcid: string; huggingFace: string };
  news: NewsItem[];
  projects: ResearchProject[];
  teaching: TeachingItem[];
  awards: Award[];
}

export const awardGroups = [
  { kind: "scholarship", title: "Scholarships", yoHint: "Here are Qing's scholarships." },
  { kind: "competition", title: "Competitions", yoHint: "Here are Qing's competition awards." },
  { kind: "honor", title: "Honors", yoHint: "Here are Qing's university honors." }
] satisfies AwardGroup[];

export function summarizeHonorAwards(awards: Award[]): Award[] {
  const groups = new Map<string, Award[]>();
  for (const award of awards) {
    if (award.kind !== "honor") continue;
    const list = groups.get(award.title);
    if (list) list.push(award);
    else groups.set(award.title, [award]);
  }
  return [...groups.values()].map(items => {
    if (items.length === 1) return items[0];
    const years = items.flatMap(item => item.date.match(/\d{4}/g) ?? []).map(Number);
    const span = years.length ? `${Math.min(...years)}–${Math.max(...years)}` : items[0].date;
    const issuers = items.map(item => item.issuer).filter((value): value is string => Boolean(value));
    const institution = issuers.sort((a, b) => a.length - b.length)[0];
    return {
      ...items[0],
      date: span,
      issuer: institution ? `Awarded multiple times · ${institution}` : "Awarded multiple times",
      yoHint: institution
        ? `Qing received the ${items[0].title} honor multiple times at ${institution} (${span}).`
        : `Qing received the ${items[0].title} honor multiple times (${span}).`
    };
  });
}

const avatarSmall = "/profile/about-reference-portrait-384.webp";
const avatarLarge = "/profile/about-reference-portrait-768.webp";

export default {
  "avatar": "/profile/about-reference-portrait.webp",
  avatarSmall,
  avatarLarge,
  "avatarSrcset": `${avatarSmall} 384w, ${avatarLarge} 768w`,
  "avatarSizes": "(min-width: 1320px) 363px, (min-width: 961px) 27.5vw, 150px",
  "name": "Qing Yao",
  "heroRole": "Ph.D. Candidate · Jiangsu University",
  "role": "PhD Student in Speech & Audio Processing",
  "bio": [
    "I'm a Ph.D. student at Jiangsu University. My research focuses on **generative speech enhancement**, aiming to achieve high-fidelity speech reconstruction through efficient generative modeling.",
    "I explore two complementary directions. The first studies **diffusion generative modeling** for speech enhancement using complex-valued speech spectrograms, focusing on the training–inference mismatch and the realism–fidelity trade-off. The second explores speech enhancement using **neural audio codecs and masked diffusion modeling** with discrete speech tokens, focusing on quantization bottlenecks and training efficiency.",
    "Motivated by the ill-posed nature of speech enhancement, I seek to develop generative approaches that reconcile reconstruction fidelity, perceptual naturalness, and computational efficiency, while improving generalization across diverse acoustic conditions."
  ],
  "contact": {
    "email": "qyao@stmail.ujs.edu.cn",
    "github": "https://github.com/Yorch233/",
    "orcid": "0009-0001-2172-8004",
    "huggingFace": "https://huggingface.co/Yorch233/"
  },
  "news": [
    {
      "date": "2026 · Dec",
      "dateTime": "2026-12",
      "yoHint": "Qing received the 2026 National Scholarship for Doctoral Students, a first-class doctoral scholarship, and the Outstanding Graduate Student Cadre honor for 2025–2026.",
      "awardId": ["doctoral-national-scholarship-2026", "graduate-scholarship-2025-2026", "outstanding-graduate-cadre-2025-2026"]
    },
    {
      "date": "2026 · Sep",
      "headline": "Corrective Forcing preprint released on arXiv",
      "kind": "preprint",
      "paperSlug": "CoF",
      "yoHint": "CoF is on arXiv now! You can take a look at the paper, code and Demo.",
      "html": "The preprint <em>“Corrective Forcing: Unified Post-Training for Diffusions and Flows in Generative Speech Enhancement”</em> is now available on <a href=\"https://arxiv.org/abs/2609.24651\" target=\"_blank\" rel=\"noopener\">arXiv</a>, with <a href=\"https://github.com/Yorch233/CoF/\" target=\"_blank\" rel=\"noopener\">open-source code</a> and a <a href=\"/CoF/\">Demo</a>."
    },
    {
      "date": "2026",
      "headline": "Regularized Schrödinger Bridge accepted by IEEE TASLP",
      "kind": "publication",
      "paperSlug": "RSB",
      "yoHint": "RSB was accepted to IEEE TASLP! That’s a lovely milestone for Qing."
    },
    {
      "date": "2025 · Dec",
      "dateTime": "2025-12",
      "yoHint": "Qing received a second-class doctoral scholarship and the Outstanding Graduate Student Cadre honor for 2024–2025.",
      "awardId": ["graduate-scholarship-2024-2025", "outstanding-graduate-cadre-2024-2025"]
    },
    {
      "date": "2025 · Nov",
      "headline": "Regularized Schrödinger Bridge preprint released on arXiv",
      "kind": "preprint",
      "paperSlug": "RSB",
      "yoHint": "The RSB preprint arrived with code and a Demo. Have a listen!",
      "html": "The preprint <em>“Regularized Schrödinger Bridge via Distortion-Perception Perturbation for High-Fidelity Speech Enhancement”</em> was released on <a href=\"https://arxiv.org/abs/2511.11686\" target=\"_blank\" rel=\"noopener\">arXiv</a>, with <a href=\"https://github.com/Yorch233/RSB\" target=\"_blank\" rel=\"noopener\">open-source code</a> and a <a href=\"/RSB/\">Demo</a>."
    },
    {
      "awardId": "industrial-2025"
    },
    {
      "date": "2024 · Dec",
      "dateTime": "2024-12",
      "yoHint": "Qing received a first-class doctoral scholarship and the Outstanding Graduate Student Cadre honor for 2023–2024.",
      "awardId": ["graduate-scholarship-2023-2024", "outstanding-graduate-cadre-2023-2024"]
    },
    {
      "date": "2023",
      "kind": "education",
      "yoHint": "Qing started his PhD through the combined program and began studying how generative models can recover clear speech.",
      "html": "Began my PhD at Jiangsu University through a combined master’s–doctoral program. My research focused on <span class=\"accent\">generative modeling</span> for <span class=\"accent\">speech enhancement</span>, using diffusion models to recover clean speech from degraded recordings."
    },
    {
      "awardId": "software-2023"
    },
    {
      "date": "2021",
      "kind": "education",
      "yoHint": "Qing used learnable marker tokens to tag entity mentions and study how the entities were related across long conversations.",
      "html": "Began my master’s studies at Jiangsu University (Major: <span class=\"accent\">Computer Science and Technology</span>). My research focused on <span class=\"accent\">dialogue-based relation extraction</span>. I modeled relations between entities in long dialogues by tagging their mentions with learnable marker tokens."
    },
    {
      "date": "2017–2021",
      "kind": "education",
      "yoHint": "Qing studied computer science at Jiangsu University as an undergraduate and graduated in 2021 as an Outstanding Graduate of the school.",
      "html": "Studied at Jiangsu University as an undergraduate (Major: <span class=\"accent\">Computer Science and Technology</span>), and graduated in 2021 as an <span class=\"accent\">Outstanding Graduate</span> of the School of Computer Science and Communication Engineering."
    }
  ],
  "projects": [
    {
      "id": "jiangsu-grad-innovation-sb-se",
      "title": "Generative Speech Enhancement Method Based on Schrödinger Bridge",
      "titleChinese": "基于薛定谔桥的生成式语音增强方法",
      "program": "Jiangsu Provincial Postgraduate Research & Practice Innovation Program",
      "programChinese": "江苏省研究生科研创新计划",
      "role": "Principal Investigator",
      "roleTone": "lead",
      "yoHint": "Qing leads this provincial graduate research grant on Schrödinger Bridge speech enhancement."
    },
    {
      "id": "jiangsu-key-rd-speech-interaction",
      "title": "Key Technologies for Intelligent Speech Interaction with Dialects and Emotions in Complex Environments",
      "titleChinese": "支持方言和情感的复杂环境智能语音交互关键技术研发",
      "program": "Jiangsu Provincial Key R&D Program (Industrial Foresight & Key Core Technologies)",
      "programChinese": "江苏省重点研发计划（产业前瞻与关键核心技术）",
      "role": "Key Contributor",
      "roleTone": "contributor",
      "yoHint": "Qing contributed to core R&D and final acceptance for this Jiangsu Provincial Key R&D project."
    },
    {
      "id": "nsfc-joint-fund-complex-speech",
      "title": "Speaker Recognition and Keyword-Associated Retrieval for Speech Data in Complex Environments",
      "titleChinese": "复杂环境下语音数据的说话人识别及关键词关联检索",
      "program": "NSFC Joint Fund Key Project",
      "programChinese": "国家自然科学基金通用联合基金重点项目",
      "role": "Participant",
      "roleTone": "participant",
      "yoHint": "Qing participated in project acceptance for this NSFC Joint Fund Key Project on complex speech data."
    }
  ],
  "teaching": [
    {
      "id": "ta-ai-2023",
      "year": "2023",
      "course": "Artificial Intelligence",
      "role": "Teaching Assistant",
      "institution": "Jiangsu University",
      "yoHint": "Qing served as a Teaching Assistant for the Artificial Intelligence course at Jiangsu University in 2023."
    },
    {
      "id": "ta-os-2022",
      "year": "2022",
      "course": "Operating Systems",
      "role": "Teaching Assistant",
      "institution": "Jiangsu University",
      "yoHint": "Qing served as a Teaching Assistant for the Operating Systems course at Jiangsu University in 2022."
    }
  ],
  "awards": [
    {
      "id": "doctoral-national-scholarship-2026",
      "kind": "scholarship",
      "featured": true,
      "date": "2026",
      "yoHint": "Qing received the 2026 National Scholarship for Doctoral Students, awarded to the top 3% nationwide.",
      "title": "National Scholarship for Doctoral Students",
      "distinction": "Top 3% nationwide"
    },
    {
      "id": "graduate-scholarship-2025-2026",
      "kind": "scholarship",
      "issuer": "Jiangsu University",
      "date": "2025–2026",
      "yoHint": "Qing received a first-class doctoral scholarship for 2025–2026.",
      "title": "First-Class Scholarship for Doctoral Students"
    },
    {
      "id": "outstanding-graduate-cadre-2025-2026",
      "kind": "honor",
      "issuer": "Jiangsu University",
      "date": "2025–2026",
      "yoHint": "Qing was named an Outstanding Graduate Student Cadre at Jiangsu University for 2025–2026.",
      "title": "Outstanding Graduate Student Cadre"
    },
    {
      "id": "industrial-2025",
      "kind": "competition",
      "date": "2025",
      "yoHint": "A National First Prize! Qing led the team working on industrial data acquisition and control.",
      "title": "National First Prize",
      "competition": "2025 China Youth Science and Technology Innovation “Challenge and Champion” Competition",
      "category": "Next-Generation Information Technology Track",
      "competitionChinese": "第十九届“挑战杯”全国大学生课外学术科技作品竞赛——2025中国青年科技创新“揭榜挂帅”擂台赛（下一代信息科技领域）",
      "role": "Team leader",
      "contribution": "Primary contributor",
      "topic": "Industrial data acquisition and control",
      "technologies": "OpenHarmony, Internet of Things (IoT), foundation models for industrial data acquisition, agent platforms for industrial data acquisition, and industrial visual understanding."
    },
    {
      "id": "graduate-scholarship-2024-2025",
      "kind": "scholarship",
      "issuer": "Jiangsu University",
      "date": "2024–2025",
      "yoHint": "Qing received a second-class doctoral scholarship for 2024–2025.",
      "title": "Second-Class Scholarship for Doctoral Students"
    },
    {
      "id": "outstanding-graduate-cadre-2024-2025",
      "kind": "honor",
      "issuer": "School of Computer Science and Communication Engineering, Jiangsu University",
      "date": "2024–2025",
      "yoHint": "Qing was named an Outstanding Graduate Student Cadre by the School of Computer Science and Communication Engineering at Jiangsu University for 2024–2025.",
      "title": "Outstanding Graduate Student Cadre"
    },
    {
      "id": "graduate-scholarship-2023-2024",
      "kind": "scholarship",
      "issuer": "Jiangsu University",
      "date": "2023–2024",
      "yoHint": "Qing received a first-class doctoral scholarship for 2023–2024.",
      "title": "First-Class Scholarship for Doctoral Students"
    },
    {
      "id": "outstanding-graduate-cadre-2023-2024",
      "kind": "honor",
      "issuer": "School of Computer Science and Communication Engineering, Jiangsu University",
      "date": "2023–2024",
      "yoHint": "Qing was named an Outstanding Graduate Student Cadre by the School of Computer Science and Communication Engineering at Jiangsu University for 2023–2024.",
      "title": "Outstanding Graduate Student Cadre"
    },
    {
      "id": "software-2023",
      "kind": "competition",
      "date": "2023",
      "yoHint": "Another National First Prize! Qing led a project on software cost analysis and finding vulnerabilities.",
      "title": "National First Prize",
      "competition": "14th China College Students' Service Outsourcing Innovation and Entrepreneurship Competition",
      "category": "Enterprise-Sponsored Challenge Category A",
      "competitionChinese": "第十四届中国大学生服务外包创新创业大赛（企业命题A类）",
      "role": "Team leader",
      "contribution": "Primary contributor",
      "topic": "Software cost analysis and software vulnerability detection",
      "technologies": "Natural language understanding and static code analysis."
    }
  ]
} satisfies Profile;
