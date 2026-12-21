import { NextResponse } from "next/server";
type Commit={html_url:string;commit:{message:string};repository:{full_name:string}};
type Event={created_at:string;repo:{name:string};payload:{pull_request?:{title:string;html_url:string};issue?:{title:string;html_url:string}}};
export async function GET(request:Request){
 const date=new URL(request.url).searchParams.get("date")??"";
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return NextResponse.json([], {status:400});
 const headers={Accept:"application/vnd.github+json","User-Agent":"iship10x"};
 const results=await Promise.allSettled([fetch("https://api.github.com/search/commits?q="+encodeURIComponent("author:apreezofficial author-date:"+date)+"&per_page=100",{headers,next:{revalidate:900}}),fetch("https://api.github.com/users/apreezofficial/events/public?per_page=100",{headers,next:{revalidate:900}})]);
 const items:{title:string;url:string;repo:string}[]=[];let available=0;
 for(let i=0;i<results.length;i++){const r=results[i];if(r.status!=="fulfilled"||!r.value.ok)continue;const data=await r.value.json();available++;
 if(i===0){for(const c of (data.items??[]) as Commit[])items.push({title:c.commit.message.split("\n")[0],url:c.html_url,repo:c.repository.full_name});}
 else{for(const e of data as Event[]){const d=e.payload.pull_request??e.payload.issue;if(d&&e.created_at.startsWith(date))items.push({title:d.title,url:d.html_url,repo:e.repo.name});}}
 }
 return NextResponse.json([...new Map(items.map(i=>[i.url,i])).values()],{status:available?200:503});
}
