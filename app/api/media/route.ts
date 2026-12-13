import {getImageBucket, imagePath} from "../../../lib/image-bucket";
import {authorized, isLocalOrigin} from "../session";
export const dynamic="force-dynamic";
const limit=8*1024*1024;
function imageType(b:Uint8Array){
 if([137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v))return "image/png";
 if(b[0]===255&&b[1]===216&&b[2]===255)return "image/jpeg";
 const head=String.fromCharCode(...b.slice(0,12));
 if(head.startsWith("RIFF")&&head.endsWith("WEBP"))return "image/webp";
 if(head.startsWith("GIF89a")||head.startsWith("GIF87a"))return "image/gif";
 return null;
}
export async function POST(req:Request){
 if(!isLocalOrigin(req)||!await authorized(req))return new Response(null,{status:403});
 if(Number(req.headers.get("content-length"))>limit)return new Response(null,{status:413});
 const reader=req.body?.getReader();if(!reader)return new Response(null,{status:400});
 const chunks:ArrayBuffer[]=[];let size=0;
 while(true){const next=await reader.read();if(next.done)break;size+=next.value.byteLength;if(size>limit){await reader.cancel();return new Response(null,{status:413})}chunks.push(new Uint8Array(next.value).buffer)}
 const blob=new Blob(chunks),type=imageType(new Uint8Array(await blob.slice(0,12).arrayBuffer()));
 if(!type)return new Response(null,{status:415});
 const id=crypto.randomUUID();
 try {
  const bucket=getImageBucket();
  if(!bucket)return new Response(null,{status:503});
  await bucket.put(imagePath(id),blob,{contentType:type});
 }catch{
  return new Response(null,{status:502});
 }
 return Response.json({url:"/api/media/"+id},{status:201});
}
