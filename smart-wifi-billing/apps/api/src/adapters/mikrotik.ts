import type {RouterAdapter,RouterCapabilities} from "./types.js";
/** RouterOS REST adapter. Enable HTTPS REST on the router and restrict its management ACL to this server. */
export class MikroTikAdapter implements RouterAdapter {
 vendor="mikrotik";
 capabilities:RouterCapabilities={createUser:true,authenticateUser:false,disconnectUser:true,disableUser:true,deleteUser:true,setBandwidth:true,setExpiration:false,getActiveSessions:true,getDataUsage:true,getRouterStatus:true};
 private base:string; private auth:string;
 constructor(host:string,user:string,password:string,tls=true){this.base=`${tls?"https":"http"}://${host}/rest`;this.auth="Basic "+Buffer.from(`${user}:${password}`).toString("base64");}
 private async request(path:string,method="GET",body?:unknown){const r=await fetch(this.base+path,{method,headers:{Authorization:this.auth,"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(8000)});if(!r.ok)throw new Error(`RouterOS REST ${method} ${path} failed (${r.status})`);const t=await r.text();return t?JSON.parse(t):null;}
 async createUser(x:{username:string;password:string;expiresAt:Date;downloadKbps?:number|null;uploadKbps?:number|null;deviceLimit:number}){const rate=x.downloadKbps&&x.uploadKbps?`${x.uploadKbps}k/${x.downloadKbps}k`:undefined;await this.request("/ip/hotspot/user","PUT",{name:x.username,password:x.password,profile:"default",...(rate?{"rate-limit":rate}:{})});}
 async authenticateUser(){throw new Error("RouterOS hotspot login is performed by the captive portal/gateway; direct adapter authentication is unsupported");}
 async disconnectUser(username:string){const rows=await this.request("/ip/hotspot/active");for(const row of rows??[])if(row.user===username)await this.request(`/ip/hotspot/active/${encodeURIComponent(row[".id"])}`,"DELETE");}
 async disableUser(username:string){const rows=await this.request("/ip/hotspot/user");for(const row of rows??[])if(row.name===username)await this.request(`/ip/hotspot/user/${encodeURIComponent(row[".id"])}`,"PATCH",{disabled:"yes"});}
 async deleteUser(username:string){const rows=await this.request("/ip/hotspot/user");for(const row of rows??[])if(row.name===username)await this.request(`/ip/hotspot/user/${encodeURIComponent(row[".id"])}`,"DELETE");}
 async setBandwidth(username:string,down:number,up:number){const rows=await this.request("/ip/hotspot/user");for(const row of rows??[])if(row.name===username)await this.request(`/ip/hotspot/user/${encodeURIComponent(row[".id"])}`,"PATCH",{"rate-limit":`${up}k/${down}k`});}
 async setExpiration(){throw new Error("Per-user expiry is enforced by the platform expiry worker, not native RouterOS user expiry");}
 async getActiveSessions(){return await this.request("/ip/hotspot/active");}
 async getDataUsage(username:string){const rows=await this.request("/ip/hotspot/active");const r=(rows??[]).find((x:any)=>x.user===username);return {inputBytes:Number(r?.["bytes-in"]??0),outputBytes:Number(r?.["bytes-out"]??0)};}
 async getRouterStatus(){try{const r=await this.request("/system/resource");return {online:true,details:`RouterOS ${r?.version??"unknown"}`};}catch(e){return {online:false,details:String(e)};}}
}
