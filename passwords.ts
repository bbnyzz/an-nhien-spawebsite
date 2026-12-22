import {load,save} from './server/persistence'
type Pair=[string,string]
const codes=load<Record<string,Pair>>('credentials',{
  "admin-80": [
    "86072dd712a922623d762daf3c194810",
    "cbf0af6a871482f4590dc82707727502a222bb30e44ea89a1bd568e8ff871780"
  ],
  "staff-40": [
    "9ceb817eee9d472531e1cf8cc4278b60",
    "2b3d573c2dc8df97e9ec645e9174b2299120662d03e65e91a419579c23b6ebae"
  ],
  "customer-0": [
    "c94311897ab323bbe8db6a43b4cac467",
    "d749a0170326bb825f7aece424d54c07674e5aa7f238efc25b1e262553ed697c"
  ],
  "customer-1": [
    "8e51f780e3e3a5d4c4a627c1643fadaa",
    "e00aabc92bedc89f1355e017834fd7f51148efffa4bb4cdd4d21b99027506205"
  ]
})
async function derive(password:string,salt:string){
 const encoder=new TextEncoder()
 const key=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits'])
 const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt:encoder.encode(salt),iterations:210000,hash:'SHA-256'},key,256)
 return Array.from(new Uint8Array(bits),n=>n.toString(16).padStart(2,'0')).join('')
}
export async function matches(id:string,password:string){
 const pair=codes[id]
 return !!pair && !!password && await derive(password,pair[0])===pair[1]
}
export async function changePassword(id:string,password:string){
 const salt=crypto.randomUUID()
 codes[id]=[salt,await derive(password,salt)]
 save('credentials',codes)
}
