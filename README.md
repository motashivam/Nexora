# NEXORA WealthOS — AI-Powered Digital Private Banking Platform

NEXORA WealthOS is a next-generation private banking and digital wealth advisor application custom-built for **IDBI Innovate 2026**. Designed with a premium Liquid Glass aesthetic, it delivers a human-like, conversational wealth advisory experience.

---

## 🎨 Premium Visual Redesign (Liquid Glass System)
The user interface implements a state-of-the-art **Liquid Glass Design System** featuring:
- **Responsive Navigation**: Sliding tab layouts using Framer Motion animations on desktop, paired with a mobile-optimized bottom navigation drawer.
- **Glassmorphic Accents**: Translucent, frosted glass surfaces constructed from tailored HSL tokens with soft, radial glows.
- **Interactive Notifications**: A stateful header dropdown panel providing live updates on portfolio peaks, goal progress, and advisor briefings.

---

## 🤖 3D VRM Relationship Manager
Integrates an interactive, skeletal 3D avatar (`viverse_avatar_model_202176.vrm`) using **React Three Fiber (R3F)** and **Three.js**:
- **Procedural Animations**: Natural breathing, random dual-eye blinks, and structural cursor/pointer look-at tracking.
- **Lip Syncing**: Multi-frequency mouth phoneme shapes (AA, OH, IH) dynamically synchronized with audio outputs.
- **Expressive Emotions**: Seamlessly transitions expressions (smiling, thinking, listening, speaking) using skeletal adjustments.

---

## ⚡ Resilient Multi-API AI Gateway
A highly robust inference gateway that eliminates downtime by sequentially cycling through API providers:
1. **Google Gemini** (Primary fallback using `gemini-2.5-flash`)
2. **OpenAI** (Secondary fallback using `gpt-4o-mini`)
3. **OpenRouter** (Resilient gateway querying custom configurations)
4. **Perplexity** (Search-grounded models)
5. **HuggingFace** (Open-weights model endpoints)
6. **Amazon Bedrock** (Cloud infrastructure primary models)

If any provider hits a rate limit or returns a network error, the gateway automatically logs the failure and routes the request to the next active provider instantly.

---

## 🎤 Conversational Speech Pipeline
Features a premium conversation architecture mimicking live human banking interactions:
- **Speech Interruption**: Instantly halts synthetic voice readouts and resets facial lip sync (<150ms) as soon as the user starts typing or clicking.
- **Punctuation Segmenter**: Splits text streams on logical boundary pauses (. ? !) for natural phrase-by-phrase delivery.
- **Low-Latency Synthesis**: Serves premium Neural synthetic audio via AWS Polly routes, with automatic browser-level speech fallback.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### 1. Installation
Clone the repository and install dependencies:
```bash
git clone https://github.com/motashivam/Nexora.git
cd Nexora
npm install
```

### 2. Configuration
Create a `.env.local` file in the root directory and add your API keys:
```env
# Google Gemini API
GEMINI_API_KEY=your_gemini_api_key

# OpenAI API
OPENAI_API_KEY=your_openai_api_key

# OpenRouter API
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL_ID=z-ai/glm-5.2

# Perplexity API
PERPLEXITY_API_KEY=your_perplexity_api_key
PERPLEXITY_MODEL_ID=sonar

# HuggingFace Token
HF_TOKEN=your_huggingface_token

# Amazon Bedrock Settings (Optional)
BEDROCK_REGION=us-east-1
BEDROCK_MODEL_ID=amazon.nova-pro-v1:0
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
```

### 3. Run Development Server
Start the local server using Next.js with Turbopack:
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser to view the application.

### 4. Build for Production
To create an optimized production build:
```bash
npm run build
npm start
```

---

## 📄 License
This project is licensed under the MIT License - see the `LICENSE` file for details.
