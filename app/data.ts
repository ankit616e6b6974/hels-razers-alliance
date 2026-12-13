import { z } from "zod";
const short=z.string().trim().min(1).max(70), note=z.string().trim().min(1).max(600);
const media=z.string().regex(/^(?:\/api\/media\/[0-9a-f-]{36}|\/dispatch\/[a-z0-9-]+\.webp)$/);
const player=z.object({id:z.string().min(1).max(80),name:short,score:z.number().int().min(0).max(999999999999),avatar:media.optional(),bio:z.string().max(600).optional(),role:z.string().max(70).optional(),tribute:z.string().max(240).optional()});
const block=z.object({
 id:z.string().uuid(),type:z.enum(["paragraph","heading","steps","checklist","tip","image"]),
 text:z.string().max(3000),image:media.optional()
}).superRefine((b,ctx)=>{if(b.type==="image"?!b.image:!b.text.trim())ctx.addIssue({code:"custom",message:b.type==="image"?"Upload an image":"Enter some text"})});
export type ContentBlock=z.infer<typeof block>;
const guide=z.object({title:short, body:note,icon:z.string().max(16).optional(),cover:media.optional(),blocks:z.array(block).max(40).optional(), art:z.enum(["shelter","squad","scavenge"])});
export type Story=z.infer<typeof guide>;

export const eventSections = ["What to do", "How to do it", "Benefits and rewards"] as const;
const eventDetails: Story[] = [
 {title:"Doom Tyrant Event",body:"Alliance guide for preparing for and participating in Doom Tyrant.",art:"squad"},
 {title:"Zombie Wave Event",body:"Alliance guide for preparing for Zombie Wave and coordinating defenses.",art:"shelter"},
 {title:"State Ruler Event",body:"Alliance guide for coordinating during State Ruler.",art:"squad",cover:"/dispatch/match.webp"},
 {title:"VS Event",body:"Alliance guide for weekly VS objectives, scoring, and rewards.",art:"scavenge",cover:"/dispatch/weekly.webp"},
];
const starterEvents = eventDetails.map((event, index): Story => ({
 ...event,
 blocks: eventSections.map((text, section) => ({
  id: `00000000-0000-4000-8000-${String(index * eventSections.length + section + 1).padStart(12, "0")}`,
  type: "heading",
  text,
 })),
}));
export const banner=z.object({title:short,body:note,image:media.optional()});
export type Banner=z.infer<typeof banner>;
const launchBanners:Banner[]=[{title:"Weekly VS MVP • nanu darling",body:"18,583,058 Alliance Duel points for Hels Razers.",image:"/dispatch/mvp.webp"}];
export const schema=z.object({
 headerImage:media.optional(),
 banners:z.array(banner).max(20).default(launchBanners),
 events:z.array(guide).max(24).default(starterEvents),
 // Keep existing announcement records when saving boards created before Events.
 announcements:z.array(guide).max(24).optional(),
 resetPeriod:z.enum(["AM","PM"]).default("AM"),
 actions:z.string().max(2000).default(""),
 rules:z.string().max(4000).default(""),
 contacts:z.array(z.object({topic:short,name:short,channel:short})).max(30).default([]),
 translations:z.record(z.string().max(12),z.record(z.string().max(4000),z.string().max(4000))).default({}),
 players:z.array(player).max(500),theme:short,brief:note,date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),tasks:z.array(short).max(12), guides:z.array(guide).min(1).max(12),sample:z.boolean()});
export type Board=z.infer<typeof schema>;
export const starterGuides:Story[]=[
{title:"Build your shelter",body:"Open your shelter and inspect a building upgrade. Check the supplies it needs, gather what is missing, then start the upgrade. Reinforce your walls as your base grows.", art:"shelter"},
 {title:"Assemble your squad",body:"Inspect your heroes and read their skills. Pick a lineup for the fight ahead, equip your chosen heroes, and level them as you progress.",art:"squad"},
 {title:"Scavenge for supplies",body:"Check which resources your shelter needs before leaving the walls. Explore an accessible zone, gather supplies, and use them for your next upgrade.",art:"scavenge"}];
export const initial:Board={
  banners:launchBanners,
  events: starterEvents,
  "resetPeriod": "AM",
  "actions": "Before you plunder a truck, check its server tag. Choose Server 6 trucks only this week. Hit the Calamity Lord every day and help Server 5 win the Full Preparedness day.",
  "rules": "",
  "contacts": [],
  "translations": {},
  "theme": "Earn the invasion rights",
  "brief": "Server 6 is our first State Ruler opponent. The state with the most points earns the right to invade and attempt to capture the opposing capital.",
  "date": "2026-12-06",
  "tasks": [
    "Plunder Server 6 trucks only",
    "Hit the Calamity Lord today",
    "Help win the Full Preparedness day"
  ],
  "players": [
    {
      "id": "nanu",
      "name": "nanu darling",
      "score": 18583058,
      "avatar": "/dispatch/nanu.webp",
      "tribute": "nanu darling set the mark. Now we have a number to chase together.",
      "bio": "Weekly VS MVP with 18,583,058 points for Hels Razers."
    },
    {
      "id": "marvel",
      "name": "Marveljesus",
      "score": 15242092
    },
    {
      "id": "tobcat",
      "name": "ToBCaT",
      "score": 11952954,
      "avatar": "/dispatch/tobcat.webp"
    },
    {
      "id": "kenny",
      "name": "KennyC",
      "score": 11530627,
      "avatar": "/dispatch/kenny.webp"
    },
    {
      "id": "nico",
      "name": "RunNicoRun",
      "score": 11459900,
      "avatar": "/dispatch/nico.webp"
    }
  ],
  "sample": false,
  "guides": [
    {
      "title": "Beginner’s guide to Last Human",
      "art": "shelter",
      "icon": "🧭",
      "cover": "/dispatch/beginner.webp",
      "body": "Upgrade your HQ and buildings, then strengthen your heroes. Attack other headquarters in the game to collect resources for your next upgrade.",
      "blocks": [
        {
          "id": "60657226-92b7-4857-8859-b96c32c2c579",
          "type": "heading",
          "text": "Zombies • solo"
        },
        {
          "id": "5c8b2921-09c0-4812-854c-787a0426f201",
          "type": "paragraph",
          "text": "Fight zombies on the world map by yourself. Defeat a zombie at your current level to unlock the next level."
        },
        {
          "id": "8748d483-1e1f-417a-86d5-4da6b737ea7f",
          "type": "heading",
          "text": "Boomers • team rally"
        },
        {
          "id": "ac3c7c34-555b-4e9f-95d9-ecc56d7fe5b7",
          "type": "paragraph",
          "text": "Start or join a rally to take down a Boomer. Your teammates’ tanks join the rally automatically."
        },
        {
          "id": "7ccefec2-1ab8-4926-a997-030a09a7efde",
          "type": "heading",
          "text": "Zombie Wave • weekly alliance defense"
        },
        {
          "id": "e545545e-adb1-407f-9f99-e39f1209fe5d",
          "type": "tip",
          "text": "Before the weekly Zombie Wave, bring your strongest heroes back to your HQ. Keep them there to defend when the waves reach your alliance."
        },
        {
          "id": "48821d01-c651-4cb2-82f5-c3f44d755797",
          "type": "heading",
          "text": "Events to watch"
        },
        {
          "id": "26f858fb-ae65-4908-95bc-fd25d910cf52",
          "type": "paragraph",
          "text": "Look for Zombie Wave, Tyrant, State Ruler, and Alliance Duel in the event calendar. Check the alliance briefing for the current priority."
        }
      ]
    },
    ...starterGuides
  ]
};
