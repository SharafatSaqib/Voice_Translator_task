export const mongodbConfig = {
  uri: process.env.MONGODB_URI || "mongodb://localhost:27017",
  database: "voice_translate",
  collections: {
    translations: "translations",
  },
};
