import {Router} from "express";import {verifyWebhook,applyVerifiedPayment} from "../services/payments.js";
export const webhookRouter=Router();
webhookRouter.post("/:provider",async(req,res)=>{const secret=process.env.PAYMENT_WEBHOOK_SECRET;if(!secret)return res.status(503).json({error:"Payment provider is not configured"});const signature=req.header("x-provider-signature");if(!verifyWebhook(req.body as Buffer,signature,secret))return res.status(401).json({error:"Invalid webhook signature"});let event:any;try{event=JSON.parse((req.body as Buffer).toString("utf8"));}catch{return res.status(400).json({error:"Invalid event body"});}
 // Provider-specific adapters MUST normalize and authenticate provider events before this point.
 try{const result=await applyVerifiedPayment({providerReference:String(event.reference),amountTzs:Number(event.amount),currency:String(event.currency),success:event.status==="SUCCESS",raw:event});res.json({received:true,...result});}catch(e){res.status(400).json({error:e instanceof Error?e.message:"Webhook processing failed"});}
});
