import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

// Vercel-এর মতো serverless পরিবেশে একই connection বারবার ব্যবহারের জন্য global-এ রাখা হয়
const globalForMongo = globalThis as unknown as { _bechedawMongo?: MongoClient };

const client =
  globalForMongo._bechedawMongo ??
  new MongoClient(process.env.MONGODB_URI as string, {
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 10000,
  });

globalForMongo._bechedawMongo = client;

const db = client.db(process.env.DB_NAME || "bechedaw");

export const auth = betterAuth({
  // client না দিলে transaction ব্যবহার হয় না; এতে connection বন্ধ হওয়ার সমস্যা আসে না
  database: mongodbAdapter(db),
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },

  user: {
    modelName: "users",
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "user", input: true },
      sellerStatus: { type: "string", required: false, input: false },
      phone: { type: "string", required: false },
      address: { type: "string", required: false },
      businessName: { type: "string", required: false },
      businessDescription: { type: "string", required: false },
      isBanned: { type: "boolean", required: false, defaultValue: false, input: false },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // নিরাপত্তা: কেউ admin হয়ে register করতে পারবে না
          // asdf
          const wantsToSell = (user as { role?: string }).role === "seller";
          return {
            data: {
              ...user,
              role: wantsToSell ? "seller" : "user",
              sellerStatus: wantsToSell ? "pending" : undefined,
              isBanned: false,
            },
          };
        },
      },
    },
  },

  plugins: [jwt()],
});
