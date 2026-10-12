import { betterAuth } from "better-auth";
import { Pool } from "pg";
import { APIError } from "better-auth/api";

export const auth = betterAuth({
  database: new Pool({
    //using individual properties to bypass the URL parser bc of errors
    host: "aws-0-us-east-1.pooler.supabase.com",
    port: 6543,
    database: "postgres",
    user: "postgres.zwenafccobatlpuyrjhp", 
    password: process.env.DATABASE_PASSWORD,
    ssl: { rejectUnauthorized: false },
  }),
  emailAndPassword: {
    enabled: true,
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (!user.email.endsWith("@ufl.edu")) {
            throw new APIError("BAD_REQUEST", {
              message: "Only @ufl.edu emails are allowed to join GatorDM.",
            });
          }
          return { data: user };
        },
      },
    },
  },
  advanced: {
    database: {
      generateId: false,
    },
  },
});