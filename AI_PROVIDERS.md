# 🤖 AI Provider Options

StudyHQ now supports 4 AI providers! Use any one or combine multiple for automatic fallback.

## 🚀 Priority Order (Automatic)

The system tries providers in this order:
1. **Groq** (fastest and FREE!)
2. **Gemini** (FREE!)
3. **OpenAI** (cheap, $5 free credits)
4. **Claude** (fallback, requires $5 minimum)

## 1. Groq (RECOMMENDED - FREE & FASTEST!)

**Why Groq?**
- ⚡ Fastest AI responses (10x faster than others!)
- 💰 Completely FREE
- 🎯 Great quality (Llama 3.3 70B model)
- 🔥 Perfect for production

**Setup:**
1. Go to: https://console.groq.com/keys
2. Sign up (free)
3. Click **"Create API Key"**
4. Copy the key
5. Add to `.env.local`:
   ```
   GROQ_API_KEY=gsk_your_key_here
   ```
6. Restart server

**Free Limits:**
- 30 requests per minute
- 6,000 tokens per minute
- More than enough for testing!

---

## 2. Google Gemini (FREE!)

**Why Gemini?**
- 💰 Completely FREE
- 🎯 Good quality
- 🔄 Great fallback option

**Setup:**
1. Go to: https://aistudio.google.com/apikey
2. Sign in with Google
3. Click **"Create API Key"**
4. Copy the key
5. Add to `.env.local`:
   ```
   GEMINI_API_KEY=AIza_your_key_here
   ```
6. Restart server

**Free Limits:**
- 15 requests per minute
- 1 million tokens per day
- Perfect for development!

---

## 3. OpenAI (CHEAP - $5 FREE)

**Why OpenAI?**
- 💵 $5 free credits for new accounts
- 🎯 Excellent quality (GPT-4o-mini)
- 📊 Reliable and well-documented

**Setup:**
Already configured! Your key is in `.env.local`

**Cost:**
- ~$0.0005 per question
- $5 = ~10,000 questions

---

## 4. Claude (FALLBACK)

**Why Claude?**
- 🎯 Best quality
- 📝 Great for complex explanations
- 💰 Requires $5 minimum deposit

**Setup:**
1. Go to: https://console.anthropic.com/
2. Add $5 to account
3. Create API key
4. Add to `.env.local`:
   ```
   ANTHROPIC_API_KEY=sk-ant-your_key_here
   ```
5. Restart server

---

## 🎯 Recommended Setup

### For Testing (FREE):
```env
GROQ_API_KEY=gsk_your_key_here
GEMINI_API_KEY=AIza_your_key_here
```
Both are free and will handle all your testing needs!

### For Production:
```env
GROQ_API_KEY=gsk_your_key_here
GEMINI_API_KEY=AIza_your_key_here
OPENAI_API_KEY=sk-proj-your_key_here
```
Multiple providers ensure 99.9% uptime!

---

## 📊 Comparison

| Provider | Speed | Cost | Quality | Free Tier |
|----------|-------|------|---------|-----------|
| Groq | ⚡⚡⚡⚡⚡ | FREE | ⭐⭐⭐⭐ | ✅ Yes |
| Gemini | ⚡⚡⚡ | FREE | ⭐⭐⭐⭐ | ✅ Yes |
| OpenAI | ⚡⚡⚡⚡ | $0.0005/q | ⭐⭐⭐⭐⭐ | $5 credit |
| Claude | ⚡⚡⚡ | $0.003/q | ⭐⭐⭐⭐⭐ | ❌ No |

---

## 🔧 How It Works

The system automatically:
1. Tries Groq first (fastest)
2. Falls back to Gemini if Groq fails
3. Falls back to OpenAI if Gemini fails
4. Falls back to Claude if OpenAI fails
5. Shows error if all fail

You don't need to configure anything - just add API keys and it works!

---

## 💡 Tips

**For Development:**
- Use Groq + Gemini (both free!)
- No credit card needed
- Unlimited testing

**For Production:**
- Add all 4 providers for maximum reliability
- Groq handles 90% of requests (free!)
- Others are automatic fallbacks

**Cost Savings:**
- Groq: FREE (use first)
- Gemini: FREE (use second)
- OpenAI: Only used if both fail
- Claude: Emergency fallback only

---

## 🚀 Quick Start

1. Get Groq key: https://console.groq.com/keys
2. Add to `.env.local`:
   ```
   GROQ_API_KEY=gsk_your_key_here
   ```
3. Restart server: `npm run dev`
4. Test question generation!

That's it! You now have FREE, FAST AI! 🎉

---

## 🐛 Troubleshooting

**"No AI provider configured" error:**
- Add at least one API key to `.env.local`
- Restart server after adding keys

**Slow responses:**
- Make sure Groq key is configured (fastest)
- Check API rate limits

**Questions not generating:**
- Check browser console (F12) for errors
- Verify API keys are correct
- Make sure you restarted server

---

## 📚 More Info

- Groq Docs: https://console.groq.com/docs
- Gemini Docs: https://ai.google.dev/docs
- OpenAI Docs: https://platform.openai.com/docs
- Claude Docs: https://docs.anthropic.com/

---

**Recommendation**: Start with Groq (free and fastest!) 🚀
