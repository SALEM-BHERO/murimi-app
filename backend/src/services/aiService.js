// AI Disease Detection Service
// Uses realistic placeholder predictions organized by crop type.
// Architecture is ready to swap in a real TensorFlow.js model later.

const diseaseDatabase = {
  maize: [
    { disease_name: 'Maize Streak Virus', confidence: 0.89, scientific_name: 'Maize streak mastrevirus', symptoms: 'Yellow streaks along leaf veins, stunted growth, reduced cob size', treatment: '1. Remove and destroy infected plants immediately\n2. Control leafhopper vectors with approved insecticides (e.g., Imidacloprid)\n3. Apply foliar fertilizer to boost plant immunity\n4. Consider replanting with resistant varieties', prevention: '1. Plant MSV-tolerant varieties (e.g., SC513, SC637)\n2. Early planting to avoid peak leafhopper season\n3. Eliminate weed hosts around fields\n4. Use certified seed from reputable suppliers' },
    { disease_name: 'Grey Leaf Spot', confidence: 0.78, scientific_name: 'Cercospora zeae-maydis', symptoms: 'Rectangular grey-brown lesions on leaves, lesions run parallel to leaf veins', treatment: '1. Apply fungicide (Azoxystrobin or Pyraclostrobin) at first sign\n2. Apply at tasseling stage for best results\n3. Ensure good air circulation between plants\n4. Remove crop residue after harvest', prevention: '1. Rotate crops (avoid maize after maize)\n2. Use resistant hybrids\n3. Reduce plant density for better airflow\n4. Practice conservation tillage to bury residue' },
    { disease_name: 'Northern Corn Leaf Blight', confidence: 0.72, scientific_name: 'Exserohilum turcicum', symptoms: 'Large cigar-shaped grey-green lesions on leaves, starting from lower leaves', treatment: '1. Apply foliar fungicide (Mancozeb or Propiconazole)\n2. Spray at early tassel stage\n3. Ensure adequate nutrition (especially nitrogen)\n4. Monitor weekly during humid conditions', prevention: '1. Plant resistant varieties\n2. Rotate with non-host crops (soybean, groundnuts)\n3. Destroy infected crop debris\n4. Avoid overhead irrigation' }
  ],
  tomato: [
    { disease_name: 'Early Blight', confidence: 0.91, scientific_name: 'Alternaria solani', symptoms: 'Dark brown concentric ring spots on lower leaves, yellowing around spots, fruit rot at stem end', treatment: '1. Apply Chlorothalonil or Mancozeb fungicide every 7-10 days\n2. Remove and destroy infected leaves\n3. Stake plants to improve air circulation\n4. Avoid wetting foliage when watering', prevention: '1. Mulch around plants to prevent soil splash\n2. Space plants adequately (60cm apart)\n3. Use drip irrigation instead of overhead watering\n4. Rotate with non-solanaceous crops for 2-3 years' },
    { disease_name: 'Bacterial Wilt', confidence: 0.82, scientific_name: 'Ralstonia solanacearum', symptoms: 'Sudden wilting of entire plant, brown discoloration of vascular tissue, slimy bacterial ooze from cut stems', treatment: '1. Remove and destroy infected plants immediately\n2. Solarize soil in affected area for 4-6 weeks\n3. Apply lime to raise soil pH above 7.0\n4. Drench soil with copper-based bactericide', prevention: '1. Use certified disease-free seedlings\n2. Avoid waterlogged conditions\n3. Rotate with non-host crops (maize, cabbage)\n4. Sanitize tools between plants' },
    { disease_name: 'Late Blight', confidence: 0.75, scientific_name: 'Phytophthora infestans', symptoms: 'Water-soaked dark lesions on leaves and stems, white fuzzy growth on leaf undersides, rapid plant death', treatment: '1. Apply Metalaxyl + Mancozeb at first symptoms\n2. Spray every 5-7 days during wet weather\n3. Remove infected plant parts and dispose of away from field\n4. Harvest any salvageable fruit immediately', prevention: '1. Use resistant varieties\n2. Ensure good drainage and air circulation\n3. Avoid overhead irrigation\n4. Apply preventive fungicide before rainy season' }
  ],
  wheat: [
    { disease_name: 'Wheat Rust', confidence: 0.87, scientific_name: 'Puccinia triticina', symptoms: 'Orange-brown pustules on leaf surfaces, reduced grain fill, premature leaf death', treatment: '1. Apply Propiconazole or Tebuconazole fungicide\n2. Spray at flag leaf stage for maximum protection\n3. Apply foliar potassium to strengthen cell walls\n4. Monitor closely during warm humid conditions', prevention: '1. Plant rust-resistant varieties\n2. Sow early to avoid peak rust season\n3. Avoid excessive nitrogen fertilization\n4. Remove volunteer wheat plants' },
    { disease_name: 'Powdery Mildew', confidence: 0.79, scientific_name: 'Blumeria graminis', symptoms: 'White powdery patches on leaves and stems, yellowing of affected tissue, reduced tillering', treatment: '1. Apply Triadimefon or Propiconazole fungicide\n2. Ensure proper plant spacing\n3. Apply sulfur-based sprays in mild cases\n4. Remove heavily infected plants', prevention: '1. Use resistant varieties\n2. Avoid excessive nitrogen\n3. Ensure adequate spacing between rows\n4. Practice crop rotation' },
    { disease_name: 'Septoria Leaf Blotch', confidence: 0.71, scientific_name: 'Mycosphaerella graminicola', symptoms: 'Tan lesions with dark borders on leaves, tiny black dots within lesions, premature leaf senescence', treatment: '1. Apply fungicide at growth stage 31-39\n2. Use Azoxystrobin or Chlorothalonil\n3. Time application before rain events\n4. Consider tank mixing for resistance management', prevention: '1. Rotate crops for minimum 2 years\n2. Bury infected stubble by plowing\n3. Use certified clean seed\n4. Plant resistant varieties' }
  ],
  soybean: [
    { disease_name: 'Soybean Rust', confidence: 0.88, scientific_name: 'Phakopsora pachyrhizi', symptoms: 'Small tan to dark brown lesions on lower leaves, premature defoliation, reduced pod fill', treatment: '1. Apply triazole fungicide (Tebuconazole) immediately\n2. Ensure complete canopy coverage\n3. Repeat application after 14-21 days\n4. Scout regularly for new infections', prevention: '1. Plant early-maturing varieties\n2. Sow early to escape late-season rust pressure\n3. Monitor sentinel plots in region\n4. Maintain good field hygiene' },
    { disease_name: 'Frogeye Leaf Spot', confidence: 0.76, scientific_name: 'Cercospora sojina', symptoms: 'Circular grey spots with reddish-brown borders on leaves, seed staining, late-season defoliation', treatment: '1. Apply Azoxystrobin + Cyproconazole fungicide\n2. Target R3-R5 growth stages\n3. Use adequate spray volume for coverage\n4. Rotate fungicide modes of action', prevention: '1. Use resistant varieties\n2. Rotate away from soybean for 2+ years\n3. Use disease-free seed\n4. Avoid planting in fields with heavy residue' }
  ],
  potato: [
    { disease_name: 'Potato Late Blight', confidence: 0.90, scientific_name: 'Phytophthora infestans', symptoms: 'Water-soaked dark lesions on leaves, white mold on undersides, brown rot in tubers', treatment: '1. Apply Metalaxyl + Mancozeb every 7 days during wet weather\n2. Hill up soil around plants to protect tubers\n3. Destroy infected foliage before harvest\n4. Cure harvested tubers in dry conditions', prevention: '1. Use certified disease-free seed potatoes\n2. Avoid overhead irrigation\n3. Ensure proper drainage\n4. Destroy cull piles and volunteer plants' },
    { disease_name: 'Potato Early Blight', confidence: 0.81, scientific_name: 'Alternaria solani', symptoms: 'Dark concentric-ring spots on older leaves, target-board pattern, premature plant death', treatment: '1. Apply Chlorothalonil or Azoxystrobin fungicide\n2. Begin applications at tuber initiation\n3. Maintain 7-10 day spray interval\n4. Supplement with potassium fertilizer', prevention: '1. Rotate with non-solanaceous crops for 3 years\n2. Remove crop debris after harvest\n3. Use balanced fertilization program\n4. Irrigate in morning to allow leaf drying' }
  ],
  tobacco: [
    { disease_name: 'Tobacco Mosaic Virus', confidence: 0.86, scientific_name: 'Tobacco mosaic virus (TMV)', symptoms: 'Mosaic pattern of light and dark green on leaves, leaf curling and distortion, stunted growth', treatment: '1. Remove and destroy infected plants\n2. Wash hands with milk (protein denatures virus) before handling healthy plants\n3. Disinfect tools with 10% bleach solution\n4. Control aphid vectors', prevention: '1. Use TMV-resistant varieties\n2. Avoid tobacco use when handling plants\n3. Sanitize greenhouse equipment\n4. Start with certified virus-free seedlings' },
    { disease_name: 'Brown Spot', confidence: 0.77, scientific_name: 'Alternaria alternata', symptoms: 'Small brown circular spots on leaves, spots may merge into larger necrotic areas, quality degradation', treatment: '1. Apply Mancozeb or Iprodione fungicide\n2. Improve air circulation in curing barns\n3. Harvest promptly when mature\n4. Maintain proper curing humidity', prevention: '1. Ensure adequate plant spacing\n2. Avoid excessive nitrogen late in season\n3. Practice timely topping\n4. Remove lower leaves (priming) on schedule' }
  ]
};

const defaultDiseases = [
  { disease_name: 'Leaf Blight', confidence: 0.82, scientific_name: 'Various pathogens', symptoms: 'Brown or grey lesions on leaves, yellowing tissue, progressive leaf death', treatment: '1. Apply broad-spectrum fungicide (Mancozeb)\n2. Remove infected plant material\n3. Improve air circulation\n4. Ensure proper drainage', prevention: '1. Practice crop rotation\n2. Use disease-resistant varieties\n3. Maintain field hygiene\n4. Avoid overhead watering' },
  { disease_name: 'Powdery Mildew', confidence: 0.71, scientific_name: 'Erysiphales', symptoms: 'White powdery coating on leaf surfaces, leaf curling, stunted growth', treatment: '1. Apply sulfur-based fungicide\n2. Prune affected parts\n3. Increase air circulation\n4. Reduce humidity around plants', prevention: '1. Plant resistant varieties\n2. Ensure adequate spacing\n3. Avoid excess nitrogen\n4. Water at base of plants' },
  { disease_name: 'Root Rot', confidence: 0.65, scientific_name: 'Fusarium spp.', symptoms: 'Wilting despite adequate moisture, brown discolored roots, stunted growth', treatment: '1. Improve drainage immediately\n2. Apply Trichoderma-based biocontrol agent\n3. Reduce watering frequency\n4. Apply fungicide drench if severe', prevention: '1. Ensure well-drained soil\n2. Avoid overwatering\n3. Rotate crops\n4. Use raised beds in wet areas' }
];

exports.loadModel = async () => {
  console.log('[AI Service] Disease prediction model loaded (placeholder mode)');
  return true;
};

exports.predictDisease = async (imageUrl, cropType) => {
  if (!imageUrl) {
    throw new Error('imageUrl is required for prediction');
  }

  const normalizedCrop = (cropType || '').toLowerCase().trim();
  const diseases = diseaseDatabase[normalizedCrop] || defaultDiseases;

  // Simulate slight variation in confidence scores
  const variation = () => (Math.random() - 0.5) * 0.08;
  const primary = diseases[0];
  const primaryConfidence = Math.min(0.99, Math.max(0.6, primary.confidence + variation()));

  const top3 = diseases.slice(0, 3).map((d, i) => ({
    disease_name: d.disease_name,
    confidence: i === 0
      ? parseFloat(primaryConfidence.toFixed(2))
      : parseFloat(Math.max(0.01, d.confidence + variation()).toFixed(2)),
    scientific_name: d.scientific_name
  }));

  // Normalize so they sum to ~1
  const total = top3.reduce((s, d) => s + d.confidence, 0);
  top3.forEach(d => {
    d.confidence = parseFloat((d.confidence / total).toFixed(2));
  });

  return {
    disease_name: primary.disease_name,
    confidence: top3[0].confidence,
    scientific_name: primary.scientific_name,
    symptoms: primary.symptoms,
    treatment: primary.treatment,
    prevention: primary.prevention,
    top3
  };
};
