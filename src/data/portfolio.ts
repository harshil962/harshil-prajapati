import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  PortfolioProject,
  ProfileInfo,
  SkillCategory,
} from "@/types/portfolio";

export const PROFILE_INFO: ProfileInfo = {
  name: "Harshil Prajapati",
  monogram: "HP.",
  role: "Shopify Developer, Web Developer & Web Designer",
  headline:
    "Building tailored Shopify storefronts, responsive websites, and modern web designs.",
  bio: "Shopify & Frontend Developer focused on responsive Shopify storefronts and modern web interfaces, with additional knowledge of Python, Django, basic REST API integration, and AI-assisted development tools. Currently a Shopify Intern at Binary Tech Pvt Ltd after completing my BCA at Shreyarth University in 2026.",
  githubUrl: "https://github.com/harshil962",
  linkedinUrl: "https://www.linkedin.com/in/harshilprajapati3/",
  repoUrl: "https://github.com/harshil962/harshil-prajapati",
};

export const SELECTED_PROJECTS: PortfolioProject[] = [
  {
    id: "metro-shoes",
    slug: "metro-shoes-recently-viewed",
    title: "Metro Shoes",
    subtitle: "Shopify Storefront × Django REST Integration",
    status: "Implemented Integration",
    category: "Shopify Storefront",
    summary:
      "Shopify storefront integrated with a Django REST API and Supabase persistence to track and display visitor-specific Recently Viewed Products directly within the shopping experience.",
    highlights: [
      "Shopify Liquid section integration for rendering recently viewed items",
      "Client-side JavaScript product view tracking across storefront sessions",
      "POST and GET API communication with Django REST Framework and preserved Supabase persistence",
    ],
    technologies: [
      "Shopify Liquid",
      "JavaScript",
      "Django REST Framework",
      "REST API",
    ],
    githubUrl: "https://github.com/harshil962",
  },
  {
    id: "recently-viewed-api",
    slug: "recently-viewed-products-api",
    title: "Recently Viewed Products API",
    subtitle: "Visitor-Specific Product History Backend",
    status: "Backend Service",
    category: "Backend & API",
    summary:
      "Django REST Framework backend service engineered to store and retrieve visitor-specific product browsing history with persistent storage.",
    highlights: [
      "Structured POST and GET endpoints for recording and fetching product history",
      "Visitor-scoped history tracking designed for storefront consumption",
      "Preserved Supabase integration for reliable data persistence",
    ],
    technologies: [
      "Python",
      "Django REST Framework",
      "Supabase",
      "PostgreSQL",
    ],
    githubUrl: "https://github.com/harshil962",
  },
  {
    id: "custom-shirt-studio",
    slug: "custom-shirt-studio",
    title: "Custom Shirt Studio",
    subtitle: "Interactive Shopify Product Customizer",
    status: "Interactive Prototype",
    category: "Shopify Customization",
    summary:
      "Dynamic Shopify product customization prototype enabling shoppers to configure shirt options and presets with an interactive live preview.",
    highlights: [
      "Configurable product options and curated style presets",
      "Structured using Shopify metaobjects and metafields",
      "Interactive live preview updating dynamically with user selections",
    ],
    technologies: [
      "Shopify Liquid",
      "Metaobjects",
      "Metafields",
      "JavaScript",
    ],
    githubUrl: "https://github.com/harshil962",
  },
  {
    id: "hyou-jewellery",
    slug: "hyou-jewellery-shopify-store",
    title: "HYOU Jewellery",
    subtitle: "Shopify Storefront Development · Live E-Commerce Store",
    status: "Implemented Integration",
    category: "Shopify Theme Development",
    summary:
      "A live Shopify jewellery storefront built around a responsive shopping experience, product discovery, collection navigation, editorial campaign sections, and store-locator content. The project demonstrates theme customization and storefront implementation on a real Shopify store.",
    highlights: [
      "Responsive Shopify storefront with campaign slideshow and editorial content sections",
      "Product discovery through bestseller and new-arrival carousels",
      "Collection-led navigation for jewellery categories and curated collections",
      "Product, collection, cart, search, account, and recently viewed storefront experiences",
      "Store-locator section and customer-focused content areas",
      "Live storefront remains hosted and managed independently on Shopify",
    ],
    technologies: [
      "Shopify",
      "Shopify Liquid",
      "HTML5",
      "CSS3",
      "JavaScript",
      "Shopify Theme Editor",
      "Responsive Design",
    ],
    liveUrl: "https://e-comnmerce.myshopify.com/",
  },
];

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "shopify",
    title: "Shopify & E-Commerce",
    description: "Storefront customization, theme architecture, and merchant data modeling.",
    skills: [
      "Shopify Liquid",
      "Theme Customization",
      "Metaobjects & Metafields",
      "Storefront JavaScript",
      "Custom Product Options",
    ],
  },
  {
    id: "frontend",
    title: "Frontend Engineering",
    description: "Responsive, accessible interfaces with modern React and TypeScript.",
    skills: [
      "React",
      "Next.js (App Router)",
      "TypeScript",
      "Tailwind CSS",
      "Framer Motion",
      "HTML5 & CSS3",
    ],
  },
  {
    id: "backend",
    title: "Python & Backend",
    description:
      "Python and Django fundamentals, REST API integration, and asynchronous client-server communication.",
    skills: [
      "Python",
      "Django",
      "Django REST Framework (basic knowledge)",
      "REST API integration",
      "Fetch API",
      "JSON",
      "HTTP requests",
      "Async/await",
      "Next.js Route Handlers",
    ],
  },
  {
    id: "data-tools",
    title: "Databases & Workflow",
    description: "Relational storage, version control, and modern development tooling.",
    skills: [
      "PostgreSQL",
      "Supabase",
      "Git & GitHub",
      "Responsive UI Design",
    ],
  },
  {
    id: "ai-tools",
    title: "AI Development Tools",
    description:
      "AI-assisted coding, debugging, and development workflow tools.",
    skills: ["ChatGPT", "Claude", "Google Antigravity"],
  },
];

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    id: "binary-tech-intern",
    role: "Shopify Frontend Developer Intern",
    organization: "Binary Tech Pvt Ltd",
    period: "September 2026 – Present",
    isCurrent: true,
    type: "Internship",
    summary:
      "Working on Shopify storefront development, theme customization, and backend API integrations for e-commerce features.",
    focusAreas: [
      "Shopify Liquid theme customization and storefront UI",
      "Integrating custom JavaScript behavior with backend REST APIs",
      "Working with Shopify metaobjects, metafields, and product experiences",
    ],
  },
];

export const EDUCATION_ITEMS: EducationItem[] = [
  {
    id: "shreyarth-bca",
    degree: "Bachelor of Computer Applications (BCA)",
    institution: "Shreyarth University",
    location: "Ahmedabad",
    completionYear: "June 2023 – May 2026",
    summary:
      "Focused on software development, web technologies, databases, and web application fundamentals.",
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: "ibm-skillsbuild-ai",
    title: "AI Strategy & Business Intelligence Internship",
    issuer: "IBM SkillsBuild (AICTE & CSRBOX)",
    credentialId: "2026AICSIB1178",
  },
  {
    id: "deloitte-data-analytics",
    title: "Data Analytics Job Simulation",
    issuer: "Deloitte Australia",
  },
  {
    id: "tata-genai-analytics",
    title: "GenAI Powered Data Analytics Job Simulation",
    issuer: "Tata",
  },
  {
    id: "walmart-software-eng",
    title: "Advanced Software Engineering Job Simulation",
    issuer: "Walmart USA",
  },
];
