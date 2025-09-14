# **App Name**: Deploy Genie

## Core Features:

- GitHub Repository Scanning: Paste a GitHub repo URL to detect the framework (Next.js, CRA, Vue, etc.) and analyze for deployable projects.
- AI-Powered Environment Variable Hints: Suggest required environment variables (e.g., API keys) by analyzing dependencies and documentation using an AI tool.
- One-Click Vercel Deployment: After confirming environment variables, trigger a Vercel deployment.
- Deployment History: Store and display a history of deployments, including status, commit SHA, time, and deployed URL.
- Dark Theme: Provide a toggle to enable a dark theme for enhanced user experience.

## Style Guidelines:

- Background color: Dark background (#121212) to provide a modern and focused environment.
- Primary color: Vibrant green (#32CD32) for CTAs to draw attention to key actions.
- Accent color: Blue highlights (#4683D9) for secondary interactive elements.
- Font: 'Inter' (sans-serif) for clean, modern typography throughout the application. Note: currently only Google Fonts are supported.
- Utilize Lucide icons for a consistent and modern aesthetic.
- Card-based layout providing an intuitive flow for managing repositories and deployments.
- Subtle transitions using Framer Motion to enhance user experience during scans and deployments.