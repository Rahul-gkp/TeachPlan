// A new class gets one UUID which survives drafts, timeouts and repeated delivery.
(() => {
  const {React:R,h,tr:t,btn,field,Modal,Select,TimePick,Progress,dayNow,dateNow}=TP;
  const timeOf=p=>p.rescheduled_at||p.planned_at;
  const valid=a=>!a.archived;
  function choose(data,options,last) {
    const {plan,topic,mode}=options;
    const rows=data.assignments.filter(a=>(valid(a)&&data.batches.some(b=>b.id===a.batch_id&&!b.archived)&&
      (data.profile.role!=="teacher"||a.teacher_id===data.profile.id&&(!data.profile.subject_id||a.subject_id===data.profile.subject_id)))||a.id===plan?.assignment_id);
    const mine=rows.filter(a=>!topic||(a.batch_id===topic.batch_id && a.subject_id===topic.subject_id));
    const assigned=rows.find(a=>a.id===plan?.assignment_id) || mine.find(a=>a.id===last) || (mine.length===1?mine[0]:null);
    const when=dateNow();
    const status=mode==="plan"?"planned":mode==="start"?"running":mode==="finish"?"completed":plan?.status||"completed";
    return {id:plan?.id||TP.id(), original:plan?.id||"",version:plan?.version||0,
      teacher:assigned?.teacher_id||(data.profile.role==="teacher"?data.profile.id:""), assignment:assigned?.id||"",
      topic:topic?.id??plan?.syllabus_id??null, manual:plan?.planned_topic||"",actual:plan?.actual_topic||"",
      note:plan?.tough_note||"",lectures:plan?.lectures_taken||1, status, video:false,
      time:TP.toLocal(plan?.actual_at)||when, planned:TP.toLocal(plan?.planned_at)||when,
      rescheduled:TP.toLocal(plan?.rescheduled_at)||TP.localDay(1)+"T"+when.slice(11)};
  }
  function ClassForm({data,options,save,close,owner,remember,pendingRows=[],receipts={},sending="",online=navigator.onLine}) {
    const {plan,mode,topic}=options;
    const scope=owner+"draft."+data.session.id+"."+(plan?.id||topic?.id||mode||"log");
    const last=remember&&(!options.fresh||data.profile.role==="teacher")?TP.read(owner+"last."+data.session.id):null;
    const recentKey=owner+"recent-batches."+data.session.id;
    const [initial]=R.useState(()=>{const v=choose(data,options,last);return options.fresh&&data.profile.role!=="teacher"?{...v,assignment:"",teacher:""}:v});
    const [draft]=R.useState(()=>remember&&!options.fresh?TP.read(scope):null);
    const isDraft=!!draft && draft.version===initial.version && draft.original===initial.original;
    const [form,set]=R.useState(()=>({... (isDraft?draft:initial), ...(mode==="log"||mode==="finish"?{status:"completed"}:{})}));
    const [restored,setRestored]=R.useState(isDraft);
    const [busy,wait]=R.useState(false), [warning,warn]=R.useState("");
    const [choice,pick]=R.useState(mode==="log"||mode==="finish"?null:isDraft?draft.choice??null:null);
    const [accepted,accept]=R.useState(false);
    const [confirmation,setConfirmation]=R.useState(null), [response,setResponse]=R.useState(null);
    const [topicOpen,setTopicOpen]=R.useState(false),[moreTopics,setMoreTopics]=R.useState(false);
    const working=R.useRef(false);
    const admin=data.profile.role==="manager";
    const quick=mode==="log"||mode==="finish"||(mode==="edit"&&["completed","partial"].includes(plan?.status));
    const submitStatus=mode==="edit"&&quick?plan.status:quick?"completed":form.status;
    const usable=new Set(data.batches.filter(valid).map(b=>b.id));
    const subjects=new Map(data.teachersConfig.map(u=>[u.id,u.subject]));
    const assignments=data.assignments.filter(a=>{
      const subject=admin?subjects.get(a.teacher_id):data.profile.subject_id;
      return (a.teacher_id===form.teacher) && (valid(a)&&usable.has(a.batch_id)&&
        (!subject||subject===a.subject_id)&&data.teachers.some(v=>v.id===a.teacher_id&&!v.archived)||a.id===plan?.assignment_id);
    });
    const a=assignments.find(a=>a.id===form.assignment);
    const batchChips=TP.uxOrder(assignments.map(a=>a.id),[form.assignment,...(remember&&Array.isArray(TP.read(recentKey))?TP.read(recentKey):[])]).slice(0,6).map(id=>assignments.find(a=>a.id===id));
    const topics=a?TP.topics(data,a.batch_id,a.subject_id):[];
    const recent=a?data.plans.filter(p=>p.assignment_id===a.id && ["completed","partial"].includes(p.status) && (p.actual_topic||p.planned_topic)).reduce((best,p)=>!best||String(p.actual_at||p.planned_at)>String(best.actual_at||best.planned_at)?p:best,null):null;
    const recentTopic=recent&&topics.find(r=>r.id===recent.syllabus_id);
    const suggested=quick?(mode==="log"?recentTopic||(!recent?TP.suggest(topics,data.progress):null):null):TP.suggest(topics,data.progress);
    const selected=form.topic??suggested?.id??"";
    const subject=topics.find(r=>r.id===selected) || (selected && selected===plan?.syllabus_id?data.syllabus.find(r=>r.id===selected):null);
    const recentText=quick&&mode==="log"&&form.topic==null&&!form.manual&&!subject?(recent?.planned_topic||recent?.actual_topic||""):"";
    const title=(subject?.topic||form.manual||recentText).trim();
    const topicText=subject?TP.title(subject):form.manual||recentText;
    function topicChanged(e){
      const name=e.target.value;
      const matches=topics.filter(r=>TP.title(r)===name||r.topic===name);
      change({manual:name,topic:matches.length===1?matches[0].id:""});setMoreTopics(false);setTopicOpen(true);
    }
    const taught=quick||["completed","partial"].includes(form.status);
    const scheduled=data.plans.filter(p=>a && p.assignment_id===a.id && !plan &&
      (p.status==="running" || (["planned","rescheduled"].includes(p.status) && TP.day(timeOf(p))===dayNow())));
    const selectedPlan=plan||scheduled.find(p=>p.id===choice);
    const requiresChoice=!quick && scheduled.length>0 && !plan && choice===null;
    const change=patch=>{
      const updated={...form,...patch};
      set(updated);warn("");
      if(remember&&!TP.write(scope,updated))warn(t("Draft could not be stored on this device.","ड्राफ्ट सहेजा नहीं जा सका।"));
    };
    function resetAssignment(id,teacher=form.teacher) {
      pick(null);setTopicOpen(false);setMoreTopics(false);
      change({teacher,assignment:id,choice:null,topic:null,manual:"",actual:"",note:""});
      if(id&&remember&&mode==="log"&&data.profile.role==="teacher")TP.write(owner+"last."+data.session.id,id);
    }
    function applyPlan(id) {
      pick(id);
      const p=scheduled.find(row=>row.id===id);
      change({choice:id,topic:p?.syllabus_id??null,manual:p?.planned_topic||"",planned:TP.toLocal(p?.planned_at)||dateNow(),note:p?.tough_note||""});
    }
    function clear() {
      TP.write(scope,null);setRestored(false);set({...initial,id:plan?.id||TP.id()});pick(null);warn("");
    }
    async function submit(e) {
      e.preventDefault();
      if(working.current)return;
      
      if(choice&&!selectedPlan)return warn(t("That plan changed. Clear the draft and reopen its latest version.","योजना बदल गई है। ड्राफ्ट हटाकर नवीनतम रिकॉर्ड खोलें।"));
      if(!a||!title||requiresChoice)return warn(t("Choose a batch, a class and a topic.","बैच, कक्षा और विषय चुनें।"));
      if(taught && !(plan && Number(form.lectures)===Number(plan.lectures_taken)) && (!Number.isInteger(Number(form.lectures)) || Number(form.lectures)<1 || Number(form.lectures)>10000))return warn(t("Enter a whole lecture count from 1 to 10000.","1 से 10000 तक पूर्ण लेक्चर संख्या दर्ज करें।"));
      if(taught && form.time>dateNow())return warn(t("Choose a time in the past or plan a future class.","पिछला समय चुनें या आगे की कक्षा की योजना बनाएँ।"));
      if(selected && !subject) return warn(t("Choose an available topic.","उपलब्ध विषय चुनें।"));
      if(selectedPlan?.status==="running" && form.status==="running")return warn(t("This class is already running.","यह कक्षा पहले से चल रही है।"));
      const record={assignment_id:a.id,syllabus_id:subject?.id||"", planned_topic:title,
        planned_at:!quick&&form.status==="planned"?TP.toISO(form.planned):selectedPlan?.planned_at||TP.toISO(taught?form.time:form.planned),
        status:submitStatus, actual_at:taught?TP.toISO(form.time):form.status==="running"?new Date().toISOString():null,
        actual_topic:taught?form.actual.trim()||title:"",tough_note:taught?form.note.trim():"",
        lectures_taken:taught?Number(form.lectures):0,rescheduled_at:!quick&&form.status==="rescheduled"?TP.toISO(form.rescheduled):null,
        video:taught&&form.video};
      const req={session:data.session.id,id:selectedPlan?.id||form.id,original:selectedPlan?.id||"",
        version:selectedPlan?.version||0,record};
      if(quick&&(admin||mode!=="log")){setConfirmation(req);return;}
      await deliver(req);
    }
    async function deliver(req){
      if(working.current)return;
      const record=req.record;
      setConfirmation(null);working.current=true;wait(true);warn("");
      try{
        let result,cleared=false;
        function stored(){
          if(cleared)return;
          cleared=true;
          TP.write(scope,null);
          if(remember){
            TP.write(owner+"last."+data.session.id,a.id);
            const old=TP.read(recentKey);
            TP.write(recentKey,[...new Set([a.id,...(Array.isArray(old)?old:[])])].slice(0,8));
          }
          if(quick)TP.tapFeedback();
        }
        try{result=await save(req,quick?(key)=>{stored();setResponse({ok:true,queued:true,key,syncing:online})}:undefined)}catch(e){
          if(!e.duplicate||!confirm(t("A similar lecture exists. Save as a separate class?","ऐसा ही लेक्चर मौजूद है। अलग कक्षा सहेजें?")))throw e;
          result=await save({...req,record:{...record,distinct:true}});
        }
        stored();
        if(quick)setResponse({ok:true,queued:result?.queued===true,key:result?.key});else close();
      } catch(err){warn(err.message);if(quick)setResponse({ok:false,message:err.message})}
      finally{working.current=false;wait(false)}
    }
    const heading=mode==="plan"?t("Plan a class","कक्षा की योजना"):mode==="start"?t("Start a class"):mode==="finish"?t("Finish class"):plan?t("Update class","कक्षा बदलें"):t("Log a class");
    const planningEdit=mode==="edit" && ["planned","rescheduled","running","cancelled"].includes(plan?.status);
    const label=mode==="start"?t("Start class"):mode==="finish"?t("Finish class"):plan?t("Save changes","बदलाव सहेजें"):t("Submit class");
    if(quick&&(response||busy)){
      const waiting=!response, failed=response?.ok===false, key=response?.key;
      const row=key&&pendingRows.find(r=>r.key===key);
      const confirmed=response?.ok&&(!response.queued||receipts[key]==="confirmed");
      const removed=receipts[key]==="removed";
      const review=!confirmed&&!!row?.review;
      const syncing=!waiting&&!confirmed&&!review&&!removed&&(key?sending===key:response?.syncing);
      const status=failed?"failed":waiting?"saving":confirmed?"confirmed":removed?"removed":review?"review":syncing?"syncing":"queued";
      const caption=failed?t("Submission failed","कक्षा जमा नहीं हुई"):confirmed?t("Thanks!","धन्यवाद!"):waiting?t("Saving class…","कक्षा सहेज रहे हैं…"):
        review?t("Needs review","जाँच आवश्यक"):removed?t("Local copy removed","स्थानीय कॉपी हटाई गई"):t("Saved on device","डिवाइस पर सहेजा गया");
      const detail=failed?response.message:confirmed?t("Your response has been submitted successfully.","आपका जवाब सफलतापूर्वक दर्ज हुआ।"):
        waiting?t("Please keep this screen open.","कृपया यह स्क्रीन खुली रखें।"):
        review?t("Sheets has not confirmed this class. Open the dashboard to review or retry.","शीट ने पुष्टि नहीं की। डैशबोर्ड पर जाँचें या पुनः कोशिश करें।"):
        removed?t("This local copy was removed. Check your class report for the final status.","स्थानीय कॉपी हट गई। अंतिम स्थिति रिपोर्ट में देखें।"):
        syncing?t("Syncing with Sheets. You can log another class now.","शीट से सिंक हो रहा है। आप अगली कक्षा दर्ज कर सकते हैं।"):
        !online?t("Waiting for Sheets confirmation. Sync will resume when you reconnect.","शीट की पुष्टि बाकी है। ऑनलाइन होते ही सिंक होगा।"):
        t("Waiting for Sheets confirmation. Your class is queued for sync.","शीट की पुष्टि बाकी है। कक्षा सिंक कतार में है।");
      const icon=confirmed?h("svg",{viewBox:"0 0 24 24",width:28,height:28,fill:"none"},h("path",{d:"M5 13l5 5L20 6",stroke:"currentColor",strokeWidth:3,strokeLinecap:"round",strokeLinejoin:"round"})):
        waiting||syncing?null:review||removed||failed?"!":"↑";
      return h(Modal,{key:"receipt",title:caption,close:waiting?()=>{}:failed?()=>setResponse(null):close,receipt:true},
        h("div",{className:"tp-receipt", "data-state":status},
          !waiting&&h("button",{type:"button",className:"tp-receipt-close","aria-label":t("Close","बंद करें"),onClick:failed?()=>setResponse(null):close},
            h("svg",{viewBox:"0 0 24 24",width:18,height:18,fill:"none","aria-hidden":true},h("path",{d:"M6 6l12 12M18 6L6 18",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round"}))),
          h("div",{role:"status","aria-live":"polite","aria-atomic":"true"},
            h("div",{className:"tp-receipt-icon","aria-hidden":true},icon),
            h("h2",null,caption),h("p",null,detail),
            confirmed&&h("span",{className:"tp-receipt-state"},t("Confirmed in Google Sheets","Google Sheets में पुष्टि हुई")),
            !waiting&&!failed&&!confirmed&&!removed&&h("span",{className:"tp-receipt-state"},review?t("Action required","कार्रवाई आवश्यक"):t("Sheets confirmation pending","शीट की पुष्टि बाकी है"))),
          !waiting&&h("div",{className:"tp-receipt-actions"},
            failed?btn(t("Back to form","फॉर्म पर वापस"),()=>setResponse(null),"primary tp-receipt-primary"):review||removed?null:btn(t("Submit other response","एक और कक्षा दर्ज करें"),()=>options.another?.(),"primary tp-receipt-primary"),
            !failed&&btn(t("Back to dashboard","डैशबोर्ड पर वापस"),()=>options.dashboard?options.dashboard():close(),"secondary tp-receipt-secondary"))));
    }
    if(response)return h(Modal,{title:response.ok?(response.queued?t("Saved on device"):t("Class submitted")):t("Submission failed"),close:()=>response.ok?close():setResponse(null)},h("p",{role:"status"},response.ok?(response.queued?t("Waiting for Sheets confirmation. Your class is queued for sync."):t("Class saved in Sheets.")):response.message),btn(response.ok?t("Submit other response","एक और कक्षा दर्ज करें"):t("Back to form"),()=>response.ok?options.another?.():setResponse(null),"primary"),response.ok&&btn(t("Back to dashboard","डैशबोर्ड पर वापस"),()=>options.dashboard?options.dashboard():close(),"link"));
    if(confirmation)return h(Modal,{title:t("Confirm submission"),close:()=>setConfirmation(null)},h("p",null,TP.name(data.teachers,a.teacher_id)+" · "+TP.name(data.batches,a.batch_id)+" · "+TP.name(data.subjects,a.subject_id)),h("p",null,title+" · "+form.lectures+" lectures"),scheduled.length>0&&h("p",null,t("This batch has an open class. This will log a separate class.")),h("div",{className:"actions"},btn(t("Cancel"),()=>setConfirmation(null),"secondary"),btn(t("Confirm"),()=>deliver(confirmation),"primary")));
    return h(Modal,{title:heading,close:()=>!busy&&close()},h("form",{onSubmit:submit,className:"lesson-form"+(quick?" seven":"")},
      restored&&h("div",{className:"v-strip"},t("Draft restored","ड्राफ्ट वापस मिला"),btn(t("Reset"),clear,"link small")),
      quick?h(R.Fragment,null,
        !assignments.length&&h("p",null,t("No batch assigned yet. Ask your admin to assign one.","अभी बैच नहीं मिला है। एडमिन से बैच देने को कहें।")),
        admin&&h(Select,{label:t("Teacher"),rows:data.teachers.filter(r=>r.role==="teacher"&&valid(r)),required:true,value:form.teacher,onChange:e=>{const id=e.target.value;resetAssignment("",id)}}),
        h("div",{className:"quick-pair"},
          h(Select,{label:t("Batch"),rows:assignments,value:a?.id||"",required:true,
            describe:r=>TP.name(data.batches,r.batch_id),
            onChange:e=>{const row=assignments.find(b=>b.id===e.target.value);resetAssignment(row?.id||"",row?.teacher_id||form.teacher)}}),
          field(t("Subject"),{readOnly:true,value:TP.name(data.subjects,a?.subject_id||(admin?subjects.get(form.teacher):data.profile.subject_id))})),
        
        mode==="log"&&batchChips.length>0&&h("div",{className:"ux-batch-chips",role:"group","aria-label":t("Quick batches","बैच जल्दी चुनें")},
          batchChips.map(row=>btn(TP.name(data.batches,row.batch_id),()=>{if(row.id!==a?.id)resetAssignment(row.id,row.teacher_id)},"secondary small",{
            key:row.id,"aria-pressed":row.id===a?.id,title:TP.name(data.subjects,row.subject_id)}))),
        h("div",{className:"topic-picker"},
          field(t("Class topic","कक्षा का विषय"),{required:true,maxLength:300,value:topicText,placeholder:t("Search or type topic"),onFocus:()=>setTopicOpen(true),onChange:topicChanged}),
          h("div",{className:"actions"},btn(t("Choose topic"),()=>setTopicOpen(v=>!v),"secondary small"),btn(t("Clear topic"),()=>{change({topic:"",manual:""});setTopicOpen(true)},"link small")),
          topicOpen&&(()=>{
            const query=subject?"":form.manual.trim().toLowerCase();
            const rows=topics.filter(r=>!query||TP.title(r).toLowerCase().includes(query)||r.topic.toLowerCase().includes(query));
            const byId=new Map(rows.map(r=>[r.id,r]));
            const ranked=TP.uxOrder([...byId.keys()],[recentTopic?.id,suggested?.id]).map(id=>byId.get(id));
            return h("div",{className:"topic-options"},ranked.slice(0,moreTopics?ranked.length:24).map(r=>btn(TP.title(r),()=>{change({topic:r.id,manual:r.topic});setTopicOpen(false);setMoreTopics(false)},"secondary small",{key:r.id,"aria-pressed":r.id===selected})),
              !moreTopics&&ranked.length>24&&btn(t("Show all matching topics","सभी मिलते विषय")+" ("+ranked.length+")",()=>setMoreTopics(true),"link small"),
              !ranked.length&&h("small",null,t("No matching syllabus topic. You can type a topic manually.","कोई मिलान नहीं। विषय खुद लिख सकते हैं।")));
          })())):
      h(R.Fragment,null,admin&&h(Select,{label:t("Teacher"),rows:data.teachers.filter(r=>r.role==="teacher" && valid(r)),required:true,value:form.teacher,
        onChange:e=>{const id=e.target.value, rows=data.assignments.filter(a=>a.teacher_id===id&&valid(a));resetAssignment(rows.length===1?rows[0].id:"",id)}}),
      h(Select,{label:t("Batch and subject","बैच और विषय"),rows:assignments,required:true,value:form.assignment,
        describe:r=>TP.name(data.batches,r.batch_id)+" · "+TP.name(data.subjects,r.subject_id),onChange:e=>resetAssignment(e.target.value)}),
      form.teacher&&!assignments.length&&h("p",null,t("Assign a batch before logging a class.","पहले बैच आवंटित करें।")),
      scheduled.length>0&&h("label",null,t("Class record","कक्षा का रिकॉर्ड"),
        h("select",{value:choice??"choose",onChange:e=>applyPlan(e.target.value)},
          h("option",{value:"choose",disabled:true},t("Choose an existing plan or a new class","योजना चुनें या नई कक्षा जोड़ें")),
          h("option",{value:""},t("New class","नई कक्षा")),
          scheduled.map(p=>h("option",{key:p.id,value:p.id},t(TP.status[p.status])+" · "+p.planned_topic+" · "+TP.format(p.actual_at||timeOf(p)))))),
      topics.length>0&&h(Select,{label:t("Syllabus chapter / topic","अध्याय / विषय"),rows:topics,describe:TP.title,
        empty:t("Manual topic","खुद विषय लिखें"),value:selected,onChange:e=>change({topic:e.target.value,manual:""})}),
      subject?h("div",{className:"hint-panel"},
        h("span",null,form.topic==null?t("Suggested next topic","अगला सुझाया गया विषय"):t("Topic progress","विषय की प्रगति")),
        h(Progress,{data,topicId:subject.id})):
        field(t("Class topic","कक्षा का विषय"),{required:true,maxLength:300,value:form.manual,onChange:e=>change({manual:e.target.value})}),
      planningEdit&&h("div",{className:"actions"},
        btn(t("Mark completed","पूरा करें"),()=>change({status:"completed"}),"secondary small"),
        btn(t("Reschedule","समय बदलें"),()=>change({status:"rescheduled"}),"secondary small"),
        btn(t("Cancel planned class","कक्षा रद्द करें"),()=>change({status:"cancelled"}),"secondary small"),
        h("small",null,t(TP.status[form.status])))),
      quick&&subject&&(()=>{
        const total=Number(subject.planned_lectures);
        if(!(total>0))return null;
        const count=Number(data.progress.find(row=>row.syllabus_id===subject.id)?.lectures_taken)||0;
        const ratio=Math.max(0,Math.min(1,count/total)), pct=Math.round(100*ratio);
        return h("section",{className:"lecture-meter log-meter119"},
          h("div",null,h("strong",null,subject.topic),h("b",null,pct+"%")),
          h("progress",{key:subject.id,role:"progressbar","aria-label":subject.topic,"aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":pct,value:Math.max(0,Math.min(count,total)),max:total}),
          h("small",null,t(count+" of "+total+" lectures completed",total+" में से "+count+" लेक्चर पूरे")));
      })(),
      taught&&h(R.Fragment,null,

        h("div",{className:"take-row"},
          h("label",null,quick?t("Lectures taken today","आज लिए गए लेक्चर"):t("Lectures taken","लेक्चर संख्या"),
            h("span",{className:"step-field"},
              btn("−",()=>change({lectures:Math.max(1,Math.ceil(Number(form.lectures))-1)}),"secondary small",{"aria-label":t("Fewer lectures","लेक्चर घटाएँ")}),
              h("input",{type:"number",min:1,step:plan && Number(form.lectures)===Number(plan.lectures_taken) && !Number.isInteger(Number(form.lectures))?"any":1,max:10000,required:true,value:form.lectures,onChange:e=>change({lectures:e.target.value})}),
              btn("+",()=>change({lectures:Math.min(10000,Math.floor(Number(form.lectures))+1)}),"secondary small",{"aria-label":t("More lectures","लेक्चर बढ़ाएँ")}))),
          h("label",{className:"check-line"},h("input",{type:"checkbox",checked:form.video,onChange:e=>change({video:e.target.checked})}),t("Video lecture recorded","वीडियो रिकॉर्ड किया"))),
        field(t("What did you cover? (optional)","क्या पढ़ाया? (वैकल्पिक)"),{value:form.actual,placeholder:(!quick&&title)||t("Coverage notes","विवरण"),maxLength:2000,onChange:e=>change({actual:e.target.value})}),
        h(TimePick,{label:t("Class date and time (IST)"),value:form.time,onChange:time=>change({time})}),
        !quick&&h("details",{open:!!form.note||accepted,onToggle:e=>accept(e.currentTarget.open)},
          h("summary",null,t("Follow-up note","दोबारा समझाने के लिए नोट")),h("textarea",{maxLength:2000,value:form.note,onChange:e=>change({note:e.target.value})}))),
      !quick&&form.status==="planned"&&field(t("Scheduled for (IST)","तय समय (IST)"),{type:"datetime-local",required:true,value:form.planned,onChange:e=>change({planned:e.target.value})}),
      !quick&&form.status==="rescheduled"&&field(t("New date and time (IST)","नई तारीख और समय (IST)"),{type:"datetime-local",required:true,value:form.rescheduled,onChange:e=>change({rescheduled:e.target.value})}),
      !navigator.onLine&&h("p",{className:"notice"},remember?t("This class will sync when you reconnect.","इंटरनेट मिलते ही सिंक होगा।"):TP.noCache()),
      warning&&h("p",{role:"alert"},warning),
      h("div",{className:"save-row"},h("button",{className:"primary",disabled:busy||!a||requiresChoice},busy?t("Saving…"):label),
        remember&&!quick&&btn(t("Clear draft","ड्राफ्ट हटाएँ"),clear,"link small",{disabled:busy}))));
  }
  TP.ClassForm=ClassForm;
})();
