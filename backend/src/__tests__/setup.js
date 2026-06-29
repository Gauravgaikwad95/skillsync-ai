// Set test environment variables before any module loads
process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test_access_secret_at_least_32_chars_long';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_at_least_32_chars_long';
process.env.JWT_ACCESS_EXPIRES = '15m';
process.env.JWT_REFRESH_EXPIRES = '7d';
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/skillsync_test';
process.env.REDIS_URL = '';  // disable Redis in tests
process.env.GEMINI_API_KEY = 'dummy_key_for_testing';
process.env.CLOUDINARY_CLOUD_NAME = 'dummy';
process.env.CLOUDINARY_API_KEY = 'dummy';
process.env.CLOUDINARY_API_SECRET = 'dummy';
process.env.PORT = '5001';
process.env.CLIENT_URL = 'http://localhost:5173';
