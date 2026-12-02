export const awardGroups = [
  { kind: "scholarship", title: "Scholarships", yoHint: "Here are Qing's scholarships." },
  { kind: "competition", title: "Competitions", yoHint: "Here are Qing's competition awards." }
];

export default {
  "avatar": "/profile/about-reference-portrait.webp",
  "avatarSmall": "/profile/about-reference-portrait-384.webp",
  "avatarSrcset": "/profile/about-reference-portrait-384.webp 384w, /profile/about-reference-portrait-768.webp 768w",
  "avatarSizes": "(min-width: 1320px) 363px, (min-width: 961px) 27.5vw, 150px",
  "name": "Qing Yao",
  "cv": null,
  "summary": "I research speech enhancement with diffusion models, turning noisy recordings into clear, natural sound.",
  "heroRole": "Jiangsu University",
  "monogram": "QY",
  "role": "PhD Student in Speech & Audio Processing",
  "location": "Zhenjiang, China",
  "bio": [
    "I'm a Ph.D. student at Jiangsu University. My research focuses on **generative speech enhancement**, aiming to achieve high-fidelity speech reconstruction through efficient generative modeling.",
    "I explore two complementary directions. The first studies **diffusion generative modeling** for speech enhancement using complex-valued speech spectrograms, focusing on the training–inference mismatch and the realism–fidelity trade-off. The second explores speech enhancement using **neural audio codecs and masked diffusion modeling** with discrete speech tokens, focusing on quantization bottlenecks and training efficiency.",
    "Motivated by the ill-posed nature of speech enhancement, I seek to develop generative approaches that reconcile reconstruction fidelity, perceptual naturalness, and computational efficiency, while improving generalization across diverse acoustic conditions."
  ],
  "interests": [
    {
      "label": "Speech Enhancement",
      "illustration": "speech-enhancement",
      "description": "Recovering clean speech from degraded recordings by removing noise and other distortions. Enhancement can work on waveforms, spectra or latent representations.",
      "yoHint": "A little less noise, a little more clarity. Qing researches clearer, more natural speech."
    },
    {
      "label": "Diffusion Generative Modeling",
      "illustration": "diffusion-generative",
      "description": "Studying diffusion generative models on complex-valued speech spectrograms, with a focus on training–inference mismatch and the trade-off between realism and fidelity.",
      "yoHint": "Qing studies how diffusion models can make speech spectrograms clearer."
    },
    {
      "label": "Neural Audio Codec",
      "illustration": "neural-audio-coding",
      "description": "Studying speech representations learned by neural audio codecs and using masked diffusion to model their discrete audio tokens.",
      "yoHint": "Qing studies speech tokens from neural audio codecs and how masked diffusion can model them."
    }
  ],
  "contact": {
    "institution": "Jiangsu University",
    "location": "Jiangsu University, China",
    "email": "qyao@stmail.ujs.edu.cn",
    "github": "https://github.com/Yorch233/",
    "orcid": "0009-0001-2172-8004",
    "huggingFace": "https://huggingface.co/Yorch233/"
  },
  "education": [
    {
      "period": "Current",
      "degree": "PhD Student",
      "institution": "Jiangsu University",
      "description": "Research in diffusion-based generative modeling and speech enhancement."
    }
  ],
  "news": [
    {
      "date": "2026 · Dec",
      "dateTime": "2026-12",
      "awardId": "graduate-scholarship-2025-2026"
    },
    {
      "awardId": "doctoral-national-scholarship-2026"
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
      "awardId": "graduate-scholarship-2023-2024"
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
};
