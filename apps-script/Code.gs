/** CampusFlow — bound Google Sheets script. Run setupForms as the workbook owner. */
const RAW_TABS = ["Registration","Attendance","Events","Feedback"];
const FORM_SPECS = {
  Registration: "CampusFlow | Registration (fictional demo)",
  Attendance: "CampusFlow | Attendance (fictional demo)",
  Feedback: "CampusFlow | Feedback (fictional demo)"
};
function onOpen() {
  SpreadsheetApp.getUi().createMenu("CampusFlow")
    .addItem("Set up private demo forms","setupForms")
    .addItem("Sync all form responses","syncFormResponses")
    .addItem("Refresh tracker and dashboard","refreshTracker")
    .addItem("Update form event choices","updateEventChoices").addToUi();
}
function book_() {
  const id = PropertiesService.getScriptProperties().getProperty("TRACKER_ID");
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}
function locked_(fn) {
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try { return fn(); } finally { lock.releaseLock(); }
}
function sheet_(name,headers) {
  const ss=book_(), sh=ss.getSheetByName(name)||ss.insertSheet(name);
  sh.getRange(5,2,1,headers.length).setValues([headers]).setFontWeight("bold");
  sh.setFrozenRows(5); return sh;
}
function raw_(name) {
  const sh=sheet_(name,TrackerCore.headers[name]);
  if(sh.getLastRow()<6)return [];
  return sh.getRange(6,2,sh.getLastRow()-5,TrackerCore.headers[name].length).getValues()
    .map(row=>row.map((v,i)=>v instanceof Date ? (name==="Events"&&i===2?v.toISOString().slice(0,10):v.toISOString()):v));
}
function write_(name, rows, headers) {
  const sh=sheet_(name,headers), count=sh.getLastRow()-5;
  if(count>0)sh.getRange(6,2,count,headers.length).clearContent();
  if(rows.length){
    if(sh.getMaxRows()<rows.length+5)sh.insertRowsAfter(sh.getMaxRows(),rows.length+5-sh.getMaxRows());
    sh.getRange(6,2,rows.length,headers.length).setValues(rows.map(r=>r.map(TrackerCore.safeText)));
  }
  return sh;
}
function compute_() {
  return TrackerCore.reconcile(...RAW_TABS.map(raw_));
}
function refreshTracker(){return locked_(refresh_);}
function refresh_() {
  const result=compute_(), prompt=TrackerCore.buildPrompt(result.feedback);
  const tables={Participants:result.participants,Visits:result.visits,Exceptions:result.exceptions,
    "Event Metrics":result.eventMetrics.map(r=>[...r,""]),"Email Queue":result.queue,
    "AI Review":[["Approved excerpts",prompt.allowed],["Omitted / pending",prompt.omitted],["Valid feedback",result.summary.feedback],
      ["Mean rating",result.summary.averageRating===null?"":result.summary.averageRating],["Review status","Draft only — staff verification required"],
      ["Prompt access","Copy the full prompt in the next row via the formula bar"],["Prompt",prompt.prompt],...prompt.samples.map(x=>[x.ref,x.excerpt])]};
  Object.entries(tables).forEach(([n,r])=>write_(n,r,TrackerCore.headers[n]));
  const em=book_().getSheetByName("Event Metrics");
  if(result.eventMetrics.length)em.getRange(6,5,result.eventMetrics.length,1)
    .setFormulas(result.eventMetrics.map((_,i)=>['=IFERROR(D'+(i+6)+'/COUNTA(Participants!B6:B),0)'])).setNumberFormat("0.0%");
  const dash=book_().getSheetByName("Dashboard")||book_().insertSheet("Dashboard");
  const labels=["Registered participants","Reached at least once","Total attendance visits","Events in catalogue","Duplicates / conflicts","All exceptions","Valid feedback","Average rating (out of 5)","Check-in drafts","Participation coverage"];
  const formulas=['=COUNTA(Participants!B6:B)','=COUNTIF(Participants!F6:F,">0")','=COUNTA(Visits!B6:B)',
    "=COUNTA('Event Metrics'!B6:B)",'=COUNTIF(Exceptions!D6:D,"DUPLICATE*")+COUNTIF(Exceptions!D6:D,"CONFLICTING_REGISTRATION")',
    '=COUNTA(Exceptions!B6:B)',"='AI Review'!C8","=IF('AI Review'!C8=0,\"\",'AI Review'!C9)",
    "=COUNTA('Email Queue'!B6:B)","=IFERROR(C9/C8,0)"];
  dash.getRange(7,2,1,2).setValues([["Metric","Value"]]);
  dash.getRange(8,2,labels.length,1).setValues(labels.map(x=>[x]));
  dash.getRange(8,3,formulas.length,1).setFormulas(formulas);
  dash.getRange("C15").setNumberFormat("0.00"); dash.getRange("C17").setNumberFormat("0.0%");
  dash.getRange(7,5,1,3).setValues([["Event","Attendees","Cohort share"]]);
  if(dash.getLastRow()>7)dash.getRange(8,5,dash.getLastRow()-7,3).clearContent();
  if(result.eventMetrics.length){
    if(dash.getMaxRows()<7+result.eventMetrics.length)dash.insertRowsAfter(dash.getMaxRows(),7+result.eventMetrics.length-dash.getMaxRows());
    dash.getRange(8,5,result.eventMetrics.length,3).setFormulas(result.eventMetrics.map((_,i)=>["='Event Metrics'!C"+(6+i),"='Event Metrics'!D"+(6+i),"='Event Metrics'!E"+(6+i)]));
    dash.getRange(8,7,result.eventMetrics.length,1).setNumberFormat("0.0%");
  }
  dash.getCharts().filter(c=>c.getOptions().get("title")==="Attendance by event").forEach(c=>dash.removeChart(c));
  if(result.eventMetrics.length)dash.insertChart(dash.newChart().asBarChart()
    .addRange(dash.getRange(7,5,result.eventMetrics.length+1,2)).setNumHeaders(1).setPosition(7,9,0,0)
    .setOption("title","Attendance by event").setOption("legend",{position:"none"}).setOption("colors",["#167D82"]).setOption("width",570).setOption("height",365).build());
  SpreadsheetApp.flush(); return result.summary;
}
function eventChoices_() {
  return compute_().eventMetrics.map(r=>r[0]);
}
function makeForm_(kind,form,events){
  form.setCollectEmail(false).setDescription("Portfolio demonstration only. Use fictional data. Do not enter names, contact information or real student numbers.");
  if(kind!=="Feedback")form.addTextItem().setTitle("Student ID").setHelpText("Fictional ID: STU-0001").setRequired(true)
    .setValidation(FormApp.createTextValidation().requireTextMatchesPattern("^STU-[0-9]{4}$").build());
  if(kind==="Registration"){
    form.addListItem().setTitle("Institution").setChoiceValues(["Memorial University","College of the North Atlantic","Other"]).setRequired(true);
    form.addMultipleChoiceItem().setTitle("Consent").setChoiceValues(["Yes","No"]).setRequired(true);
  }else{
    form.addListItem().setTitle("Event ID").setChoiceValues(events).setRequired(true);
    if(kind==="Feedback"){
      form.addScaleItem().setTitle("Rating").setBounds(1,5).setRequired(true);
      form.addParagraphTextItem().setTitle("Feedback").setHelpText("Do not include personal details.").setRequired(true);
    }
  }
}
function setupForms(){
  return locked_(()=>{
    const ss=SpreadsheetApp.getActiveSpreadsheet(), props=PropertiesService.getScriptProperties();
    if(!ss)throw Error("Open this tracker in Google Sheets and run its bound script.");
    const existing=props.getProperty("TRACKER_ID");
    if(existing&&existing!==ss.getId())throw Error("This script is already bound to another tracker.");
    props.setProperty("TRACKER_ID",ss.getId());
    const events=eventChoices_(); if(!events.length)throw Error("Add valid events before creating forms.");
    const rows=[];
    Object.entries(FORM_SPECS).forEach(([kind,title])=>{
      let id=props.getProperty("FORM_"+kind), form;
      if(id)form=FormApp.openById(id);
      else{
        form=FormApp.create(title,false); props.setProperty("FORM_"+kind,form.getId());
      }
      if(form.getItems().length===0)makeForm_(kind,form,events);
      const expected=kind==="Registration"?["Student ID","Institution","Consent"]:kind==="Attendance"?["Student ID","Event ID"]:["Event ID","Rating","Feedback"];
      if(JSON.stringify(form.getItems().map(i=>i.getTitle()))!==JSON.stringify(expected))throw Error("Unexpected form structure: "+kind+". Review the private form before retrying.");
      if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==="onTrackerFormSubmit"&&t.getTriggerSourceId()===form.getId())){
        ScriptApp.newTrigger("onTrackerFormSubmit").forForm(form).onFormSubmit().create();
      }
      rows.push([kind,form.getEditUrl(),form.getPublishedUrl(),"Publish manually when ready"]);
    });
    write_("Forms",rows,["Form","Owner edit URL","Responder URL","Owner action"]); refresh_();
  });
}
function updateEventChoices(){
  return locked_(()=>{
    const ids=eventChoices_();if(!ids.length)throw Error("No valid events.");
    ["Attendance","Feedback"].forEach(kind=>{
      const id=PropertiesService.getScriptProperties().getProperty("FORM_"+kind);
      if(!id)throw Error("Run setupForms first.");
      FormApp.openById(id).getItems(FormApp.ItemType.LIST).filter(i=>i.getTitle()==="Event ID").forEach(i=>i.asListItem().setChoiceValues(ids));
    });
  });
}
function kind_(formId){
  const p=PropertiesService.getScriptProperties();
  return Object.keys(FORM_SPECS).find(k=>p.getProperty("FORM_"+k)===formId);
}
function appendResponse_(formId,response,known) {
  const kind=kind_(formId);if(!kind)throw Error("Unknown form source");
  const id="FORM:"+formId+":"+response.getId();
  if(known.has(id))return false;
  const a=Object.fromEntries(response.getItemResponses().map(i=>[i.getItem().getTitle(),i.getResponse()]));
  const ts=response.getTimestamp().toISOString();
  let row=kind==="Registration"?[id,ts,a["Student ID"],a.Institution,a.Consent,"Google Forms"]:
    kind==="Attendance"?[id,ts,a["Student ID"],a["Event ID"],"Attended","Google Forms"]:
    [id,ts,a["Event ID"],Number(a.Rating),a.Feedback,"","Pending"];
  const sh=sheet_(kind,TrackerCore.headers[kind]);sh.getRange(sh.getLastRow()+1,2,1,row.length).setValues([row.map(TrackerCore.safeText)]);
  known.add(id);return true;
}
function onTrackerFormSubmit(e) {
  return locked_(()=>{
    const fid=e.source.getId(),kind=kind_(fid);if(!kind)throw Error("Unknown form");
    const known=new Set(raw_(kind).map(r=>String(r[0])));
    appendResponse_(fid,e.response,known);refresh_();
  });
}
function syncFormResponses(){
  return locked_(()=>{
    const props=PropertiesService.getScriptProperties();
    Object.keys(FORM_SPECS).forEach(kind=>{
      const id=props.getProperty("FORM_"+kind);if(!id)throw Error("Run setupForms first.");
      const known=new Set(raw_(kind).map(r=>String(r[0])));
      FormApp.openById(id).getResponses().forEach(r=>appendResponse_(id,r,known));
    });refresh_();
  });
}
