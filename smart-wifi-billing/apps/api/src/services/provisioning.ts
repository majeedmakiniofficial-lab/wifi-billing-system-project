import {prisma} from "../db.js";import {randomUUID} from "node:crypto";import {generateWifiPassword,hashPassword,encryptSecret} from "../security.js";
/** Called only from the verified-payment transaction. Never call from a client request. */
export async function provisionPaidOrder(paymentId:string){
 const payment=await prisma.payment.findUnique({where:{id:paymentId},include:{customer:true}});if(!payment||payment.status!=="SUCCESS")throw new Error("Payment is not verified successful");
 const existing=await prisma.packageSubscription.findFirst({where:{paymentId},include:{package:true,customer:true}});if(!existing)throw new Error("Paid subscription record missing");
 const already=await prisma.wifiAccount.findFirst({where:{customerId:payment.customerId,status:"ACTIVE",expiresAt:{gt:new Date()}}});
 const secret=generateWifiPassword();const internalUsername=`acct_${randomUUID().replaceAll("-","")}`;const expiryBase=already?.expiresAt&&already.expiresAt>new Date()?already.expiresAt:new Date();const expiresAt=new Date(expiryBase.getTime()+existing.package.durationSeconds*1000);
 const account=await prisma.wifiAccount.create({data:{customerId:payment.customerId,internalUsername,passwordHash:await hashPassword(secret),passwordCiphertext:encryptSecret(secret),status:"ACTIVE",deviceLimit:existing.package.deviceLimit,expiresAt}});
 await prisma.packageSubscription.update({where:{id:existing.id},data:{accountId:account.id,status:"ACTIVE",startsAt:expiryBase,expiresAt}});
 return {accountId:account.id,password:secret,expiresAt,packageName:existing.package.name,phone:payment.customer.phone};
}
