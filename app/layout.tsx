import type {Metadata} from "next";
import {cookies} from "next/headers";
import {languages} from "./language";
import "./globals.css";
export const metadata:Metadata={title:"hels-razers-alliance",description:"Hels Razers member scores, Apocalypse Time, daily instructions, alliance rules and officer contacts."};
export default async function RootLayout({children}:{children:React.ReactNode}){
 const cookie=(await cookies()).get("hels-language")?.value??"en";
 const lang=Object.hasOwn(languages,cookie)?cookie:"en";
 return <html lang={lang} dir={["ar","he","fa","ur"].includes(lang)?"rtl":"ltr"}><body>{children}</body></html>;
}
