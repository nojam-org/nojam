import { Schema, model, type InferSchemaType } from "mongoose";

export const USER_ROLES = ["user", "pa_operator", "admin"] as const;
export const AUTH_PROVIDERS = ["local", "google", "spid", "cie"] as const;

const userSchema = new Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    birthDate: { type: Date, required: false },
    phone: { type: String, required: false, trim: true },
    role: { type: String, enum: USER_ROLES, default: "user", required: true },
    verified: { type: Boolean, default: false, required: true },
    provider: { type: String, enum: AUTH_PROVIDERS, default: "local", required: true },
    providerUserId: { type: String, required: false },
    passwordHash: { type: String, required: false, select: false },
    emailVerificationTokenHash: { type: String, required: false, select: false },
    emailVerificationExpiresAt: { type: Date, required: false, select: false },
    passwordResetTokenHash: { type: String, required: false, select: false },
    passwordResetExpiresAt: { type: Date, required: false, select: false },
    reputationScore: { type: Number, default: 100, required: true },
    badges: [{ name: { type: String, required: true }, unlockedAt: { type: Date, default: Date.now } }],
  },
  { timestamps: true },
);

userSchema.index({ provider: 1, providerUserId: 1 }, { sparse: true });

export type UserDocument = InferSchemaType<typeof userSchema>;

export const User = model("User", userSchema);
