const { GoogleGenerativeAI } = require('@google/generative-ai');
const axios = require('axios');

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

/**
 * AI Disease Detection Service
 * Uses Google Gemini 1.5 Flash to analyze crop images and return structured data.
 */

exports.loadModel = async () => {
  console.log('[AI Service] Gemini 1.5 Flash integration initialized');
  return true;
};

/**
 * Predicts disease from an image URL using Gemini Vision
 * @param {string} imageUrl - The URL of the image to analyze
 * @param {string} cropType - Optional hint for the crop type
 * @returns {Object} Structured detection result
 */
exports.predictDisease = async (imageUrl, cropType) => {
  if (!imageUrl) {
    throw new Error('imageUrl is required for prediction');
  }

  try {
    // Fetch image from URL and convert to base64
    const response = await axios.get(imageUrl, { responseType: 'arraybuffer' });
    const imageBase64 = Buffer.from(response.data).toString('base64');

    const prompt = `
      Analyze this image of a ${cropType || 'crop'} for any signs of plant disease. 
      Provide your analysis in EXACTLY the following JSON format:
      {
        "disease_name": "Common name (English)",
        "scientific_name": "Latin name",
        "confidence": 0.95,
        "symptoms": "Brief description (English)",
        "treatment": "Bullet pointed steps (English)",
        "prevention": "Bullet pointed steps (English)",
        "translations": {
          "sn": {
            "name": "Disease name in Shona",
            "symptoms": "Symptoms in Shona",
            "treatment": "Treatment in Shona",
            "prevention": "Prevention in Shona"
          },
          "nd": {
            "name": "Disease name in Ndebele",
            "symptoms": "Symptoms in Ndebele",
            "treatment": "Treatment in Ndebele",
            "prevention": "Prevention in Ndebele"
          }
        },
        "top3": [
          {"disease_name": "Primary Name", "confidence": 0.95, "scientific_name": "Latin Name"},
          {"disease_name": "Secondary Name", "confidence": 0.03, "scientific_name": "Latin Name"},
          {"disease_name": "Tertiary Name", "confidence": 0.02, "scientific_name": "Latin Name"}
        ]
      }
      If the plant looks healthy, set disease_name to "Healthy" and confidence to 1.0.
      Only return the JSON. No conversational text.
    `;

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: imageBase64,
          mimeType: 'image/jpeg'
        }
      }
    ]);

    const text = result.response.text();
    // Clean potential markdown code blocks from response
    const jsonString = text.replace(/```json|```/g, '').trim();
    const prediction = JSON.parse(jsonString);

    return {
      disease_name: prediction.disease_name,
      confidence: prediction.confidence,
      scientific_name: prediction.scientific_name,
      symptoms: prediction.symptoms,
      treatment: prediction.treatment,
      prevention: prediction.prevention,
      translations: prediction.translations,
      top3: prediction.top3
    };

  } catch (err) {
    console.error('[AI Service Error]', err.message);
    // Fallback to placeholder if Gemini fails (e.g. no API key)
    return getPlaceholderResult(cropType);
  }
};

/**
 * Fallback placeholder logic for demo/offline use
 */
const getPlaceholderResult = (cropType) => {
  const norm = (cropType || 'maize').toLowerCase();
  return {
    disease_name: 'Maize Streak Virus',
    confidence: 0.92,
    scientific_name: 'Maize streak mastrevirus',
    symptoms: 'Broken, yellowish to white streaks that run parallel to the leaf veins.',
    treatment: '1. Remove infected plants\n2. Control leafhopper vectors\n3. Clear grassy weeds',
    prevention: 'Plant resistant maize varieties. Maintain soil health.',
    top3: [
      { disease_name: 'Maize Streak Virus', confidence: 0.92, scientific_name: 'MSV' },
      { disease_name: 'Grey Leaf Spot', confidence: 0.05, scientific_name: 'GLS' },
      { disease_name: 'Common Rust', confidence: 0.03, scientific_name: 'CR' }
    ]
  };
};
