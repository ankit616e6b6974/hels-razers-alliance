export async function upload(file:File){
 if(file.size>8*1024*1024)throw Error("Choose an image smaller than 8 MB.");
 const r=await fetch("/api/media",{method:"POST",headers:{"Content-Type":file.type||"application/octet-stream"},body:file});
 if(!r.ok)throw Error(r.status===403?"Your session expired. Sign in to upload images.":r.status===503?"Image uploads need an Upstash Blob token on the server.":r.status===502?"Upstash Blob could not save the image. Try again or check the bucket settings.":r.status===415?"Use a PNG, JPEG, WebP or GIF image.":"Image upload failed. Please retry.");
 return ((await r.json()) as {url:string}).url;
}
