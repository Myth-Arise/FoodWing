const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('./cloudinaryConfig');

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'donations',
    allowed_formats: ['jpg', 'png', 'jpeg'],
  },
});

module.exports = storage;
