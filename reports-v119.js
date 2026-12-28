(() => {
  const {h,React:R,tr:t,btn,field,api,Select}=TP;
  const headers=["Teacher","Batch","Subject","Chapter","Topic","Date / time (IST)","Status","Coverage","Lectures","Follow-up"];
  function prepare(ref,items) {
    const index=rows=>new Map(rows.map(r=>[r.id,r]));
    const assignments=index(ref.assignments), syllabus=index(ref.syllabus), staff=index(ref.teachers);
    const groups=index(ref.batches), subjects=index(ref.subjects);
    return [headers.map(x=>t(x)),...items.map(p=>{
      const a=assignments.get(p.assignment_id)||{}, topic=syllabus.get(p.syllabus_id);
      return [staff.get(a.teacher_id)?.name||"",groups.get(a.batch_id)?.name||"",subjects.get(a.subject_id)?.name||"",
        topic?.chapter||"",p.planned_topic,TP.toLocal(p.actual_at||p.rescheduled_at||p.planned_at).replace("T"," "),
        t(TP.status[p.status]),p.actual_topic,Number(p.lectures_taken||0),p.tough_note||""];
    })];
  }
  function printReport(rows) {
    document.getElementById("printDoc")?.remove();
    const div=document.createElement("div");div.id="printDoc";
    const title=document.createElement("h1");title.textContent="Momentum · TeachPlan";div.append(title);
    const table=document.createElement("table");
    const head=table.createTHead(),body=table.createTBody();
    rows.forEach((values,i)=>{const row=(i?body:head).insertRow(); for(const value of values){
      const cell=document.createElement(i?"td":"th");cell.textContent=value;row.append(cell);
    }});
    div.append(table);document.body.append(div);
    const clear=()=>div.remove();
    window.addEventListener("afterprint",clear,{once:true});
    window.print();setTimeout(clear,120000);
  }
  function download(buffer,ext) {
    const type={pdf:"application/pdf",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",csv:"text/csv;charset=utf-8"}[ext];
    const url=URL.createObjectURL(new Blob([buffer],{type}));
    const link=document.createElement("a");
    link.download="TeachPlan-"+TP.dayNow()+"."+ext;link.href=url;
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  function spreadsheet(rows,type) {
    return new Promise((resolve,reject)=>{
      const worker=new Worker("./export-worker.js");
      worker.onmessage=({data})=>{worker.terminate();data.error?reject(Error(data.error)):resolve(data.bytes)};
      worker.onerror=()=>{worker.terminate();reject(Error(t("Export worker unavailable. Check the website files.")))};
      worker.postMessage({rows,type});
    });
  }
  const blank={sessionId:"",teacher:"",batch:"",subject:"",from:"",to:"",status:"taught",search:"",tough:false};
  const pageSize=20;
  function Reports({data,initial,edit,refreshKey,canEdit,online,refresh}) {
    const [f,set]=R.useState({...blank,...initial}),[offset,page]=R.useState(0);
    const [result,show]=R.useState(null),[refs,store]=R.useState(data),[wait,busy]=R.useState(true);
    const [issue,warn]=R.useState(""),[saving,savingLabel]=R.useState(""),[history,open]=R.useState(null);
    const admin=data.profile.role==="manager", archived=!!f.sessionId;
    async function trash(p){
      if(!confirm(t("Move this class to the recycle bin?","इस कक्षा को रीसायकल बिन में भेजें?")))return;
      savingLabel(t("Saving…"));
      try{await api("manage111","trash",{session:data.session.id,id:p.id,version:p.version});await refresh(true)}
      catch(e){warn(e.message)}finally{savingLabel("")}
    }
    const change=p=>{page(0);set({...f,...p})};
    R.useEffect(()=>{
      let live=true;
      busy(true);warn("");
      if(!online){busy(false);show(null);warn(t("Reconnect to load the full report.","पूरी रिपोर्ट के लिए इंटरनेट से जुड़ें।"));return}
      const timer=setTimeout(async()=>{
        try{
          const response=await api("reportV11",f,offset,pageSize);
          if(!live)return;
          if(response.reference)store(response.reference);
          else if(!archived)store(data);
          if(offset && offset>=response.total){page(0);return}
          show(response);
        } catch(e){if(live){warn(e.message);show(null)}}
        finally{if(live)busy(false)}
      },f.search?300:30);
      return ()=>{live=false;clearTimeout(timer)};
    },[f,offset,data,online,refreshKey]);
    async function exportAll(type) {
      savingLabel(t("Preparing report…","रिपोर्ट बन रही है…"));warn("");
      try {
        if(type==="pdf"){
          const b64=await api("exportPdf",{...f,language:TP.language()});
          download(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),type);return;
        }
        const items=[];
        do{
          const next=await api("reportV11",f,items.length,300,result.revision);
          if(!next.items.length)break;
          items.push(...next.items);
          savingLabel(t("Preparing","तैयार")+" "+items.length+" / "+next.total);
        }while(items.length<result.total);
        if(items.length!==result.total)throw Error(t("The report changed. Refresh and retry."));
        const rows=prepare(refs,items);
        if(type==="print")printReport(rows);
        else download(await spreadsheet(rows,type),type);
      }catch(e){warn(e.message)}finally{savingLabel("")}
    }
    const windowRange=kind=>{
      const now=TP.dayNow();
      const start=kind==="month"?now.slice(0,7)+"-01":kind==="week"?TP.localDay(-((new Date(now).getUTCDay()+6)%7)):now;
      change({from:start,to:now});
    };
    const select=(name,label,rows)=>h(Select,{key:name,label,rows,value:f[name],empty:t("All"),onChange:e=>change({[name]:e.target.value})});
    const end=Math.min(offset+pageSize,result?.total||0);
    return h("section",{className:"card report-card"},
      h("div",{className:"spread"},h("h2",null,t("Class report","कक्षा रिपोर्ट")),
        h("div",{className:"actions"},[["today","Today"],["week","This week"],["month","This month"]].map(([k,label])=>
          btn(t(label),()=>windowRange(k),"secondary small",{key:k})),btn(t("Reset"),()=>{set({...blank});page(0)},"link small"))),
      h("fieldset",{disabled:!!saving,className:"filters11"},
        admin&&data.sessions?.length>1&&h(Select,{label:t("Academic session"),rows:data.sessions.filter(s=>s.id!==data.session.id),empty:data.session.name,value:f.sessionId,
          onChange:e=>{set({...blank,sessionId:e.target.value});page(0)}}),
        admin&&select("teacher",t("Teacher"),refs.teachers.filter(r=>r.role==="teacher")),
        select("batch",t("Batch"),refs.batches),select("subject",t("Subject"),refs.subjects),
        h("label",null,t("Status","स्थिति"),h("select",{value:f.status,onChange:e=>change({status:e.target.value})},
          Object.entries({taught:t("Classes taught","पढ़ाई गई कक्षाएँ"),all:t("All"),...TP.status}).map(([id,v])=>h("option",{key:id,value:id},t(v))))),
        field(t("From","से"),{type:"date",value:f.from,onChange:e=>change({from:e.target.value})}),
        field(t("To","तक"),{type:"date",value:f.to,onChange:e=>change({to:e.target.value})}),
        field(t("Search topics or notes","विषय या नोट खोजें"),{type:"search",value:f.search,onChange:e=>change({search:e.target.value})}),
        h("label",{className:"check-line"},h("input",{type:"checkbox",checked:f.tough,onChange:e=>change({tough:e.target.checked})}),t("Follow-ups only","सिर्फ़ फ़ॉलो-अप"))),
      f.topic&&btn(t("Topic","टॉपिक")+" · "+(refs.syllabus.find(r=>r.id===f.topic)?.topic||t("Manual topic","खुद लिखा विषय"))+" ×",()=>change({topic:""})),
      archived&&h("p",{className:"notice"},t("Past session · Read only","पिछला सत्र · केवल पढ़ें")),
      h("div",{className:"spread result-line"},
        h("strong",{role:"status"},wait?t("Updating…"):saving||(result?result.total+" "+t("entries","रिकॉर्ड")+" · "+result.lectures+" "+t("lectures","लेक्चर"):"")),
        h("div",{className:"actions"},[["csv","CSV"],["xlsx","Excel"],["pdf","PDF"],["print",t("Print","प्रिंट")]].map(([key,name])=>
          btn(name,()=>exportAll(key),"secondary small",{key,disabled:wait||!!saving||!result?.total})))),
      issue&&h("p",{role:"alert"},issue),
      wait&&h("div",{className:"report-loading119","aria-hidden":true},[0,1,2].map(i=>h("div",{key:i},h("i"),h("i")))),
      !wait&&result&&!result.items.length&&h("p",{className:"empty11"},t("No classes match these filters.","इन फ़िल्टर के लिए कोई कक्षा नहीं मिली।")),
      !wait&&result?.items.map(p=>h("article",{key:p.id,className:"entry"},
        h("div",null,h("strong",null,p.planned_topic),h("p",null,TP.describe({...refs,profile:data.profile},p.assignment_id)),
          h("small",null,TP.format(p.actual_at||p.rescheduled_at||p.planned_at)+" IST"),
          p.actual_topic&&p.actual_topic!==p.planned_topic&&h("p",null,p.actual_topic),
          p.tough_note&&h("p",{className:"follow"},p.tough_note)),
        h("div",{className:"entry-side"},h("span",{className:"pill "+(p.status==="completed"?"good":"pending")},t(TP.status[p.status])+(p.lectures_taken?" · "+p.lectures_taken:"")),
          h("div",{className:"actions"},!archived&&btn(t("Edit"),()=>edit(p),"secondary small",{disabled:!canEdit(p)}),btn(t("History"),()=>open(p),"link small"),admin&&!archived&&p.status!=="running"&&btn(t("Delete","हटाएँ"),()=>trash(p),"link small",{disabled:!!saving||!canEdit(p)}))))),
      result?.total>pageSize&&h("div",{className:"pager"},btn(t("Previous"),()=>page(offset-pageSize),"secondary small",{disabled:wait||!!saving||offset===0}),
        h("span",null,(offset+1)+"–"+end+" / "+result.total),btn(t("Next"),()=>page(offset+pageSize),"secondary small",{disabled:wait||!!saving||end===result.total})),
      history&&h(TP.History,{data:{...refs,profile:data.profile},plan:history,close:()=>open(null)}));
  }
  TP.Reports=Reports;TP.exportRows=async(rows,kind)=>kind==="print"?printReport(rows):download(await spreadsheet(rows,kind),kind);
})();
