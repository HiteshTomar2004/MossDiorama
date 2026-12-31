export const resumeData = {
  name: 'Hitesh Tomar',
  title: 'B.Tech in AI & ML · Full-Stack & Applied AI Engineer',
  tagline: 'Edge AI, data pipelines, and resilient full-stack systems.',
  location: 'Delhi, India',
  email: 'hitesh28tomar@gmail.com',
  github: 'https://github.com/HiteshTomar2004',
  linkedin: 'https://www.linkedin.com/in/hitesh-tomar-b31059344',

  about: `I'm an engineer and AI/ML undergrad based in Delhi. Most of my work sits at the intersection of edge computing, data pipelines, and backend systems—from squeezing quantized neural nets onto microcontrollers for disaster response wearables to processing satellite imagery and designing scalable APIs. I care about low latency, clean architecture, and building things that actually work under real-world constraints.`,

  experience: [
    {
      period: 'June 2026 — Present',
      role: 'Research Intern — Time Series Forecasting',
      company: 'IIT (BHU) Varanasi',
      location: 'Varanasi, India',
      highlights: [
        'Developed FusedEval, a Python toolkit for evaluating temperature forecasts at five weather stations. It tracks which temperatures came from station instruments and which came from ERA5 estimates used to fill gaps.',
        'Simulated sensor outages in the Jena Climate dataset to test how often prediction intervals from TimesFM 2.5 and Chronos-2 captured high temperatures during hot spells.',
        'Implemented PACER-CP, a conformal prediction method that accounts for the source of each reading when calibrating forecast intervals.'
      ]
    },
    {
      period: 'Summer 2026',
      role: 'Machine Learning Engineer Intern — Edge AI & TinyML',
      company: 'AICTE IDEA Lab, GGSIPU',
      location: 'New Delhi, India',
      highlights: [
        'Engineered the complete Edge AI / TinyML pipeline for "NDRF Guardian" (Team NIRVANA) — an AIoT wearable monitoring disaster responder vitals and hazard environments in network-dead zones.',
        'Synthesized a 15,000-sample clinical training dataset anchored to AHA heart rate zones, WHO SpO₂ thresholds, and NIOSH work-rest cycles; engineered 11 input features including Heat Index, Fatigue Score, and SpO₂ drop.',
        'Trained a dual-output multi-task ANN simultaneously predicting discrete risk levels (Safe/Warning/Critical) and a continuous Worker Safety Index (0–100 WSI) with 95% accuracy and 96% critical-class recall.',
        'Quantized the model to 5.8 KB (INT8) and deployed it on an ESP32-S3 using TensorFlow Lite Micro so it could run without a cloud connection.',
        'Collaborated with hardware engineers integrating LoRa SX1278 (5–10 km range), BLE indoor localization beacons, MAX30102, MQ-2, and an offline Node-RED command dashboard.'
      ]
    },
    {
      period: 'June 2026 — Aug 2026',
      role: 'Data Analyst Intern — FinTech',
      company: 'Bluestock™',
      location: 'Delhi, India',
      highlights: [
        'Built an end-to-end Mutual Fund Analytics Platform covering automated data ingestion, cleaning, ETL, SQLite integration, and financial analytics.',
        'Analyzed historical NAV, investor transactions, SIP inflows, AUM, and portfolio holdings across 40+ mutual fund schemes.',
        'Implemented quantitative risk and performance metrics: CAGR, Sharpe Ratio, Sortino Ratio, Alpha, Beta, Maximum Drawdown, Tracking Error, VaR, and CVaR.',
        'Developed advanced investor cohort analytics, SIP continuity modeling, portfolio concentration (HHI), and rule-based fund recommendations.',
        'Designed an interactive 5-page Power BI business intelligence dashboard with dynamic slicers, KPIs, and drill-through NAV detail pages.'
      ]
    }
  ],

  skillGarden: [
    {
      category: 'Languages',
      skills: ['Python 3.11+', 'C++', 'JavaScript (ES6+)', 'SQL', 'HTML/CSS']
    },
    {
      category: 'Machine Learning & Edge AI',
      skills: ['TinyML', 'TensorFlow Lite Micro', 'Scikit-learn', 'XGBoost', 'INT8 Quantization', 'SciPy (DSP)', 'SHAP', 'Pandas', 'NumPy']
    },
    {
      category: 'AI & LLM Systems',
      skills: ['LangGraph (Multi-Agent)', 'RAG Pipelines', 'Google Gemini API', 'Prompt Engineering', 'Agentic AI Workflows', 'Server-Sent Events (SSE)']
    },
    {
      category: 'Backend, Databases & Tools',
      skills: ['FastAPI', 'Flask', 'Node.js', 'Express.js', 'PostgreSQL', 'SQLite', 'Prisma ORM', 'Docker', 'Power BI', 'Google Earth Engine (GEE)', 'QGIS', 'Git & GitHub']
    }
  ],

  education: [
    {
      degree: 'Bachelor of Technology (B.Tech.) in Artificial Intelligence & Machine Learning',
      institution: 'University School of Automation and Robotics (USAR), GGSIPU',
      period: '2024 — 2028',
      score: '8.8 / 10 CGPA',
      coursework: 'Data Structures & Algorithms, Machine Learning, Operating Systems, DBMS, Computer Networks'
    },
    {
      degree: 'Senior Secondary Certificate (12th Standard)',
      institution: 'M.M. Public School - India',
      score: '79.6%'
    },
    {
      degree: 'Secondary School Certificate (10th Standard)',
      institution: 'Mother Divine Public School - India',
      score: '90.4%'
    }
  ],

  clubs: [
    {
      name: 'AWS Student Builder Group',
      role: 'Member',
      period: 'Sept 2026 – present',
    },
    {
      name: 'ACTS-EDC',
      role: 'Technical Team Member',
      period: 'Sept 2025 – Sept 2026',
      description: 'Built hackathon portals with React and Vite and helped organize technical events for the Association of Computing Technology and Science.',
    },
  ],

  achievements: [
    {
      title: 'Siemens India Innovation Day 2026',
      description: 'GGSIPU selected me as one of 10 students based on my score in the Siemens “AI for the Real World” Hackathon test.',
      context: 'At Transform in New Delhi on 18 November 2026, Siemens presented more than 40 live demos. One showed how engineers use a digital twin to test a production line before building it.',
      source: 'https://press.siemens.com/in/en/pressrelease/siemens-brings-ai-real-world-india-transform-2026-over-40-innovations-showcased',
    },
    {
      title: 'Smart India Hackathon 2025',
      description: 'Qualified through multiple evaluation rounds with an AI-powered healthcare triage tool.',
    },
    {
      title: 'Problem solving',
      description: 'Solved over 200 data structures and algorithms problems on LeetCode and GeeksforGeeks.',
    },
  ],

  certifications: [
    'Winter Training Programme on Remote Sensing and GIS — India Space Academy (ISA)',
    'Data Structures and Algorithms (DSA) with C/C++ (Wipro Pregrad)'
  ]
}

