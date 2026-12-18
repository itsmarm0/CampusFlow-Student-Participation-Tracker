const fs=require("node:fs"),path=require("node:path");
const Core=require("../apps-script/Core.gs");
const events=[
 ["EVT-001","Welcome & orientation","2027-01-12","Orientation"],
 ["EVT-002","Résumé workshop","2027-01-19","Career"],
 ["EVT-003","Mentorship launch","2027-01-26","Mentorship"],
 ["EVT-004","Networking session","2027-02-02","Career"],
 ["EVT-005","Entrepreneurship spotlight","2027-02-09","Enterprise"],
 ["EVT-006","Community connections","2027-02-16","Community"]
];
const ts=(day)=>day+"T15:00:00Z";
const registrations=Array.from({length:24},(_,i)=>["R-"+String(i+1).padStart(3,"0"),ts("2027-01-08"),"STU-"+String(i+1).padStart(4,"0"),i%3===0?"College of the North Atlantic":"Memorial University","Yes","Google Forms"]);
registrations.push(["R-025",ts("2027-01-09")," stu-0003 ","Memorial University","Yes","Manual"],["R-026",ts("2027-01-09"),"STU-0004","Memorial University","Yes","Google Forms"],["R-027",ts("2027-01-09"),"STU-0025","Other","No","Google Forms"],["R-028",ts("2027-01-09"),"bad-id","Other","Yes","Manual"]);
const groups=[
 [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16],
 [1,2,3,4,5,6,8,9,10,12,13,17,18,19],
 [1,2,3,5,6,7,9,11,13,14,15,18,20],
 [2,4,6,8,10,12,14,15,16,18,19,21],
 [1,3,5,7,9,11,13,17,20,22],
 [2,4,6,8,10,12,14,16,18,21,22]
];
let n=1;const attendance=[];
groups.forEach((g,i)=>g.forEach((student,j)=>attendance.push(["A-"+String(n++).padStart(3,"0"),ts(events[i][2]),"STU-"+String(student).padStart(4,"0"),events[i][0],"Attended",["Google Forms","Zoom","Eventbrite"][j%3]])));
attendance.push(["A-"+n++,ts("2027-01-12"),"stu-0001","EVT-001","Attended","Zoom"],
 ["A-"+n++,ts("2027-01-19"),"STU-0008","EVT-002","Attended","Eventbrite"],
 ["A-"+n++,ts("2027-01-26"),"STU-9999","EVT-003","Attended","Zoom"],
 ["A-"+n++,ts("2027-02-02"),"STU-0002","EVT-999","Attended","Manual"],
 ["A-"+n++,ts("2027-02-09"),"STU-0023","EVT-005","Registered","Eventbrite"],
 ["A-"+n++,ts("2027-02-09"),"STU-0024","EVT-005","No show","Manual"]);
const comments=[
 ["EVT-001",5,"The welcome session made it easier to understand the program."],
 ["EVT-001",4,"A short checklist after orientation would help."],
 ["EVT-002",5,"The résumé examples were practical and easy to follow."],
 ["EVT-002",4,"More time for individual résumé feedback would be useful."],
 ["EVT-003",5,"The mentor introduction was welcoming."],
 ["EVT-003",4,"It would help to receive the session agenda in advance."],
 ["EVT-004",5,"Networking practice gave me more confidence approaching people."],
 ["EVT-004",3,"A smaller group would make networking easier."],
 ["EVT-005",4,"The entrepreneurship examples were helpful, but more local resources would be useful."],
 ["EVT-006",5,"The community activities helped me learn about local opportunities."],
 ["EVT-006",4,"A recap with links after the session would be helpful."],
 ["EVT-006",3,"I would prefer more evening sessions."],
 ["EVT-006",4,"Please review this response before sharing it."]
];
const feedback=comments.map((c,i)=>["F-"+String(i+1).padStart(3,"0"),ts(events.find(e=>e[0]===c[0])[2]),c[0],c[1],c[2],i===12?"":c[2],i===12?"Pending":"Approved"]);
const data={events,registrations,attendance,feedback};
const result=Core.reconcile(registrations,attendance,events,feedback),prompt=Core.buildPrompt(result.feedback);
const base=path.resolve(__dirname,"..");
fs.writeFileSync(path.join(base,"data","demo.json"),JSON.stringify(data,null,2)+"\n");
fs.writeFileSync(path.join(base,"examples","results.json"),JSON.stringify(result.summary,null,2)+"\n");
fs.writeFileSync(path.join(base,"examples","feedback_prompt.txt"),prompt.prompt+"\n");
fs.writeFileSync(path.join(base,"examples","approved_excerpts.json"),JSON.stringify(prompt.samples,null,2)+"\n");
fs.writeFileSync(path.join(base,"apps-script","DemoData.gs"),"const DEMO_DATA = "+JSON.stringify(data,null,2)+";\n");
const csv=r=>r.map(x=>'"'+String(x??"").replaceAll('"','""')+'"').join(",");
for(const [name,rows] of Object.entries({Registration:registrations,Attendance:attendance,Events:events,Feedback:feedback})){
 fs.writeFileSync(path.join(base,"data",name.toLowerCase()+".csv"),[Core.headers[name],...rows].map(csv).join("\n")+"\n");
}
console.log(result.summary,prompt.allowed,prompt.omitted);
