(() => {
  const {h,React:R,tr:t,btn,api}=TP;
  function groupProgress(data) {
    const totals=new Map(data.progress.map(x=>[x.syllabus_id,x]));
    const activeBatches=new Set(data.batches.filter(x=>!x.archived).map(x=>x.id));
    const subjects=new Set(data.subjects.filter(x=>!x.archived).map(x=>x.id));
    const tracks=new Map();
    for (const row of data.syllabus) {
      if(row.archived || !activeBatches.has(row.batch_id)||!subjects.has(row.subject_id)) continue;
      const key=row.batch_id+"|"+row.subject_id;
      if(!tracks.has(key))tracks.set(key,{key,batch:row.batch_id,subject:row.subject_id,target:0,done:0,partial:false,
        name:TP.name(data.batches,row.batch_id)+" · "+TP.name(data.subjects,row.subject_id), teachers:[]});
      const track=tracks.get(key),total=totals.get(row.id);
      track.target+=Number(row.planned_lectures);
      track.done+=Math.min(Number(row.planned_lectures),total?.lectures_taken||0);
      if(total?.latest_status==="partial")track.partial=true;
    }
    for (const a of data.assignments) if(!a.archived)tracks.get(a.batch_id+"|"+a.subject_id)?.teachers.push(TP.name(data.teachers,a.teacher_id));
    return [...tracks.values()].map(g=>{
      const remaining=g.target-g.done,pace=data.stats.pace[g.key]||0;
      const finished=remaining<=0&&!g.partial;
      const eta=!finished&&remaining>0&&pace>0?TP.localDay(Math.ceil(remaining*28/pace)):null;
      const due=data.targets?.[g.key];
      return {...g,remaining,pace,finished,eta,due,percent:g.target?Math.round(100*g.done/g.target):0,
        late:!!(due&&!finished&&(due<TP.dayNow()||(eta && eta>due)))};
    }).sort((a,b)=>Number(b.late)-Number(a.late)||a.name.localeCompare(b.name,"en",{numeric:true}));
  }
  function TrackDialog({item,close,refresh,admin}) {
    const [day,set]=R.useState(item.due||""),[busy,wait]=R.useState(false),[err,warn]=R.useState("");
    async function save(e) {
      e.preventDefault();wait(true);
      try{await api("setTargetV11",item.batch,item.subject,day);await refresh(true);close()}
      catch(e){warn(e.message)}finally{wait(false)}
    }
    return h(TP.Modal,{title:item.name,close},h("form",{onSubmit:save},
      h("strong",null,item.done+" / "+item.target+" "+t("lectures","लेक्चर")),
      h("progress",{value:item.done,max:item.target||1}),
      h("p",null,item.teachers.join(", ")||t("Unassigned","शिक्षक तय नहीं")),
      h("p",null,t("Last 28 days")+" · "+item.pace+" "+t("lectures","लेक्चर")),
      h("p",null,item.finished?t("Completed"):item.eta?t("Projected finish","अनुमानित समाप्ति")+" · "+TP.formatDate(item.eta):
        item.partial?t("A topic is still marked partial.","एक विषय आंशिक रूप से पूरा है।"):t("No recent pace to calculate a date.","हाल की गति उपलब्ध नहीं है।")),
      admin?TP.field(t("Target date","लक्ष्य तारीख"),{type:"date",value:day,onChange:e=>set(e.target.value)}):
        item.due&&h("p",null,t("Target date","लक्ष्य तारीख")+" · "+TP.formatDate(item.due)),
      err&&h("p",{role:"alert"},err),
      admin&&h("button",{className:"primary",disabled:busy},busy?t("Saving…"):t("Save"))));
  }
  function Operations({refreshKey}) {
    const [ops,show]=R.useState(null),[message,warn]=R.useState(""),[pending,wait]=R.useState(false);
    const [serial,update]=R.useState(0);
    R.useEffect(()=>{
      let here=true;
      wait(true);
      api("videoStatusV11").then(v=>{if(here){show(v);warn("")}}).catch(e=>here&&warn(e.message)).finally(()=>here&&wait(false));
      const tm=setInterval(()=>{if(!document.hidden&&navigator.onLine)update(n=>n+1)},90000);
      return ()=>{here=false;clearInterval(tm)};
    },[serial,refreshKey]);
    async function retry(job) {
      if(!confirm(t("Have you checked Google Forms and confirmed the response is missing?","क्या आपने जाँच लिया कि Google Forms में जवाब नहीं है?")))return;
      wait(true);
      try{await api("retryVideoV11",job.id);update(n=>n+1)}catch(e){warn(e.message);wait(false)}
    }
    const calls=TP.stats.slice(0,8);
    return h("div",{className:"ops"},
      h("div",{className:"spread"},h("h3",null,t("Video submissions","वीडियो सबमिशन")),btn(t("Refresh"),()=>update(n=>n+1),"secondary small",{disabled:pending})),
      message&&h("p",{role:"alert"},message),
      ops&&h(R.Fragment,null,
        !ops.installed&&h("p",{className:"notice"},t("The spreadsheet owner needs to run TeachPlan → Install V11 sync and video worker.","शीट के मालिक को TeachPlan मेनू से V11 इंस्टॉल करना होगा।")),
        h("p",null,ops.sent+" "+t("sent","भेजे गए")+" · "+ops.pending.length+" "+t("outstanding","शेष")),
        ops.pending.map(j=>h("article",{className:"entry",key:j.id},
          h("div",null,h("strong",null,[j.teacher,j.batch,j.topic||j.id].filter(Boolean).join(" · ")),h("p",null,t(j.message?.trim()||""))),
          h("span",{className:"pill pending"},t(({review:j.attempts>=3?"Failed · review":"Check delivery",retry:"Retry scheduled",sending:"Sending",pending:"Pending"})[j.state]||j.state,({pending:"बाकी",retry:"फिर प्रयास",sending:"भेज रहे हैं",review:j.attempts>=3?"असफल · जाँचें":"डिलीवरी जाँचें"})[j.state])),j.state==="review"&&btn(t("Retry"),()=>retry(j),"secondary small",{disabled:pending}))),
        h("h3",null,t("Backups and weekly reports","बैकअप और साप्ताहिक रिपोर्ट")),
        h("p",null,ops.scheduled?t("Enabled in the spreadsheet menu","शीट मेनू में चालू"):t("Use the TeachPlan spreadsheet menu to enable schedules.","शेड्यूल चालू करने के लिए शीट का TeachPlan मेनू खोलें।")),
        ops.lastBackup&&h("p",null,t("Last backup","पिछला बैकअप")+" · "+TP.format(ops.lastBackup)),
        ops.lastReport&&h("p",null,t("Last report","पिछली रिपोर्ट")+" · "+TP.format(ops.lastReport))),
      h("h3",null,t("Performance on this device","इस डिवाइस की गति")),
      h("p",null,t("Recent requests · response time and uncompressed size","हाल के अनुरोध · समय और डेटा का आकार")),
      calls.map((c,i)=>h("div",{key:i,className:"request-row"},h("span",null,c.fn),h("strong",null,c.ok?c.ms+" ms":t("Failed","असफल")),h("small",null,Math.ceil(c.bytes/1024)+" KB"))));
  }
  function Insights({data,refresh,refreshKey,report}) {
    const admin=data.profile.role==="manager";
    const [tab,choose]=R.useState(admin?"teachers":"tracks");
    const [track,select]=R.useState(null), [filter,set]=R.useState(""), [all,expand]=R.useState(false);
    const tracks=R.useMemo(()=>groupProgress(data),[data]);
    const assigned=R.useMemo(()=>new Set(data.assignments.filter(a=>!a.archived && data.batches.some(b=>!b.archived&&b.id===a.batch_id)).map(a=>a.teacher_id)),[data]);
    const staff=data.teachers.filter(x=>x.role==="teacher"&&!x.archived&&assigned.has(x.id));
    const missing=staff.filter(x=>data.attendance?.some(r=>r.id===x.id&&r.state==="pending"));
    const late=tracks.filter(g=>g.late);
    const buttons=admin?[["teachers",t("Teachers","शिक्षक")],["tracks",t("Batch progress","बैच प्रगति")],["ops",t("Video & system","वीडियो और सिस्टम")]]:[];
    const visible=tracks.filter(x=>[x.name,...x.teachers].join(" ").toLowerCase().includes(filter.trim().toLowerCase()));
    return h("section",{className:"card insights"},
      h("div",{className:"spread"},h("h2",null,admin?t("Institute overview","संस्थान की स्थिति"):t("Batch progress","बैच प्रगति")),
        admin&&h("div",{className:"switcher"},buttons.map(([k,v])=>btn(v,()=>choose(k),tab===k?"small current":"small",{key:k,"aria-pressed":tab===k})))),
      tab==="teachers"&&h(R.Fragment,null,
        h("div",{className:"summary-note"},h("strong",null,missing.length+" "+t("pending today","शिक्षकों का विवरण बाकी")),
          h("p",null,missing.length?missing.map(x=>x.name).join(" · "):t("No outstanding submissions.","कोई विवरण बाकी नहीं।")),
          h("small",null,t("Excludes approved leave and days off.","स्वीकृत छुट्टी के दिन शामिल नहीं हैं।"))),
        late.length>0&&btn(late.length+" "+t("batch subjects at risk","बैच विषय पीछे हैं")+" →",()=>choose("tracks"),"link"),
        h("div",{className:"scroll-table"},h("table",null,
          h("thead",null,h("tr",null,["Teacher","Today","This week","Previous week","This month","Previous month"].map((label,i)=>
            h("th",{key:label},t(label,["शिक्षक","आज","इस सप्ताह","पिछले सप्ताह","इस महीने","पिछले महीने"][i]))))),
          h("tbody",null,(all?staff:staff.slice(0,6)).map(person=>{
            const row=data.stats.byTeacher[person.id]||{};
            return h("tr",{key:person.id},h("td",null,btn(person.name,()=>report({teacher:person.id}),"link small")),
              ["today","week","previousWeek","month","previousMonth"].map(k=>h("td",{key:k},row[k]||0)));
          })))),
        staff.length>6&&btn(all?t("Show less","कम दिखाएँ"):t("Show all teachers","सभी शिक्षक देखें"),()=>expand(!all),"link small"),
        h("small",{className:"hint-text"},t("Lecture totals compare the current period to the full previous period.","तुलना चालू अवधि और पूरी पिछली अवधि के लेक्चरों की है।"))),
      tab==="tracks"&&h(R.Fragment,null,
        h("p",null,t("Estimates use the last 28 days of linked lectures. Select a batch for details.","अनुमान पिछले 28 दिन के लेक्चर पर आधारित है। विवरण के लिए बैच चुनें।")),
        (tracks.length>6||!!filter)&&h("input",{type:"search",value:filter,onChange:e=>set(e.target.value),placeholder:t("Find a batch or teacher","बैच या शिक्षक खोजें")}),
        !visible.length&&h("p",{className:"empty11"},t("No matching syllabus found.","मिलता पाठ्यक्रम नहीं मिला।")),
        h("div",{className:"heat-grid"},visible.map(g=>h("button",{type:"button",key:g.key,onClick:()=>select(g),
          className:"heat "+(g.late?"behind":g.finished?"complete":g.percent>=65?"advanced":g.percent>=30?"mid":"early")},
          h("span",null,g.name),h("strong",null,g.percent+"%"),
          h("small",null,g.late?t("Behind target","लक्ष्य से पीछे"):g.finished?t("Completed"):g.eta?TP.formatDate(g.eta):g.done+" / "+g.target),
          admin&&h("small",null,g.teachers.join(", ")||t("Unassigned","शिक्षक तय नहीं")))))),
      tab==="ops"&&admin&&h(Operations,{refreshKey}),
      track&&h(TrackDialog,{item:track,refresh,admin,close:()=>select(null)}));
  }
  TP.Insights=Insights;
})();
