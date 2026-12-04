import {createHmac,timingSafeEqual} from "node:crypto";import {prisma} from "../db.js";import {provisionPaidOrder} from "./provisioning.js";
export function verifyWebhook(rawBody:Buffer,signature:string|undefined,secret:string){if(!signature)return false;const expected=createHmac("sha256",secret).update(rawBody).digest();let supplied:Buffer;try{supplied=Buffer.from(signature,"hex");}catch{return false;}return supplied.length===expected.length&&timingSafeEqual(supplied,expected);}
/** Provider-specific adapters should normalize events into this contract after authenticating the provider signature. */
export async function applyVerifiedPayment(event:{providerReference:string;amountTzs:number;currency:string;success:boolean;raw:unknown}){
 return prisma.$transaction(async tx=>{
  const p=await tx.payment.findUnique({where:{providerReference:event.providerReference}});if(!p)throw new Error("Unknown payment reference");
  if(p.status==="SUCCESS")return {duplicate:true,paymentId:p.id};
  if(p.amountTzs!==event.amountTzs||p.currency!==event.currency)throw new Error("Payment amount or currency mismatch");
  if(!event.success){await tx.payment.update({where:{id:p.id},data:{status:"FAILED",rawEvent:event.raw as any}});return {duplicate:false,paymentId:p.id};}
  await tx.payment.update({where:{id:p.id},data:{status:"SUCCESS",verifiedAt:new Date(),rawEvent:event.raw as any}});
  return {duplicate:false,paymentId:p.id};
 }).then(async result=>{if(!result.duplicate){const issued=await provisionPaidOrder(result.paymentId);return {...result,issued};}return result;});
}
