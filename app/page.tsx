import {cookies} from "next/headers";
import Dashboard from "./dashboard";
export const dynamic="force-dynamic";
export default async function Home(){
 const jar=await cookies();
 return <Dashboard initialLanguage={jar.get("hels-language")?.value??"en"}/>;
}
