# Nandhigramam Lakshmi Susmitha — Portfolio

> **Live Site:** [https://v0-portfolio-website-eight-chi-83.vercel.app/](https://v0-portfolio-website-eight-chi-83.vercel.app/)

A fully responsive, animated personal portfolio website built from scratch to showcase backend engineering skills, distributed systems expertise, and full-stack project work.

---

## 👤 Author

**Nandhigramam Lakshmi Susmitha**
Computer Science undergraduate specializing in backend engineering, distributed systems, and scalable application development.

- GitHub: [@Susmitha-coder-hub](https://github.com/Susmitha-coder-hub)
- LinkedIn: [susmitha-nandigramam](https://www.linkedin.com/in/susmitha-nandigramam-a61431300/)
- Email: Susmithanandigramam.0215@gmail.com

---

## 📋 Project Description

A personal portfolio website with the following sections:

| Section | Content |
|---------|---------|
| **Hero** | Name, animated role title, bio, CTA buttons, profile photo with parallax orbs |
| **About** | Bio, focus area cards, developer JSON snippet |
| **Skills** | 6 skill categories (Languages, Backend, Core CS, Distributed Systems, Databases, Tools) |
| **Projects** | 4 featured projects + 15+ categorized projects across Systems, AI/ML, Full Stack, Web3 |
| **Experience** | Work experience with timeline |
| **Education** | Academic background with scores |
| **Contact** | Email (mailto), phone, social links, contact form |

### Key Features
- ✅ Fully responsive (mobile 375px → tablet 768px → desktop 1280px)
- ✅ Parallax scrolling effect on hero background orbs
- ✅ 3+ on-scroll animations (Framer Motion `whileInView`)
- ✅ `prefers-reduced-motion` accessibility support
- ✅ Dark theme with glassmorphism cards
- ✅ Animated typing role effect
- ✅ Project category filter system
- ✅ SEO-optimized (title, meta description, Open Graph)

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Framework** | Next.js 16 (App Router) |
| **Language** | TypeScript |
| **Styling** | Tailwind CSS v4 |
| **Animations** | Framer Motion |
| **Typography** | Inter + Poppins (Google Fonts) |
| **Icons** | Lucide React |
| **UI Primitives** | Radix UI |
| **Package Manager** | pnpm |
| **Deployment** | Vercel |

---

## 🚀 Local Setup & Development

### Prerequisites
- **Node.js** v18 or higher
- **pnpm** (recommended) — install with `npm install -g pnpm`

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/Susmitha-coder-hub/portfolio.git
cd portfolio

# 2. Install dependencies
pnpm install

# 3. Start the development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

```bash
pnpm dev        # Start development server (hot reload)
pnpm build      # Build for production
pnpm start      # Start production server
pnpm lint       # Run ESLint
```

### Build for Production

```bash
pnpm build
pnpm start
```

---

## 📁 Project Structure

```
├── app/
│   ├── globals.css        # Global styles + prefers-reduced-motion
│   ├── layout.tsx         # Root layout with metadata/SEO
│   └── page.tsx           # Main page assembling all sections
├── components/
│   ├── sections/          # Page sections (Hero, About, Skills, Projects, Contact...)
│   ├── navbar.tsx         # Sticky responsive navigation
│   ├── project-card.tsx   # Reusable project card component
│   ├── glow-button.tsx    # Styled button with glow effect
│   └── ...
├── data/
│   └── projects.ts        # All content data (projects, skills, experience, education)
└── public/
    └── images/            # Profile photo and assets
```

---

## 🌐 Deployment

This site is deployed on **Vercel** with automatic deployments on every push to `main`.

**Live URL:** https://v0-portfolio-website-eight-chi-83.vercel.app/

To deploy your own fork:
1. Fork this repository
2. Sign in to [vercel.com](https://vercel.com)
3. Import the GitHub repository
4. Vercel auto-detects Next.js — click **Deploy**

---

## ♿ Accessibility

- `prefers-reduced-motion` media query is implemented in `globals.css` to disable animations for users who prefer reduced motion.
- All interactive elements have ARIA labels.
- Semantic HTML structure with proper heading hierarchy.
