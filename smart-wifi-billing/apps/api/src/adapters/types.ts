export type RouterCapabilities={createUser:boolean;authenticateUser:boolean;disconnectUser:boolean;disableUser:boolean;deleteUser:boolean;setBandwidth:boolean;setExpiration:boolean;getActiveSessions:boolean;getDataUsage:boolean;getRouterStatus:boolean};
export interface RouterAdapter {
 vendor:string; capabilities:RouterCapabilities;
 createUser(input:{username:string;password:string;expiresAt:Date;downloadKbps?:number|null;uploadKbps?:number|null;deviceLimit:number}):Promise<void>;
 authenticateUser(username:string,password:string):Promise<boolean>;
 disconnectUser(username:string):Promise<void>; disableUser(username:string):Promise<void>; deleteUser(username:string):Promise<void>;
 setBandwidth(username:string,downloadKbps:number,uploadKbps:number):Promise<void>; setExpiration(username:string,expiresAt:Date):Promise<void>;
 getActiveSessions():Promise<unknown[]>; getDataUsage(username:string):Promise<{inputBytes:number;outputBytes:number}>; getRouterStatus():Promise<{online:boolean;details?:string}>;
}
