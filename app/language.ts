import {starterGuides,type Board} from "./data";
import asia from "./locales/asia.json";
import europe from "./locales/europe.json";
import south from "./locales/south.json";
import more from "./locales/more.json";
const packs:Record<string,Record<string,string>>={...asia,...europe,...south,...more};
const names:Record<string,string>={ar:"العربية",az:"Azərbaycanca",bg:"Български",bn:"বাংলা",cs:"Čeština",da:"Dansk",de:"Deutsch",el:"Ελληνικά",fa:"فارسی",fi:"Suomi",fil:"Filipino",he:"עברית",hr:"Hrvatski",hu:"Magyar",id:"Bahasa Indonesia",it:"Italiano",ja:"日本語",kk:"Қазақша",ko:"한국어",mr:"मराठी",ms:"Bahasa Melayu",nl:"Nederlands",no:"Norsk",pl:"Polski",ro:"Română",ru:"Русский",sk:"Slovenčina",sr:"Српски",sv:"Svenska",sw:"Kiswahili",ta:"தமிழ்",te:"తెలుగు",th:"ไทย",tr:"Türkçe",uk:"Українська",ur:"اردو",uz:"O‘zbekcha",vi:"Tiếng Việt","zh-CN":"简体中文","zh-TW":"繁體中文"};
const nativeName=(code:string)=>names[code]??code;
const options=Object.keys(packs).map(code=>[code,nativeName(code)]).sort((a,b)=>a[1].localeCompare(b[1],"en"));
export const languages:Record<string,string>={en:"English",hi:"हिन्दी",es:"Español",fr:"Français",pt:"Português",...Object.fromEntries(options)};
const codes=["hi","es","fr","pt"];
const phrases=`VS Top Performer|शीर्ष VS खिलाड़ी|Mejores jugadores VS|Meilleurs joueurs VS|Melhores jogadores VS
Week|सप्ताह|Semana|Semaine|Semana
Player profile|खिलाड़ी प्रोफ़ाइल|Perfil del jugador|Profil du joueur|Perfil do jogador
Weekly VS points|साप्ताहिक VS अंक|Puntos VS semanales|Points VS de la semaine|Pontos VS semanais
Listed VS points|सूची के कुल VS अंक|Total VS de la lista|Total VS des membres affichés|Total de pontos VS na lista
Events|इवेंट|Eventos|Événements|Eventos
Apocalypse Time|अपोकलिप्स समय|Hora del apocalipsis|Heure de l’apocalypse|Hora do apocalipse
Overview|अवलोकन|Resumen|Aperçu|Visão geral
Members|सदस्य|Miembros|Membres|Membros
Field guide|खेल मार्गदर्शिका|Guía de campo|Guide de terrain|Guia de campo
Admin portal|व्यवस्थापक पोर्टल|Administración|Administration|Administração
Alliance HQ|गठबंधन मुख्यालय|Sede de la alianza|QG de l’alliance|Sede da aliança
Alliance overview|गठबंधन का अवलोकन|Resumen de la alianza|Aperçu de l’alliance|Visão geral da aliança
Hels Razers members|Hels Razers के सदस्य|Miembros de Hels Razers|Membres de Hels Razers|Membros da Hels Razers
Server 5|सर्वर 5|Servidor 5|Serveur 5|Servidor 5
Apocalypse reset|अपोकलिप्स रीसेट|Reinicio del apocalipsis|Réinitialisation de l’apocalypse|Reinício do apocalipse
New game day|नया खेल दिवस|Nuevo día del juego|Nouvelle journée de jeu|Novo dia de jogo
Today’s theme|आज की थीम|Tema de hoy|Thème du jour|Tema de hoje
What to do today|आज क्या करें|Qué hacer hoy|Que faire aujourd’hui|O que fazer hoje
Daily objectives|आज के लक्ष्य|Objetivos diarios|Objectifs du jour|Objetivos diários
Alliance rules|गठबंधन के नियम|Reglas de la alianza|Règles de l’alliance|Regras da aliança
Who to contact|किससे संपर्क करें|A quién contactar|Qui contacter|Quem contatar
Daily instructions will appear here.|आज के निर्देश यहाँ दिखेंगे।|Aquí aparecerán las instrucciones del día.|Les consignes du jour apparaîtront ici.|As instruções do dia aparecerão aqui.
Alliance rules will appear here.|गठबंधन के नियम यहाँ दिखेंगे।|Aquí aparecerán las reglas de la alianza.|Les règles de l’alliance apparaîtront ici.|As regras da aliança aparecerão aqui.
Officer contacts will appear here.|अधिकारियों के संपर्क यहाँ दिखेंगे।|Aquí aparecerán los contactos de los oficiales.|Les coordonnées des officiers apparaîtront ici.|Os contatos dos oficiais aparecerão aqui.
Objective|लक्ष्य|Objetivo|Objectif|Objetivo
tasks|कार्य|tareas|tâches|tarefas
Alliance roster|कुल सदस्य|Plantilla de la alianza|Effectif de l’alliance|Membros da aliança
Alliance score|गठबंधन का स्कोर|Puntos de la alianza|Score de l’alliance|Pontos da aliança
Top performer|सर्वोच्च स्कोर|Mejor jugador|Meilleur score|Destaque
players|खिलाड़ी|jugadores|joueurs|jogadores
pts|अंक|pts|pts|pts
tied|बराबरी पर|empatados|ex æquo|empatados
Member scores|सदस्यों के स्कोर|Puntos de los miembros|Scores des membres|Pontos dos membros
Search members|सदस्य खोजें|Buscar miembros|Rechercher un membre|Buscar membros
Player|खिलाड़ी|Jugador|Joueur|Jogador
Score|स्कोर|Puntos|Score|Pontos
Sample roster|उदाहरण सूची|Plantilla de ejemplo|Effectif fictif|Lista de exemplo
No matching members|कोई सदस्य नहीं मिला|Sin resultados|Aucun membre trouvé|Nenhum membro encontrado
No objectives posted.|कोई लक्ष्य प्रकाशित नहीं हुआ।|No hay objetivos publicados.|Aucun objectif publié.|Nenhum objetivo publicado.
Survivor field guide|सर्वाइवर मार्गदर्शिका|Guía de supervivencia|Guide de survie|Guia de sobrevivência
Open guide|गाइड खोलें|Abrir guía|Ouvrir le guide|Abrir guia
Gameplay reference|खेल संदर्भ|Referencia del juego|Référence du jeu|Referência do jogo
Got it|समझ गया|Entendido|Compris|Entendi
Fortify the frontline|मोर्चा मज़बूत करें|Refuerza el frente|Fortifiez le front|Fortaleça a linha de frente
Rebuild the walls, stockpile supplies, and get your shelter ready for the next wave.|दीवारें बनाएँ, सामान जुटाएँ और अगली लहर के लिए अपना आश्रय तैयार करें।|Reconstruye los muros, reúne suministros y prepara tu refugio para la próxima oleada.|Rebâtissez les murs, stockez des provisions et préparez votre abri pour la prochaine vague.|Reconstrua as muralhas, acumule suprimentos e prepare seu abrigo para a próxima onda.
Upgrade a shelter building|आश्रय की एक इमारत अपग्रेड करें|Mejora un edificio del refugio|Améliorez un bâtiment de l’abri|Melhore uma construção do abrigo
Gather resources in the wasteland|बंजर भूमि में संसाधन इकट्ठा करें|Reúne recursos en el páramo|Récoltez des ressources dans les terres désolées|Colete recursos no deserto
Coordinate defenses with your alliance|गठबंधन के साथ रक्षा की योजना बनाएँ|Coordina la defensa con tu alianza|Coordonnez la défense avec votre alliance|Coordene a defesa com sua aliança
Build your shelter|आश्रय बनाएँ|Construye tu refugio|Construisez votre abri|Construa seu abrigo
Assemble your squad|अपनी टीम बनाएँ|Forma tu escuadrón|Formez votre escouade|Monte seu esquadrão
Scavenge for supplies|सामान की तलाश करें|Busca suministros|Cherchez des provisions|Procure suprimentos`;
const dict=new Map(phrases.split("\n").map(row=>{const [key,...values]=row.split("|");return [key,values]}));
const guides=[
 ["आश्रय खोलकर इमारत के अपग्रेड की ज़रूरतें देखें। कम पड़ता सामान जुटाकर अपग्रेड शुरू करें। बेस बढ़ने पर दीवारें मज़बूत करें।","Revisa una mejora en tu refugio, reúne los materiales que falten e inicia la obra. Refuerza los muros a medida que crece tu base.","Examinez une amélioration dans votre abri. Rassemblez les matériaux manquants et lancez les travaux. Renforcez les murs à mesure que la base grandit.","Confira uma melhoria no abrigo, reúna os materiais que faltam e inicie a obra. Reforce as muralhas conforme a base cresce."],
 ["हीरो की क्षमताएँ देखें। अगली लड़ाई के लिए टीम चुनें, उन्हें उपकरण दें और उनका स्तर बढ़ाएँ।","Revisa las habilidades de tus héroes. Elige una formación para la próxima batalla, equípala y sube de nivel a tus héroes.","Étudiez les compétences de vos héros. Choisissez une formation pour le prochain combat, équipez vos héros et améliorez leur niveau.","Veja as habilidades dos heróis. Escolha uma formação para a próxima luta, equipe seus heróis e aumente o nível deles."],
 ["बाहर निकलने से पहले आश्रय की ज़रूरतें देखें। सुलभ क्षेत्र खोजें, सामान जुटाएँ और अगले अपग्रेड में लगाएँ।","Comprueba qué necesita tu refugio antes de salir. Explora una zona accesible y reúne suministros para la próxima mejora.","Vérifiez les besoins de votre abri avant de sortir. Explorez une zone accessible et récoltez des provisions pour la prochaine amélioration.","Confira as necessidades do abrigo antes de sair. Explore uma zona acessível e reúna suprimentos para a próxima melhoria."]
];
dict.set("Check which supplies your next shelter upgrade needs. Gather the missing materials, then coordinate the upgrade with your alliance.",["अपने अगले आश्रय अपग्रेड के लिए ज़रूरी सामान देखें। कमी पूरी करें, फिर गठबंधन के साथ अपग्रेड का समय तय करें।","Revisa qué necesita tu próxima mejora del refugio. Reúne los materiales que falten y coordina la mejora con la alianza.","Vérifiez les besoins de votre prochaine amélioration. Rassemblez les ressources manquantes, puis coordonnez les travaux avec votre alliance.","Confira os materiais necessários para a próxima melhoria do abrigo. Reúna o que falta e coordene a melhoria com a aliança."]);
starterGuides.forEach((g,i)=>dict.set(g.body,guides[i]));
export function translate(source:string,lang:string,custom:Board["translations"]={}){
 if(lang==="en")return source;
 const entry=custom?.[lang]?.[source];
 return (typeof entry==="string"&&entry.trim())||(Object.hasOwn(packs[lang]??{},source)?packs[lang][source]:undefined)||dict.get(source)?.[codes.indexOf(lang)]||source;
}
