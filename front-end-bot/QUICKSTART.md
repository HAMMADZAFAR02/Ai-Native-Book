# Quick Start Guide - Integrating the Chatbot

## Step-by-Step Integration

### Step 1: Update Docusaurus Configuration

Edit `ai_book/website-v3/docusaurus.config.ts`:

```typescript
import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import path from 'path';

const config: Config = {
  title: 'Physical AI & Humanoid Robotics',
  tagline: 'A Practical Guide to Building Intelligent Robots',
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
  },

  url: 'https://your-docusaurus-site.example.com',
  baseUrl: '/',

  organizationName: 'facebook',
  projectName: 'docusaurus',

  onBrokenLinks: 'throw',

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          editUrl:
            'https://github.com/facebook/docusaurus/tree/main/packages/create-docusaurus/templates/shared/',
        },
        blog: {
          showReadingTime: true,
          feedOptions: {
            type: ['rss', 'atom'],
            xslt: true,
          },
          editUrl:
            'https://github.com/facebook/docusaurus/tree/main/packages/create-docusaurus/templates/shared/',
          onInlineTags: 'warn',
          onInlineAuthors: 'warn',
          onUntruncatedBlogPosts: 'warn',
        },
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  // ADD THIS PLUGINS SECTION
  plugins: [
    [
      path.resolve(__dirname, '../../front-end-bot/docusaurus-plugin'),
      {
        apiBaseUrl: process.env.CHATBOT_API_URL || 'http://localhost:8000',
        enableUrdu: true,
        enableSafetyWarnings: true,
        customStyles: {
          primaryColor: '#0066cc',
          iconPosition: 'bottom-right',
          panelWidth: '35%',
        },
        welcomeMessage: 'Hi! How can I help you with the Physical AI & Humanoid Robotics book?',
        placeholder: 'Type your message...',
      },
    ],
  ],

  themeConfig: {
    image: 'img/docusaurus-social-card.jpg',
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'Physical AI & Humanoid Robotics',
      logo: {
        alt: 'Physical AI Logo',
        src: 'img/logo.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'tutorialSidebar',
          position: 'left',
          label: 'Textbook',
        },
        {to: '/blog', label: 'Blog', position: 'left'},
        {
          href: 'https://github.com/facebook/docusaurus',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Docs',
          items: [
            {
              label: 'Get Started',
              to: '/docs/part-1-physical-ai/chapter-01/intro',
            },
          ],
        },
        {
          title: 'Community',
          items: [
            {
              label: 'Stack Overflow',
              href: 'https://stackoverflow.com/questions/tagged/docusaurus',
            },
            {
              label: 'Discord',
              href: 'https://discordapp.com/invite/docusaurus',
            },
            {
              label: 'X',
              href: 'https://x.com/docusaurus',
            },
          ],
        },
        {
          title: 'More',
          items: [
            {
              label: 'Blog',
              to: '/blog',
            },
            {
              label: 'GitHub',
              href: 'https://github.com/facebook/docusaurus',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} My Project, Inc. Built with Docusaurus.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
```

### Step 2: Install Dependencies in Docusaurus

```bash
cd ai_book/website-v3
npm install
```

### Step 3: Start Backend API

```bash
cd chat-bot/chatbot
# Activate virtual environment if needed
python -m uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
```

Verify backend is running:
```bash
curl http://localhost:8000/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "version": "1.0.0"
}
```

### Step 4: Start Docusaurus Development Server

```bash
cd ai_book/website-v3
npm start
```

The site should open at http://localhost:3000

### Step 5: Test the Chatbot

1. **Open the chatbot**: Click the blue chat icon in the bottom-right corner
2. **Send a test message**: Type "What is physical AI?" and press Enter
3. **Verify streaming**: You should see the response appear token-by-token
4. **Test citations**: Click any citation numbers [1], [2] to navigate
5. **Test language toggle**: Click the language button to switch to Urdu
6. **Test new conversation**: Click the "+" button to start fresh
7. **Test rate limiting**: Send 20+ messages rapidly to trigger cooldown

## Troubleshooting

### Issue: Chatbot icon doesn't appear

**Solution:**
1. Check browser console for errors
2. Verify the plugin path in `docusaurus.config.ts` is correct
3. Clear Docusaurus cache: `npm run clear`
4. Rebuild: `npm run build`

### Issue: "Backend service is unavailable"

**Solution:**
1. Verify backend is running: `curl http://localhost:8000/api/health`
2. Check CORS configuration in backend
3. Verify `apiBaseUrl` in config matches backend URL

### Issue: Streaming doesn't work

**Solution:**
1. Check backend returns `Content-Type: text/event-stream`
2. Verify chunks are newline-delimited JSON
3. Check network tab in browser DevTools
4. Ensure backend sends proper SSE format

### Issue: TypeScript errors in Docusaurus

**Solution:**
```bash
cd front-end-bot
npm run build
cd ../ai_book/website-v3
npm run clear
npm start
```

## Environment Variables

Create `.env` file in `ai_book/website-v3/`:

```env
CHATBOT_API_URL=http://localhost:8000
```

For production:
```env
CHATBOT_API_URL=https://api.yoursite.com
```

## Testing Checklist

- [ ] Chatbot icon appears on all pages
- [ ] Icon opens/closes panel smoothly
- [ ] Messages send and receive correctly
- [ ] Streaming works (tokens appear gradually)
- [ ] Citations are clickable and navigate correctly
- [ ] Language toggle switches between EN/UR
- [ ] RTL layout works in Urdu mode
- [ ] New conversation clears history
- [ ] Session persists across page reloads
- [ ] Rate limiting triggers after 20 messages
- [ ] Cooldown timer displays correctly
- [ ] Mobile responsive (test on phone)
- [ ] Keyboard shortcuts work (Alt+C, Enter, Escape)
- [ ] Dark mode styling looks good
- [ ] Accessibility (test with screen reader)

## Production Deployment

### 1. Build the Plugin

```bash
cd front-end-bot
npm run build
npm pack
```

This creates `docusaurus-chatbot-plugin-0.1.0.tgz`

### 2. Install in Production

```bash
cd ai_book/website-v3
npm install ../../front-end-bot/docusaurus-chatbot-plugin-0.1.0.tgz
```

### 3. Update Config for Production

```typescript
plugins: [
  [
    'docusaurus-chatbot-plugin',
    {
      apiBaseUrl: process.env.CHATBOT_API_URL || 'https://api.yoursite.com',
      // ... other config
    },
  ],
],
```

### 4. Build and Deploy

```bash
npm run build
npm run serve  # Test production build locally
```

## Next Steps

1. **Complete E2E Tests**: Write Playwright tests for user flows
2. **Add Text Selection**: Implement auto-open on text selection (Phase 8)
3. **Add Safety Warnings**: Implement warning display (Phase 11)
4. **Optimize Performance**: Add lazy loading and virtualization (Phase 16)
5. **Monitor Usage**: Add analytics tracking
6. **Gather Feedback**: Test with real users

## Support

If you encounter issues:
1. Check browser console for errors
2. Review backend logs
3. Verify network requests in DevTools
4. Check `IMPLEMENTATION_SUMMARY.md` for architecture details
5. Review `README.md` for API requirements
