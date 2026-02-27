const sharp = require('sharp');

// Cloudinary integration — uses SDK if credentials are configured,
// otherwise falls back to a placeholder URL for demo/development.

let cloudinary = null;

try {
  const cloudinaryModule = require('cloudinary');
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;

  if (CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET) {
    cloudinary = cloudinaryModule.v2;
    cloudinary.config({
      cloud_name: CLOUDINARY_CLOUD_NAME,
      api_key: CLOUDINARY_API_KEY,
      api_secret: CLOUDINARY_API_SECRET
    });
    console.log('[Image Service] Cloudinary configured successfully');
  } else {
    console.log('[Image Service] Cloudinary credentials not set — using placeholder URLs');
  }
} catch (err) {
  console.log('[Image Service] Cloudinary SDK not installed — using placeholder URLs');
}

const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'murimi/crops', resource_type: 'image' },
      (error, result) => {
        if (error) reject(error);
        else resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
};

exports.processAndUpload = async (file) => {
  if (!file) {
    throw new Error('No image file provided');
  }

  // Process image: resize and compress
  const buffer = await sharp(file.buffer)
    .resize(512, 512, { fit: 'inside' })
    .jpeg({ quality: 80 })
    .toBuffer();

  let secureUrl;

  if (cloudinary) {
    // Real Cloudinary upload
    secureUrl = await uploadToCloudinary(buffer);
  } else {
    // Placeholder URL for demo
    secureUrl = `https://via.placeholder.com/512x512.jpg?text=Crop+Scan+${Date.now()}`;
  }

  return {
    secureUrl,
    size: buffer.length
  };
};
