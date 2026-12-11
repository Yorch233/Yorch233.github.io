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
  level?: string;
  date: string;
  yoHint: string;
  title: string;
  competition?: string;
  competitionChinese?: string;
  category?: string;
  role?: string;
  contribution?: string;
  topic?: string;
  technologies?: string;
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
  awards: Award[];
}

export const awardGroups = [
  { kind: "scholarship", title: "Scholarships", yoHint: "Here are Qing's scholarships." },
  { kind: "competition", title: "Competitions", yoHint: "Here are Qing's competition awards." },
  { kind: "honor", title: "Honors", yoHint: "Here are Qing's university honors." }
] satisfies AwardGroup[];

const avatarSmall = "/profile/about-reference-portrait-384.webp";
const avatarLarge = "/profile/about-reference-portrait-768.webp";

export default {
  "avatar": "/profile/about-reference-portrait.webp",
  avatarSmall,
  avatarLarge,
  "avatarSrcset": `${avatarSmall} 384w, ${avatarLarge} 768w`,
  "avatarSizes": "(min-width: 1320px) 363px, (min-width: 961px) 27.5vw, 150px",
  "name": "Qing Yao",
  "heroRole": "Jiangsu University",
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
      "yoHint": "Qing received the 2026 National Scholarship for Doctoral Students, a first-class graduate scholarship, and the Outstanding Graduate Student Cadre honor for 2025–2026.",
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
      "awardId": "graduate-scholarship-2024-2025"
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
      "yoHint": "Qing received a first-class graduate scholarship and the Outstanding Graduate Student Cadre honor for 2023–2024.",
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
      "yoHint": "Qing studied computer science at Jiangsu University as an undergraduate.",
      "html": "Studied at Jiangsu University as an undergraduate (Major: <span class=\"accent\">Computer Science and Technology</span>)."
    }
  ],
  "awards": [
    {
      "id": "doctoral-national-scholarship-2026",
      "kind": "scholarship",
      "featured": true,
      "date": "2026",
      "yoHint": "Qing received the 2026 National Scholarship for Doctoral Students.",
      "title": "National Scholarship for Doctoral Students"
    },
    {
      "id": "graduate-scholarship-2025-2026",
      "kind": "scholarship",
      "issuer": "Jiangsu University",
      "date": "2025–2026",
      "yoHint": "Qing received a first-class graduate scholarship for 2025–2026.",
      "title": "First-Class Graduate Scholarship"
    },
    {
      "id": "outstanding-graduate-cadre-2025-2026",
      "kind": "honor",
      "issuer": "Jiangsu University",
      "level": "University",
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
      "yoHint": "Qing received a second-class graduate scholarship for 2024–2025.",
      "title": "Second-Class Graduate Scholarship"
    },
    {
      "id": "graduate-scholarship-2023-2024",
      "kind": "scholarship",
      "issuer": "Jiangsu University",
      "date": "2023–2024",
      "yoHint": "Qing received a first-class graduate scholarship for 2023–2024.",
      "title": "First-Class Graduate Scholarship"
    },
    {
      "id": "outstanding-graduate-cadre-2023-2024",
      "kind": "honor",
      "issuer": "School of Computer Science and Communication Engineering, Jiangsu University",
      "level": "School",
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
