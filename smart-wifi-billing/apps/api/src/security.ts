import { randomBytes, createHash, createCipheriv, createDecipheriv } from "node:crypto";
import bcrypt from "bcryptjs";
const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function generateWifiPassword(length=12) {
  if (length < 10 || length > 32) throw new Error("Password length must be 10–32 characters");
  const bytes=randomBytes(length); let out="";
  for (const b of bytes) out += alphabet[b % alphabet.length];
  return out;
}
export const hashPassword=(value:string)=>bcrypt.hash(value,12);
export const verifyPassword=(value:string,hash:string)=>bcrypt.compare(value,hash);
function key(){const raw=process.env.APP_ENCRYPTION_KEY;if(!raw)throw new Error("APP_ENCRYPTION_KEY is required");const k=Buffer.from(raw,"base64");if(k.length!==32)throw new Error("APP_ENCRYPTION_KEY must decode to 32 bytes");return k;}
export function encryptSecret(plain:string){const iv=randomBytes(12);const cipher=createCipheriv("aes-256-gcm",key(),iv);const data=Buffer.concat([cipher.update(plain,"utf8"),cipher.final()]);return [iv.toString("base64"),cipher.getAuthTag().toString("base64"),data.toString("base64")].join(".");}
export function decryptSecret(blob:string){const [iv,tag,data]=blob.split(".");const decipher=createDecipheriv("aes-256-gcm",key(),Buffer.from(iv,"base64"));decipher.setAuthTag(Buffer.from(tag,"base64"));return Buffer.concat([decipher.update(Buffer.from(data,"base64")),decipher.final()]).toString("utf8");}
export const fingerprint=(value:string)=>createHash("sha256").update(value).digest("hex");
