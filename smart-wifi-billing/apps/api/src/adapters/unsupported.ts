import type {RouterAdapter,RouterCapabilities} from "./types.js";
const no:RouterCapabilities={createUser:false,authenticateUser:false,disconnectUser:false,disableUser:false,deleteUser:false,setBandwidth:false,setExpiration:false,getActiveSessions:false,getDataUsage:false,getRouterStatus:false};
export class UnsupportedAdapter implements RouterAdapter {
 vendor:string; capabilities=no; constructor(vendor:string){this.vendor=vendor;}
 private unsupported():never{throw new Error(`${this.vendor} adapter is not configured. Use a tested adapter or RADIUS gateway; capability is unavailable.`);}
 async createUser(){this.unsupported()} async authenticateUser(){return this.unsupported()} async disconnectUser(){this.unsupported()} async disableUser(){this.unsupported()} async deleteUser(){this.unsupported()} async setBandwidth(){this.unsupported()} async setExpiration(){this.unsupported()} async getActiveSessions(){return this.unsupported()} async getDataUsage(){return this.unsupported()} async getRouterStatus(){return this.unsupported()}
}
