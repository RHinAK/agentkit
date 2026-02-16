#!/usr/bin/env node
import { writeFileSync, mkdirSync, existsSync } from 'fs'
import { join } from 'path'

const args = process.argv.slice(2)
const command = args[0]

const TEMPLATES = {
  'customer-support': {
    name: 'Customer Support Agent',
    system: 'You are a helpful customer support agent. Be concise, empathetic, and solution-oriented.',
    tools: ['knowledge-base', 'ticket-create', 'escalate'],
  },
  'sales': {
    name: 'Sales Assistant',
    system: 'You are a sales assistant. Help qualify leads, answer product questions, and guide toward purchase.',
    tools: ['product-catalog', 'pricing', 'schedule-demo'],
  },
  'code-review': {
    name: 'Code Review Agent',
    system: 'You are an expert code reviewer. Analyze code for bugs, security issues, performance, and best practices.',
    tools: ['file-read', 'lint', 'test-run'],
  },
  'content': {
    name: 'Content Creator Agent',
    system: 'You are a content creation assistant. Help write blog posts, social media, emails, and marketing copy.',
    tools: ['web-search', 'image-gen', 'seo-check'],
  },
  'data-analyst': {
    name: 'Data Analysis Agent',
    system: 'You are a data analyst. Help users understand data, create visualizations, and derive insights.',
    tools: ['csv-parse', 'chart-gen', 'stats'],
  },
  'crypto-advisor': {
    name: 'Crypto Research Agent',
    system: 'You are a cryptocurrency research analyst. Provide factual market data, on-chain analytics, and trend analysis. Never give financial advice.',
    tools: ['price-feed', 'on-chain-data', 'news-search'],
  },
}

function help() {
  console.log(`
🤖 AgentKit CLI — Build AI Agents Fast

Usage:
  agentkit new <name> [--template <type>]  Create a new agent project
  agentkit templates                        List available templates
  agentkit serve                            Run agent locally
  agentkit deploy                           Deploy to production
  agentkit monetize                         Set up Stripe billing

Templates: ${Object.keys(TEMPLATES).join(', ')}

Examples:
  agentkit new my-support-bot --template customer-support
  agentkit new crypto-analyst --template crypto-advisor
  `)
}

function listTemplates() {
  console.log('\n📋 Available Agent Templates:\n')
  for (const [key, tmpl] of Object.entries(TEMPLATES)) {
    console.log(`  ${key.padEnd(20)} ${tmpl.name}`)
    console.log(`  ${''.padEnd(20)} Tools: ${tmpl.tools.join(', ')}`)
    console.log()
  }
}

function createProject(name, templateKey) {
  const template = TEMPLATES[templateKey] || TEMPLATES['customer-support']
  const dir = join(process.cwd(), name)
  
  if (existsSync(dir)) {
    console.error(`❌ Directory '${name}' already exists`)
    process.exit(1)
  }
  
  mkdirSync(dir, { recursive: true })
  mkdirSync(join(dir, 'tools'), { recursive: true })
  mkdirSync(join(dir, 'knowledge'), { recursive: true })
  
  // Agent config
  writeFileSync(join(dir, 'agent.json'), JSON.stringify({
    name: template.name,
    version: '1.0.0',
    model: 'gpt-4o-mini',
    system_prompt: template.system,
    tools: template.tools,
    pricing: {
      free_messages: 10,
      pro_price_monthly: 29,
      enterprise_price_monthly: 99,
    },
    settings: {
      max_tokens: 2048,
      temperature: 0.7,
      rate_limit: '60/min',
    }
  }, null, 2))
  
  // Server
  writeFileSync(join(dir, 'server.js'), `import express from 'express'
import { readFileSync } from 'fs'

const app = express()
app.use(express.json())

const config = JSON.parse(readFileSync('./agent.json', 'utf-8'))

app.post('/chat', async (req, res) => {
  const { message, conversation_id } = req.body
  
  // TODO: Implement with OpenAI API
  // This is the core agent loop
  const response = {
    reply: \`[\${config.name}] Received: \${message}\`,
    conversation_id: conversation_id || crypto.randomUUID(),
  }
  
  res.json(response)
})

app.get('/health', (req, res) => res.json({ status: 'ok', agent: config.name }))

const port = process.env.PORT || 3000
app.listen(port, () => console.log(\`🤖 \${config.name} running on port \${port}\`))
`)
  
  // Package.json
  writeFileSync(join(dir, 'package.json'), JSON.stringify({
    name: name,
    version: '1.0.0',
    type: 'module',
    scripts: {
      start: 'node server.js',
      dev: 'node --watch server.js',
    },
    dependencies: {
      express: '^4.18.0',
      openai: '^4.0.0',
      stripe: '^14.0.0',
    }
  }, null, 2))
  
  // README
  writeFileSync(join(dir, 'README.md'), `# ${template.name}

Built with [AgentKit](https://github.com/RHinAK/agentkit) by StackStats Apps LLC.

## Quick Start
\`\`\`bash
npm install
npm run dev
\`\`\`

## API
- \`POST /chat\` — Send a message to the agent
- \`GET /health\` — Health check

## Configuration
Edit \`agent.json\` to customize the agent's behavior, model, and pricing.

## Monetization
Run \`agentkit monetize\` to set up Stripe billing for your agent.
`)
  
  // .env template
  writeFileSync(join(dir, '.env.example'), `OPENAI_API_KEY=your-key-here
STRIPE_SECRET_KEY=your-stripe-key
PORT=3000
`)
  
  // Embed widget
  writeFileSync(join(dir, 'widget.html'), `<!-- Add this to any website to embed your agent -->
<div id="agentkit-widget"></div>
<script>
(function() {
  const container = document.getElementById('agentkit-widget');
  container.innerHTML = \`
    <div style="position:fixed;bottom:24px;right:24px;z-index:9999">
      <button onclick="this.nextElementSibling.style.display=this.nextElementSibling.style.display==='none'?'flex':'none'" style="width:56px;height:56px;border-radius:50%;background:#6366f1;color:white;border:none;font-size:24px;cursor:pointer;box-shadow:0 4px 12px rgba(0,0,0,0.3)">💬</button>
      <div style="display:none;flex-direction:column;position:absolute;bottom:70px;right:0;width:360px;height:500px;background:white;border-radius:16px;box-shadow:0 8px 32px rgba(0,0,0,0.2);overflow:hidden">
        <div style="padding:16px;background:#6366f1;color:white;font-weight:600">${template.name}</div>
        <div id="ak-messages" style="flex:1;overflow-y:auto;padding:12px"></div>
        <div style="padding:12px;border-top:1px solid #eee;display:flex;gap:8px">
          <input id="ak-input" placeholder="Type a message..." style="flex:1;padding:8px 12px;border:1px solid #ddd;border-radius:8px;outline:none" onkeypress="if(event.key==='Enter')document.getElementById('ak-send').click()">
          <button id="ak-send" onclick="sendMessage()" style="padding:8px 16px;background:#6366f1;color:white;border:none;border-radius:8px;cursor:pointer">Send</button>
        </div>
      </div>
    </div>
  \`;
  
  async function sendMessage() {
    const input = document.getElementById('ak-input');
    const messages = document.getElementById('ak-messages');
    const text = input.value.trim();
    if (!text) return;
    messages.innerHTML += '<div style="text-align:right;margin:4px 0"><span style="background:#6366f1;color:white;padding:6px 12px;border-radius:12px;display:inline-block">' + text + '</span></div>';
    input.value = '';
    // Replace with your deployed URL
    const res = await fetch('/chat', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({message: text}) });
    const data = await res.json();
    messages.innerHTML += '<div style="margin:4px 0"><span style="background:#f0f0f0;padding:6px 12px;border-radius:12px;display:inline-block">' + data.reply + '</span></div>';
    messages.scrollTop = messages.scrollHeight;
  }
  window.sendMessage = sendMessage;
})();
</script>
`)
  
  console.log(`
✅ Agent project created: ${dir}

Next steps:
  cd ${name}
  npm install
  cp .env.example .env   # Add your API keys
  npm run dev             # Start the agent

💡 Tip: Run 'agentkit monetize' to add Stripe billing
  `)
}

// CLI Router
switch (command) {
  case 'new':
    const name = args[1]
    const templateIdx = args.indexOf('--template')
    const templateKey = templateIdx !== -1 ? args[templateIdx + 1] : 'customer-support'
    if (!name) { console.error('❌ Please provide a project name'); process.exit(1) }
    createProject(name, templateKey)
    break
  case 'templates':
    listTemplates()
    break
  case 'help':
  case '--help':
  case '-h':
  default:
    help()
}
