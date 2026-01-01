import { getTranslationsCollection } from "./db";
import { type InsertTranslation, type Translation } from "@shared/schema";

export interface IStorage {
  getTranslations(): Promise<Translation[]>;
  createTranslation(translation: InsertTranslation): Promise<Translation>;
  clearTranslations(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getTranslations(): Promise<Translation[]> {
    const collection = await getTranslationsCollection();
    const translations = await collection.find({}).toArray();
    return translations as Translation[];
  }

  async createTranslation(insertTranslation: InsertTranslation): Promise<Translation> {
    const collection = await getTranslationsCollection();
    const result = await collection.insertOne({
      ...insertTranslation,
      createdAt: new Date(),
    });
    
    const createdDocument = await collection.findOne({ _id: result.insertedId });
    return createdDocument as Translation;
  }

  async clearTranslations(): Promise<void> {
    const collection = await getTranslationsCollection();
    await collection.deleteMany({});
  }
}

export const storage = new DatabaseStorage();
