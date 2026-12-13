import {BlobError} from "@upstash/blob";
import {getSqlite} from "../../../../db";
import {getImageBucket, imagePath} from "../../../../lib/image-bucket";

export const dynamic="force-dynamic";
const imageTypes = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);

function imageResponse(body: BodyInit, contentType: string) {
 return new Response(body,{headers:{
  "Content-Type":contentType,
  "Cache-Control":"public, max-age=31536000, immutable",
  "X-Content-Type-Options":"nosniff",
 }});
}

export async function GET(request:Request){
 const id=new URL(request.url).pathname.split("/").pop();
 if(!id||!/^([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/.test(id))return new Response(null,{status:404});
 const object=getSqlite().prepare("SELECT content_type, body FROM media WHERE id = ?").get(id);
 if(object)return imageResponse(Buffer.from(object.body as Uint8Array),object.content_type as string);

 try {
  const bucket=getImageBucket();
  if(!bucket)return new Response(null,{status:503});
  const image=await bucket.get(imagePath(id));
  if(!imageTypes.has(image.contentType)){
   await image.body.cancel();
   return new Response(null,{status:404});
  }
  return imageResponse(image.body,image.contentType);
 }catch(error){
  return new Response(null,{status:BlobError.is(error)&&error.code==="not_found"?404:502});
 }
}
