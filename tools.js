// Loaded on the first request for an academic or administration tool.
(() => {
  const {h,React:R,btn,field,tr:t,dayOffset:day,Select}=TP;
  const active=items=>items.filter(r=>!r.archived);
  const staff=d=>active(d.teachers).filter(r=>r.role==="teacher");
  const single=(title,list,value,set,empty=t("All"),describe)=>h(Select,{label:title,rows:list,empty,value,describe,onChange:e=>set(e.target.value)});
  const buttons=(rows,selected,set)=>h("div",{className:"pills111"},rows.map(([k,label])=>btn(label,()=>set(k),k===selected?"small selected111":"small secondary",{key:k,"aria-pressed":k===selected})));
  const states=()=>({submitted:t("Submitted","जमा किया"),pending:t("Pending","बाकी"),off:t("Day off","अवकाश"),leave:t("Leave","छुट्टी"),none:t("No class","कक्षा नहीं"),working:t("Working day","कार्य दिवस")});
  const menus=()=>({assign:t("Assign a batch","बैच आवंटित करें"),bulk:t("Bulk assignments","एक साथ आवंटन"),batches:t("Batches"),calendar:t("Personal calendar","व्यक्तिगत कैलेंडर"),
    monitor:t("Daily submissions","दैनिक सबमिशन"),weekly:t("Weekly summary","साप्ताहिक सारांश"),compare:t("Compare batches","बैच तुलना"),
    admin:t("Admin tools","प्रशासन"),inbox:t("Notifications","सूचनाएँ"),announce:t("Announcements","सूचनाएँ भेजें"),
    feedback:t("Chapter feedback","अध्याय की प्रतिक्रिया"),policy:t("Reminders & retention","रिमाइंडर और बैकअप"),activity:t("Activity & security","गतिविधि और सुरक्षा"),bin:t("Recycle bin","रीसायकल बिन")});
  const loadError=e=>e.message||t("Try again","फिर कोशिश करें");
  function useQuery(method,...args){
    const key=JSON.stringify([method,...args]),[result,show]=R.useState(null),[n,refresh]=R.useState(0);
    R.useEffect(()=>{
      let active=true;
      if(!method)return;
      const timer=setTimeout(()=>TP.api(method,...args).then(value=>{if(active)show({key,value})}).catch(e=>active&&show({key,error:loadError(e)})),90);
      return ()=>{active=false;clearTimeout(timer)};
    },[key,n]);
    const current=result?.key===key?result:null;
    return [current?.value,method&&!current?h("p",{role:"status"},t("Loading…","खुल रहा है…")):current?.error?h("p",{role:"alert"},current.error,btn(t("Retry"),()=>{show(null);refresh(n+1)})):null,()=>{show(null);refresh(x=>x+1)}];
  }
  const check=(label,value,change,disabled=false,key=label)=>h("label",{key,className:"check-line"},h("input",{type:"checkbox",checked:value,disabled,onChange:change}),label);
  function multi(list,selected,set,describe=x=>x.name){
    const change=id=>set(selected.includes(id)?selected.filter(k=>k!==id):[...selected,id]);
    return h("div",{className:"multi111"},list.map(x=>check(describe(x),selected.includes(x.id),()=>change(x.id),false,x.id)));
  }
  const courses=["IIT","NEET","Pre-Foundation","Other"];
  function Batches({d,admin,kind,batches,save,busy,manage}){
    const [q,set]=R.useState(""),[course,pick]=R.useState(""),[chosen,choose]=R.useState([]),[people,select]=R.useState([]);
    const own=kind==="batches",canAdd=!admin&&d.selfAssign&&d.profile.subject_id;
    const match=b=>(!course||b.course===course)&&b.name.toLowerCase().includes(q.trim().toLowerCase());
    const available=(admin?active(d.batches):d.openBatches||[]).filter(match);
    const config=new Map(d.teachersConfig.map(r=>[r.id,r.subject]));
    const teachers=staff(d).filter(x=>config.get(x.id));
    const selected=admin?people:[d.profile.id];
    const existing=active(d.assignments).filter(a=>selected.includes(a.teacher_id)&&chosen.includes(a.batch_id)&&a.subject_id===(admin?config.get(a.teacher_id):d.profile.subject_id)).length;
    const count=selected.length*chosen.length-existing;
    const row=b=>h("article",{className:"entry",key:b.id},h("div",null,h("strong",null,b.name),
      h("small",null,b.course||"—"," · ",[...new Set(active(d.assignments).filter(a=>a.batch_id===b.id).map(a=>TP.name(d.subjects,a.subject_id)))].join(", ")||t("Unassigned","आवंटन बाकी"))),
      admin&&h("select",{value:b.course||"","aria-label":b.name,disabled:busy,onChange:e=>save("course",{id:b.id,value:e.target.value})},
        h("option",{value:"",disabled:true},t("Course","कोर्स")),courses.map(c=>h("option",{key:c,value:c},c==="Other"?t("Other","अन्य"):c))));
    return h(R.Fragment,null,
      admin&&own&&btn(menus().bulk,()=>manage("bulk"),"primary small"),
      !admin&&h("p",null,t("Subject")+" · "+TP.name(d.subjects,d.profile.subject_id)),
      field(t("Search batches","बैच खोजें"),{type:"search",value:q,onChange:e=>set(e.target.value)}),
      buttons([["",t("All")],...courses.map(c=>[c,c==="Other"?t("Other","अन्य"):c])],course,pick),
      own&&h("div",{className:"scroll111"},batches.filter(match).map(row),!batches.filter(match).length&&h("p",null,t("No batches found","कोई बैच नहीं मिला"))),
      !admin&&!canAdd&&h("p",null,t("Ask your admin to set your subject and enable batch self-assignment.","एडमिन से विषय और बैच चुनने की अनुमति लें।")),
      (!own||canAdd)&&h(R.Fragment,null,
        admin&&h(R.Fragment,null,h("h3",null,t("Teachers","शिक्षक")+" · "+people.length),
          multi(teachers,people,select,x=>x.name+" · "+TP.name(d.subjects,config.get(x.id)))),
        h("h3",null,t("Assign a new batch")+" · "+chosen.length),
        available.length?multi(available,chosen,choose,x=>x.name+(d.hiddenBatches.includes(x.id)?" · "+t("Hidden","छिपा"):"")):h("p",null,t("No matching batches","मिलता बैच नहीं मिला")),
        h("div",{className:"pills111"},btn(t("Select visible","दिख रहे सभी चुनें"),()=>choose(Array.from(new Set([...chosen,...available.map(x=>x.id)])))),btn(t("Reset"),()=>{choose([]);select([])})),
        h("p",null,selected.length+" × "+chosen.length+"  ·  "+count+" "+t("new or restored","नए या वापस जोड़े गए")+"  ·  "+existing+" "+t("already assigned","पहले से जुड़े")),
        btn(admin?t("Save assignment"):t("Add to my batches"),async()=>{
          if(await save("bulk",{teachers:selected,batches:chosen})){choose([]);select([])}
        },"primary",{disabled:busy||count<=0})));
  }
  function Calendar({d,admin,report}){
    const today=TP.dayNow(),[month,set]=R.useState(today.slice(0,7)),[teacher,pick]=R.useState("");
    const first=month+"-01",last=day(first,new Date(Date.UTC(+month.slice(0,4),+month.slice(5),0)).getUTCDate()-1);
    const [result,info]=useQuery("academic111",{from:first,to:last,teacher});
    const cells=Array.from({length:Number(last.slice(-2))},(_,i)=>day(first,i));
    const weekdays=t("Mon Tue Wed Thu Fri Sat Sun","सोम मंगल बुध गुरु शुक्र शनि रवि").split(" ");
    return h(R.Fragment,null,
      admin&&single(t("Teacher"),staff(d),teacher,pick),
      h("div",{className:"spread"},btn("‹",()=>set(day(first,-1).slice(0,7)),"secondary",{"aria-label":t("Previous")}),
        h("b",null,new Intl.DateTimeFormat(TP.language()==="hi"?"hi-IN":"en-IN",{month:"long",year:"numeric"}).format(new Date(first))),
        btn("›",()=>set(day(last,1).slice(0,7)),"secondary",{"aria-label":t("Next")})),
      info,h("div",{className:"calendar111"},weekdays.map(w=>h("small",{key:w},w)),
        cells.map((date,i)=>{const row=result?.days[date];
          return btn(h(R.Fragment,null,h("b",null,i+1),h("small",null,row?String(row.total)+(row.open?" · "+row.open+"○":"")+(row.cancelled?" ×":""):"–")),
            ()=>report({teacher,from:date,to:date,status:"all"}),"day111"+(date===today?" today111":"")+(row?.total?" taught111":""),
            {key:date,style:i?{}:{gridColumnStart:1+(new Date(first).getUTCDay()+6)%7},"aria-label":TP.formatDate(date)+" · "+(row?.total||0)});
        })),h("p",null,t("Lectures · ○ open classes · × cancelled. Select a date to see records.","लेक्चर · ○ खुली कक्षाएँ · × रद्द। रिकॉर्ड के लिए तारीख चुनें।")));
  }
  function Monitor({d,seed,report,save,busy}){
    const [date,choose]=R.useState(seed.date||TP.dayNow()),[teacher,setT]=R.useState(""),[batch,setB]=R.useState(""),[subject,setS]=R.useState(""),[state,set]=R.useState(seed.state||"");
    const [x,info,reload]=useQuery(date?"academic111":"",{from:date,to:date,teacher,batch,subject});
    const labels=states();
    const query={from:date,to:date,batch,subject};
    return h(R.Fragment,null,h("div",{className:"quick-pair"},
      field(t("Date"),{type:"date",max:TP.dayNow(),value:date,onChange:e=>choose(e.target.value)}),
      single(t("Teacher"),staff(d),teacher,setT),single(t("Batch"),active(d.batches),batch,setB),single(t("Subject"),active(d.subjects),subject,setS)),
      buttons([["",t("All")],["pending",labels.pending],["submitted",labels.submitted]],state,set),
      h("p",null,t("Pending includes assigned teachers without a class entry and open plans. Exceptions apply to the whole teacher day.","बाकी में बिना एंट्री के शिक्षक और खुली योजनाएँ हैं। छुट्टी पूरे दिन पर लागू है।")),
      info,x?.attendance.filter(r=>!state||r.state===state).map(r=>h("article",{className:"entry",key:r.id},
        h("div",null,btn(TP.name(d.teachers,r.id),()=>report({...query,teacher:r.id,status:"all"}),"link small"),
          h("small",null,labels[r.state]+" · "+r.total+" "+t("lectures","लेक्चर")),
          r.missing.map(p=>btn(p.topic+" · "+TP.format(p.time),()=>report({...query,teacher:r.id,status:"all"}),"link small",{key:p.id}))),
        h("select",{"aria-label":t("Exception","अपवाद")+" "+TP.name(d.teachers,r.id),disabled:busy,value:r.exc,
          onChange:async e=>{if(await save("exception",{date,id:r.id,value:e.target.value}))reload()}},
          h("option",{value:""},t("Default","सामान्य")),["working","leave","none","off"].map(k=>h("option",{key:k,value:k},labels[k]))))),
      x&&!x.attendance.some(r=>!state||state===r.state)&&h("p",null,t("No matching teachers","कोई शिक्षक नहीं मिला")));
  }
  function Weekly({d,report,admin}){
    const [date,pick]=R.useState(TP.dayNow()),[group,set]=R.useState("byTeacher"),[error,warn]=R.useState("");
    const from=TP.monday(date),to=day(from,6);
    const [x,info]=useQuery("academic111",{from,to});
    const groups={byTeacher:[t("Teacher"),d.teachers,"teacher"],totals:[t("Batch"),d.batches,"batch"],bySubject:[t("Subject"),d.subjects,"subject"],byTopic:[t("Topic","टॉपिक"),d.syllabus,"topic"]};
    const name=(g,id)=>g==="byTopic"?d.syllabus.find(r=>r.id===id)?.topic||t("Manual topic","खुद लिखा विषय"):TP.name(groups[g][1],id);
    const exportAll=async kind=>{
      const rows=[[t("Weekly summary","साप्ताहिक सारांश"),from,to],[t("Classes"),x.classes,t("Lectures","लेक्चर"),x.total]];
      for(const g in groups)for(const [id,n] of Object.entries(x[g]))rows.push([groups[g][0],name(g,id),n]);
      try{await TP.exportRows(rows,kind)}catch(e){warn(e.message)}
    };
    return h(R.Fragment,null,field(t("Week containing","सप्ताह की तारीख"),{type:"date",value:date,onChange:e=>pick(e.target.value||date)}),
      h("strong",null,TP.formatDate(from)+" – "+TP.formatDate(to)),buttons(Object.entries(groups).map(([k,v])=>[k,v[0]]),group,set),
      info,error&&h("p",{role:"alert"},error),x&&h(R.Fragment,null,
        h("div",{className:"summary-note"},x.classes+" "+t("Classes")+" · "+x.total+" "+t("lectures","लेक्चर")),
        h("div",{className:"pills111"},btn("Excel",()=>exportAll("xlsx")),btn(t("Print / PDF","प्रिंट / पीडीएफ"),()=>exportAll("print")),
          btn(t("View report"),()=>report({from,to}),"primary small")),
        Object.entries(x[group]).sort((a,b)=>b[1]-a[1]).map(([id,n])=>h("div",{className:"entry",key:id},
          h("strong",null,name(group,id)),btn(n+" ↗",()=>report({from,to,[groups[group][2]]:id}))))));
  }
  function Compare({d,admin,report}){
    const today=TP.dayNow();
    const [from,start]=R.useState(TP.monday(today)),[to,end]=R.useState(today),[subject,pick]=R.useState(""),[teacher,select]=R.useState(""),[sessionId,session]=R.useState("");
    const [left,a]=R.useState(d.batches[0]?.id||""),[right,b]=R.useState(d.batches[1]?.id||"");
    const f={from,to,teacher,subject,sessionId};
    const [x,info]=useQuery(from&&to?"academic111":"",f);
    const ref=x?.reference||d;
    const one=(id,set)=>{
      const topics=ref.syllabus.filter(s=>s.batch_id===id&&!s.archived&&(!subject||subject===s.subject_id));
      const count=topics.reduce((n,r)=>n+Math.min(x?.byTopic[r.id]||0,r.planned_lectures),0);
      const target=topics.reduce((n,r)=>n+Number(r.planned_lectures),0);
      return h("div",{className:"compare111"},single(t("Batch"),ref.batches,id,set,t("Choose…")),
        x&&id&&h(R.Fragment,null,h("strong",null,(x.totals[id]||0)+" "+t("lectures","लेक्चर")),
          h("progress",{value:count,max:target||1}),
          h("small",null,target?Math.round(100*count/target)+"% · "+count+" / "+target:t("No target","लक्ष्य नहीं")),
          btn(t("View report"),()=>report({...f,batch:id}))));
    };
    return h(R.Fragment,null,
      admin&&d.sessions.length>1&&single(t("Academic session"),d.sessions.filter(s=>s.id!==d.session.id),sessionId,id=>{session(id);a("");b("")},d.session.name),
      h("div",{className:"quick-pair"},field(t("From","से"),{type:"date",value:from,onChange:e=>start(e.target.value)}),field(t("To","तक"),{type:"date",value:to,onChange:e=>end(e.target.value)}),
        single(t("Subject"),ref.subjects,subject,pick),admin&&single(t("Teacher"),d.teachers.filter(v=>v.role==="teacher"),teacher,select)),
      h("p",null,t("Linked lectures in this range as a share of the full syllabus target. Extra lectures are capped per topic.","चुनी अवधि के जुड़े लेक्चर पूरे लक्ष्य के अनुपात में हैं। प्रत्येक टॉपिक की सीमा उसका लक्ष्य है।")),
      info,h("div",{className:"quick-pair"},one(left,a),one(right,b)));
  }
  function Messages({d,admin,kind,save,busy,manage}){
    const [scope,pick]=R.useState("all"),[id,set]=R.useState(""),[text,type]=R.useState("");
    const targets={teacher:staff(d),batch:active(d.batches),subject:active(d.subjects)};
    return h(R.Fragment,null,
      admin&&kind==="announce"&&h(R.Fragment,null,buttons([["all",t("All")],["teacher",t("Teacher")],["subject",t("Subject")],["batch",t("Batch")]],scope,v=>{pick(v);set("")}),
        scope!=="all"&&single(t("Audience","प्राप्तकर्ता"),targets[scope],id,set,t("Choose…")),
        h("label",null,t("Message","संदेश"),h("textarea",{maxLength:600,rows:3,value:text,onChange:e=>type(e.target.value)})),
        btn(t("Publish in TeachPlan","TeachPlan में प्रकाशित करें"),async()=>{if(await save("announce",{scope,id,text}))type("")},"primary",{disabled:busy||!text.trim()||scope!=="all"&&!id})),
      admin&&kind==="inbox"&&btn(menus().announce,()=>manage("announce")),
      d.reminder&&h("p",{className:"notice"},t("Please update today's class records.","कृपया आज की कक्षाएँ दर्ज करें।")),
      !d.reminder&&!d.news?.length&&h("p",null,t("No notifications","कोई सूचना नहीं")),
      d.news?.map(n=>h("article",{className:"entry",key:n.key},h("div",null,h("strong",null,n.text),h("small",null,TP.format(n.time),
        admin?" · "+(n.scope==="all"?t("All"):TP.name(targets[n.scope],n.id)):"")),
        admin&&btn(t("Remove"),()=>save("withdraw",{id:n.key}),"secondary small",{disabled:busy}))));
  }
  function Policy({d,busy,save}){
    const [p,set]=R.useState(d.policy||{enabled:true,week:"123456",time:"18:00",keep:30});
    const days=t("Sun Mon Tue Wed Thu Fri Sat","रवि सोम मंगल बुध गुरु शुक्र शनि").split(" ");
    return h(R.Fragment,null,
      check(t("Daily in-app reminders","दैनिक ऐप रिमाइंडर"),p.enabled,()=>set({...p,enabled:!p.enabled})),
      field(t("Reminder time (IST)","रिमाइंडर समय (IST)"),{type:"time",value:p.time,onChange:e=>set({...p,time:e.target.value})}),
      h("p",null,t("Working days","कार्य दिवस")),
      h("div",{className:"pills111"},days.map((name,i)=>check(name,p.week.includes(String(i)),()=>set({...p,week:p.week.includes(String(i))?p.week.replace(i,""):p.week+i})))),
      h("label",null,t("Keep daily backups for","बैकअप की अवधि"),h("select",{value:p.keep,onChange:e=>set({...p,keep:Number(e.target.value)})},
        [7,14,30,60,90].map(n=>h("option",{value:n,key:n},n+" "+t("days","दिन"))))),
      h("p",null,t("The spreadsheet owner enables schedules in the TeachPlan menu. After a successful backup, older V11.1 pairs move to Drive trash.","शीट मालिक TeachPlan मेनू से शेड्यूल चालू करें। सफल बैकअप के बाद पुराने V11.1 बैकअप ड्राइव के ट्रैश में जाते हैं।")),
      btn(t("Save settings"),()=>save("policy",p),"primary",{disabled:busy||!p.week||!p.time}));
  }
  function Feedback({d,admin,save,busy}){
    const possible=active(d.syllabus).filter(x=>admin||d.assignments.some(a=>!a.archived&&a.batch_id===x.batch_id&&a.subject_id===x.subject_id));
    const [batch,set]=R.useState(possible[0]?.batch_id||""),[subject,pick]=R.useState(admin?"":d.profile.subject_id);
    const [data,info,reload]=useQuery("tools111","feedback");
    const labels={easy:t("Easy","आसान"),moderate:t("Moderate","मध्यम"),difficult:t("Difficult","कठिन")};
    const rows=possible.filter(x=>x.batch_id===batch&&(!subject||x.subject_id===subject));
    const chapters=new Map();
    for(const row of rows){const key=row.subject_id+"|"+row.chapter;if(!chapters.has(key))chapters.set(key,row)}
    return h(R.Fragment,null,h("div",{className:"quick-pair"},single(t("Batch"),active(d.batches),batch,set,t("Choose…")),
      admin&&single(t("Subject"),active(d.subjects),subject,pick)),info,
      !chapters.size&&h("p",null,t("No chapters found","कोई अध्याय नहीं मिला")),
      [...chapters.values()].map(row=>{
        const entries=data?.filter(e=>e.item.chapter===row.chapter&&e.item.batch===row.batch_id&&e.item.subject===row.subject_id)||[];
        return h("article",{key:row.id,className:"entry"},h("div",null,h("strong",null,row.chapter),h("small",null,TP.name(d.subjects,row.subject_id)),
          admin?(entries.length?entries.map(e=>h("p",{key:e.who},TP.name(d.teachers,e.who)+" · "+labels[e.item.value])):h("small",null,t("No feedback","कोई प्रतिक्रिया नहीं"))):
            h("div",{className:"pills111"},Object.entries(labels).map(([k,v])=>btn(v,async()=>{
              if(await save("difficulty",{topic:row.id,value:k},false))reload();
            },entries[0]?.item.value===k?"primary small":"secondary small",{key:k,disabled:busy||!data})))));
      }));
  }
  function Journal({d,kind,save,busy}){
    const [v,info,reload]=useQuery("tools111",kind),[filter,set]=R.useState("");
    const names=new Map([...d.teachers,...d.batches,...d.subjects,...d.syllabus].map(x=>[x.id,x.name||x.topic]));
    const name=id=>names.get(id)||({admin:t("Admin"),system:t("System","सिस्टम"),guest:t("Guest","अतिथि")})[id]||id;
    const events={logged:"Class logged",edited:"Class edited",loginFailed:"Failed sign-in",denied:"Rejected request",dailyReminder:"Daily reminders",signInTeacher:"Teacher sign-in",signInAdmin:"Admin sign-in",signInAdminMobile:"Admin device sign-in",resetTeacherPassword:"Code reset",setSelfAssign:"Batch self-assignment",changeTeacherSubject:"Subject changed",bulk:"Bulk assignments",trash:"Class removed",restore:"Class restored",restoreTeacher:"Teacher restored",deleteTeacher:"Teacher removed",announce:"Announcement",withdraw:"Announcement removed",policy:"Settings changed",difficulty:"Chapter feedback",course:"Course",exception:"Day exception",saveSetup:"Setup changed",saveSyllabus:"Syllabus changed",setBatchHidden:"Batch visibility",setTeacherMobile:"Teacher mobile changed",saveSignInSettings:"Sign-in settings",startAcademicSession:"Session started",renameAcademicSession:"Session renamed",resetSyllabusProgress:"Progress reset",manageRosterItem:"Roster changed",removeAssignment:"Assignment removed",assignOwnBatch:"Batch added",restoreBatch:"Batch restored",retryVideoV11:"Video retry",setTargetV11:"Target changed",importSchoolSyllabus:"Syllabus import",importUploadedPlan:"Plan import"};
    const rows=v?.filter(r=>!filter||(filter==="security"?/signIn|loginFailed|denied|Password|SignIn|Mobile/.test(r.action):r.action==="dailyReminder"))||[];
    return h(R.Fragment,null,kind==="activity"&&buttons([["",t("All")],["security",t("Security","सुरक्षा")],["reminders",t("Reminders","रिमाइंडर")]],filter,set),
      info,v&&!rows.length&&h("p",null,t("No records","कोई रिकॉर्ड नहीं")),
      rows.map((r,i)=>h("article",{key:i,className:"entry"},h("div",null,
        h("strong",null,r.label||t(events[r.action]||r.action)),
        h("small",null,TP.format(r.time)+" · "+(r.kind?r.kind==="teacher"?t("Teacher"):TP.describe(d,r.assignment):name(r.who))),
        r.item&&h("p",null,[r.item.id&&name(r.item.id),r.item.topic&&name(r.item.topic),r.item.value,r.item.teachers?.map(name).join(", "),r.item.batches?.map(name).join(", "),r.item.operation&&t(events[r.item.operation]||r.item.operation)].filter(Boolean).join(" · "))),
        kind==="bin"&&btn(t("Restore"),async()=>{if(await save(r.kind==="teacher"?"restoreTeacher":"restore",{id:r.id}))reload()},"secondary small",{disabled:busy}))));
  }
  function Tools(props) {
    const {kind,ctx,close,manage}=props,d=ctx.data,admin=d.profile.role==="manager";
    const [busy,wait]=R.useState(false),[message,note]=R.useState(""),[error,warn]=R.useState("");
    async function save(action,args,refresh=true){
      if(busy)return;
      wait(true);note("");warn("");
      try{
        const result=await TP.api("manage111",action,{...args,session:d.session.id});
        if(refresh)await ctx.refresh(true);
        note(t("Saved.","सहेजा गया।"));return result;
      }catch(e){warn(loadError(e))}finally{wait(false)}
    }
    const component=({batches:Batches,bulk:Batches,assign:Batches,calendar:Calendar,monitor:Monitor,weekly:Weekly,compare:Compare,inbox:Messages,announce:Messages,feedback:Feedback,bin:Journal,activity:Journal,policy:Policy})[kind];
    const labels=menus();
    return h(TP.Modal,{title:kind==="batches"&&!admin?t("My batches"):labels[kind],close:()=>!busy&&close()},
      h("div",{className:"tool111"},
        kind==="admin"&&admin?h("div",{className:"quick-pair"},["monitor","bulk","batches","announce","weekly","compare","feedback","bin","policy","activity"].map(k=>btn(labels[k],()=>manage(k),"secondary",{key:k}))):
        component&&h(component,{...props,d,admin,save,busy}),
        (busy||message)&&h("p",{role:"status",className:"notice"},busy?t("Saving…"):message),error&&h("p",{role:"alert"},error)));
  }
  TP.Tools=Tools;
})();
