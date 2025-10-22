# 🆓 Free Image API Keys Setup Guide

## 1. Unsplash API (Best Quality) ⭐⭐⭐⭐⭐

### Get Your Free API Key:
1. Go to [unsplash.com/developers](https://unsplash.com/developers)
2. Click "Register as a developer"
3. Create a new application
4. Copy your "Access Key"
5. Add to `.env.local`: `UNSPLASH_ACCESS_KEY=your_key_here`

### Limits:
- **Free**: 50 requests/hour, 5,000/month
- **Quality**: Professional, high-resolution
- **Best for**: Premium videos

---

## 2. Pexels API (Good Variety) ⭐⭐⭐⭐

### Get Your Free API Key:
1. Go to [pexels.com/api](https://www.pexels.com/api/)
2. Sign up for free account
3. Go to "API" section
4. Copy your API key
5. Add to `.env.local`: `PEXELS_API_KEY=your_key_here`

### Limits:
- **Free**: 200 requests/hour, unlimited
- **Quality**: Very good, diverse content
- **Best for**: Variety and quantity

---

## 3. Pixabay API (Already Configured) ⭐⭐⭐

### Your API Key:
- **Key**: `K0057SJwLrPHWYNVsX1cyXJaQL8R1Rs`
- **Already added to `.env.local`**

### Limits:
- **Free**: 5,000 requests/hour
- **Quality**: Good, clean images
- **Best for**: Simple, clean images

---

## 🚀 Quick Start

### Step 1: Get Unsplash API Key (Recommended)
1. Visit [unsplash.com/developers](https://unsplash.com/developers)
2. Register and create app
3. Copy your access key
4. Update `.env.local` with your key

### Step 2: Get Pexels API Key (Optional)
1. Visit [pexels.com/api](https://www.pexels.com/api/)
2. Sign up and get API key
3. Update `.env.local` with your key

### Step 3: Start Importing
1. Go to `/admin/images` in your app
2. Select source (Unsplash recommended)
3. Choose category and query
4. Click "Import Images"

---

## 📊 Recommended Starting Categories

### Business (Most Popular)
- **Query**: "business meeting"
- **Category**: business
- **Subcategory**: office
- **Count**: 50 images

### Technology
- **Query**: "artificial intelligence"
- **Category**: technology
- **Subcategory**: ai
- **Count**: 30 images

### Nature
- **Query**: "mountain landscape"
- **Category**: nature
- **Subcategory**: landscape
- **Count**: 40 images

---

## 💡 Pro Tips

1. **Start with Unsplash**: Best quality images
2. **Use specific queries**: "business meeting" vs "business"
3. **Import in batches**: 20-50 images at a time
4. **Test different sources**: See which works best
5. **Monitor your limits**: Don't exceed API quotas

---

## 🔧 Troubleshooting

### "API key not configured" error:
- Check your `.env.local` file
- Restart your development server
- Verify the API key is correct

### "Rate limit exceeded" error:
- Wait an hour before trying again
- Reduce the number of images per import
- Use different API sources

### "Import failed" error:
- Check your internet connection
- Verify API keys are valid
- Try with fewer images
