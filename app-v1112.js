(() => {
  const {h,React:R,tr:t,btn,Modal}=TP;
  function Language({toggle}) {
    return btn(TP.language()==="hi"?"English":"हिन्दी",toggle,"secondary small lang-btn",{"aria-label":"English / हिन्दी"});
  }
  function Launch() {
    const ctx=TP.useSession();
    const [lang,update]=R.useState(TP.language());
    const toggle=()=>{if(TP.language()==="hi")update(TP.language("en"));
      else TP.load("hi").then(()=>update(TP.language("hi"))).catch(e=>ctx.warn(e.message))};
    R.useEffect(()=>{if(lang==="hi"&&!window.TPHindi)TP.load("hi").then(()=>update("hi-loaded")).catch(e=>ctx.warn(e.message))},[]);
    
    if(!ctx.data){
      if(ctx.busy&&ctx.session)return h(TP.Loading);
      return h(R.Fragment,null,h("div",{className:"login-language"},h(TP.Theme),h(Language,{toggle})),
        ctx.session?h("main",{className:"auth-page"},h("section",{className:"login-card"},h("h1",null,"TeachPlan"),
          h("p",{role:"alert"},ctx.alert),btn(t("Retry"),()=>ctx.refresh(true),"primary"),btn(t("Sign out"),()=>ctx.exit()))):
          h(TP.Login,{signIn:ctx.login,error:ctx.alert,busy:ctx.busy}));
    }
    return h(Workspace,{ctx,toggle,key:ctx.owner+ctx.data.session.id});
  }
  function Queue({ctx}) {
    const {pending,sending,resolve,online}=ctx;
    if(!pending.length)return null;
    return h("section",{className:"outbox","aria-live":"polite"},h("strong",null,t("On this device","इस डिवाइस पर")+" · "+pending.length),
      pending.map(row=>h("article",{key:row.key,className:"entry"},
        h("div",null,h("strong",null,row.req.record.planned_topic),
          h("p",null,sending===row.key?t("Syncing…","सिंक हो रहा है…"):row.review?t("Needs review","जाँचें"):
            online?t("Waiting to sync","सिंक बाकी है"):t("Queued offline","ऑफलाइन सहेजा गया")),
          h("small",null,[TP.describe(ctx.data,row.req.record.assignment_id),t(TP.status[row.req.record.status]),
            row.req.record.lectures_taken||"",row.req.record.actual_topic].filter(Boolean).join(" · ")),
          row.message&&h("p",{role:row.review?"alert":"status"},t(row.message))),
        h("div",{className:"actions"},
          row.duplicate&&btn(t("Save separately","अलग सहेजें"),()=>resolve(row,false,true).catch(e=>ctx.warn(e.message)),"primary small",{disabled:!online||!!sending}),
          btn(t("Retry"),()=>resolve(row).catch(e=>ctx.warn(e.message)),"secondary small",{disabled:!online||!!sending}),
          btn(t("Remove"),()=>resolve(row,true).catch(e=>ctx.warn(e.message)),"link small",{disabled:!!sending})))));
  }
  function Workspace({ctx,toggle}) {
    const {data,session,online,lastTime,updating,alert,notice,refresh,refreshKey,remember,owner,pending}=ctx;
    const admin=data.profile.role==="manager";
    const [tab,select]=R.useState("dashboard"),[form,open]=R.useState(null),[dialog,popup]=R.useState("");
    const [tool,display]=R.useState(null),[narrow,collapse]=R.useState(()=>!!TP.read("narrow"));
    const manage=(kind,seed={})=>display({kind,seed});
    const [compact,density]=R.useState(()=>TP.read(owner+"compact")===true);
    const touch=R.useRef(null);
    const [pull,showPull]=R.useState(false);
    const [upgrade,upgradeReady]=R.useState(!!window.tpUpgradeReady);
    R.useEffect(()=>{const changed=()=>upgradeReady(!!window.tpUpgradeReady);window.addEventListener("tp-upgrade-ready",changed);return ()=>window.removeEventListener("tp-upgrade-ready",changed)},[]);
    const [initial,filter]=R.useState({}),[installed,offer]=R.useState(window.tpInstallPrompt);
    const labels={dashboard:t("Dashboard"),plans:t("Class plans"),syllabus:t("Syllabus"),setup:t("Manage setup")};
    const tabs=Object.keys(labels).filter(k=>admin||k!=="setup");
    R.useEffect(()=>{
      if(tab!=="dashboard"||form||dialog||tool||!online)return;
      let stopped=false;
      async function poll(){
        if(!document.hidden)await refresh();
        if(!stopped)timer=setTimeout(poll,45000);
      }
      let timer=setTimeout(poll,45000);
      return ()=>{stopped=true;clearTimeout(timer)};
    },[tab,form,dialog,tool,online]);
    R.useEffect(()=>{const on=()=>offer(window.tpInstallPrompt);window.addEventListener("tp-install",on);return ()=>window.removeEventListener("tp-install",on)},[]);
    function go(page,query={}) {
      select(page);filter(query);window.scrollTo(0,0);
    }
    function touchStart(e){
      touch.current=null;
      if(form||dialog||tool||!window.matchMedia?.("(max-width:720px)")?.matches||e.touches.length!==1||
        e.target.closest?.("button,input,select,textarea,a,dialog,.tp-recent-scroll,.topic-options,.shortcuts111,.ux-batch-chips,.matrix111,.graph111,.scroll-table"))return;
      const p=e.touches[0];
      if(p.clientX<22||p.clientX>window.innerWidth-22)return;
      touch.current={x:p.clientX,y:p.clientY,top:(window.scrollY||0)<=4};
    }
    function touchMove(e){
      const start=touch.current,p=e.touches[0];
      if(!start||!p||e.touches.length!==1){touch.current=null;showPull(false);return}
      const dy=p.clientY-start.y;
      if(start.top&&dy>45&&dy>Math.abs(p.clientX-start.x)*1.5&&online&&!updating)showPull(true);
    }
    function touchEnd(e){
      const start=touch.current,p=e.changedTouches[0];
      touch.current=null;showPull(false);
      if(!start||!p||form||dialog||tool)return;
      const action=TP.uxGesture(start,{x:p.clientX,y:p.clientY},window.scrollY||0);
      if(action==="refresh"&&online&&!updating){refresh(true);return}
      const next=tabs[tabs.indexOf(tab)+(action==="next"?1:action==="previous"?-1:0)];
      if(next&&next!==tab)go(next);
    }
    const canEdit=p=>!pending.some(row=>row.req.id===p.id);
    const report=query=>go("plans",query);
    const log=()=>open({mode:"log"});
    const signout=()=>popup("signout");
    const setupRefresh=()=>refresh(true);
    const batches=data.batches.filter(b=>!b.archived&&(admin||data.assignments.some(a=>a.batch_id===b.id&&!a.archived)));
    const serverTime=lastTime?new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",hour:"numeric",minute:"2-digit"}).format(new Date(lastTime)):"";
    const start=()=>open({mode:"start"});
    return h("div",{className:"shell"+(narrow?" narrow111":"")+(compact?" compact1111":"")},
      h("aside",{className:"sidebar"},
        h("div",{className:"brand"},h("span",{className:"tp-logo",role:"img","aria-label":"Momentum"})),
        btn(narrow?"»":"«  "+t("Collapse","छोटा करें"),()=>{collapse(!narrow);TP.write("narrow",!narrow)},"fold111",{"aria-label":t("Toggle sidebar","साइडबार बदलें")}),h("nav",{"aria-label":t("Workspace")},tabs.map(k=>h("button",{key:k,title:labels[k],"aria-label":labels[k],className:tab===k?"active":"",onClick:()=>go(k),"aria-current":tab===k?"page":undefined},
          h("span",{className:"nav-glyph"},h(TP.Icon,{name:k})),labels[k]))),
        h("div",{className:"side-foot"},h("strong",null,"TeachPlan"),h("small",null,"V11.1.12 · "+t(data.session.name)))),
      h("main",{className:"workspace",onTouchStart:touchStart,onTouchMove:touchMove,onTouchEnd:touchEnd,onTouchCancel:()=>{touch.current=null;showPull(false)}},
        pull&&h("div",{className:"ux-pull",role:"status"},t("Pull down to refresh","रीफ्रेश के लिए नीचे खींचें")),
        h("div",{className:"topbar"},
          h(TP.Identity,{name:data.profile.name,role:admin?t("Admin"):t("Teacher")}),
          h("div",{className:"actions"},
            h(TP.Theme),h(Language,{toggle}),btn(compact?t("Comfortable","आरामदायक"):t("Compact","संक्षिप्त"),()=>{density(!compact);TP.write(owner+"compact",!compact)},"secondary small",{"aria-pressed":compact}),btn(t("Refresh"),()=>refresh(true),"secondary small",{disabled:updating||!online}),
            btn(t("Sign out"),signout,"secondary small"+(admin?"":" hide-mobile")))),
        h("div",{className:"page-head"},
          h("span",{role:"img",className:"tp-logo tp-head-logo","aria-label":"Momentum"}),
          h("div",{className:"title11"},
            h("small",null,t(admin?"Admin workspace":"Teacher workspace")+" · "+TP.formatDate(TP.dayNow())),
            h("h1",null,labels[tab])),
          h("div",{className:"actions"},
            installed&&btn(t("Install app","ऐप इंस्टॉल करें"),async()=>{await installed.prompt();offer(null);window.tpInstallPrompt=null}),
            admin&&tab==="dashboard"&&btn(t("Assign a batch","बैच आवंटित करें"),()=>manage("assign"),"secondary",{disabled:!online}),
            (tab==="dashboard"||tab==="plans")&&btn(t("Start class"),start,"secondary",{disabled:!ctx.opened}),
            tab==="plans"&&btn(t("Plan a class","कक्षा की योजना"),()=>open({mode:"plan"}),"secondary"),(tab==="dashboard"||tab==="plans")&&btn("+ "+t("Log a class"),log,"primary log-action",{disabled:!ctx.opened}))),
        h("div",{className:"connection"},
          h("span",{className:"signal "+(online?"ok":"")}),
          h("span",null,!online?t("Offline"):updating?t("Updating…"):t("Online")),
          lastTime&&h("span",null,t("Last checked","आखिरी जाँच")+" "+(TP.day(new Date(lastTime).toISOString())!==TP.dayNow()?TP.formatDate(lastTime)+" ":"")+serverTime+" IST"),
          h("span",{className:"ux-sync","aria-live":"polite",role:"status"},ctx.sending?t("Syncing…","सिंक हो रहा है…"):pending.length?pending.length+" "+t("pending sync","सिंक बाकी"):online?(ctx.opened?t("No pending sync","सिंक बाकी नहीं"):t("Checking sync…","सिंक जाँच रहे हैं…")):t("Offline","ऑफलाइन")),
          !remember&&h("span",null,t("Online saves only","केवल ऑनलाइन सेव")),
          !online&&h("span",null,t("Showing cached data","सहेजा डेटा दिख रहा है")),
          h("span",null,"V11.1.12")),
        upgrade&&h("p",{className:"notice",role:"status"},t("Update ready. After saving your classes, close every TeachPlan tab or installed app window, then reopen.","अपडेट तैयार है। कक्षाएँ सहेज कर TeachPlan की सभी टैब और ऐप विंडो बंद करें और फिर खोलें।")),
        alert&&h("p",{role:"alert"},alert),
        notice&&h("p",{className:"notice",role:"status"},notice),
        h(Queue,{ctx}),
        h("div",{className:"content"},
          tab==="dashboard"?h(Home,{ctx,admin,open,canEdit,batches,manage,report}):
          tab==="plans"?h(TP.Reports,{data,initial,edit:plan=>open({mode:"edit",plan}),refreshKey,canEdit,online,refresh}):
          tab==="syllabus"?h(R.Fragment,null,h("div",{className:"pills111"},btn(t("Chapter feedback","अध्याय की प्रतिक्रिया"),()=>manage("feedback"))),h(TP.Syllabus,{data,refresh:setupRefresh,logTopic:topic=>open({mode:"log",topic})})):
          admin&&h(R.Fragment,null,h("div",{className:"pills111"},btn(t("Admin tools","प्रशासन"),()=>manage("admin")),btn(t("Bulk assignments","एक साथ आवंटन"),()=>manage("bulk")),btn(t("Batches"),()=>manage("batches"))),h(TP.Setup,{data,refresh:setupRefresh})))),
      h(TP.Nav,{items:tabs,labels:{...labels,setup:t("Setup"),plans:t("Classes")},selected:tab,onSelect:k=>go(k),onAdd:log,onOut:admin?undefined:signout}),
      dialog==="signout"&&h(Modal,{title:t("Sign out"),close:()=>popup("")},
        h("p",null,pending.length?t("Sync or remove your pending classes before signing out.","साइन आउट से पहले बाकी कक्षाएँ सिंक करें या हटाएँ।"):
          t("This clears cached classes and drafts on this device.","इस डिवाइस के कैश और ड्राफ्ट साफ़ हो जाएँगे।")),
        h("div",{className:"actions"},btn(t("Cancel"),()=>popup("")),btn(t("Sign out"),()=>ctx.exit(),"primary",{disabled:!!pending.length||!!ctx.sending}))),
      tool&&h(TP.Tool,{...tool,key:tool.kind,ctx,manage,batches,report:q=>{display(null);report(q)},close:()=>display(null)}),
      form&&h(TP.ClassForm,{data,key:form.fresh||"class",options:{...form,another:()=>open({mode:"log",fresh:TP.id()}),dashboard:()=>{open(null);select("dashboard")}},owner,remember,save:ctx.save,pendingRows:ctx.pending,receipts:ctx.receipts,sending:ctx.sending,online:ctx.online,close:()=>open(null)}));
  }
  function Home({ctx,admin,open,canEdit,batches,manage,report}) {
    const {data:d}=ctx, s=d.stats;
    const [quickBusy,working]=R.useState("");
    async function quick(p,finish) {
      if(quickBusy||!canEdit(p))return;
      working(p.id);
      const status=finish?"completed":"running";
      const record={assignment_id:p.assignment_id,syllabus_id:p.syllabus_id||"",planned_topic:p.planned_topic,
        planned_at:p.planned_at,status,actual_at:new Date().toISOString(),actual_topic:finish?p.planned_topic:"",
        tough_note:p.tough_note||"",lectures_taken:finish?1:0,video:false};
      try{await ctx.save({session:d.session.id,id:p.id,original:p.id,version:p.version,record})}
      catch(e){ctx.warn(e.message)}finally{working("")}
    }
    const today=TP.dayNow(), now=new Date().toISOString(), when=p=>p.rescheduled_at||p.planned_at;
    const scheduled=d.plans.filter(p=>["planned","rescheduled"].includes(p.status));
    const upcoming=scheduled.filter(p=>when(p)>=now).sort((a,b)=>when(a).localeCompare(when(b)));
    const overdue=scheduled.filter(p=>when(p)<now).sort((a,b)=>when(b).localeCompare(when(a)));
    const recent=[...new Map(d.plans.filter(p=>["completed","partial"].includes(p.status)&&p.syllabus_id)
      .sort((a,b)=>a.actual_at.localeCompare(b.actual_at)).map(p=>[p.syllabus_id,p])).values()].sort((a,b)=>b.actual_at.localeCompare(a.actual_at)).slice(0,5);
    return h(R.Fragment,null,
      h(TP.Dashboard,{ctx,admin,open,manage,batches,report}),
      d.running?.length>0&&h(TP.UXPanel,{id:"running",owner:ctx.owner,title:t("Running now","चल रही कक्षाएँ"),cls:"running-card",lazy:false},
        d.running.map(r=>{
          const p=d.plans.find(p=>p.id===r.id);
          return h("article",{key:r.id,className:"entry"},
            h("div",null,h("strong",null,r.teacher+" · "+TP.name(d.batches,r.batch_id)+" · "+TP.name(d.subjects,r.subject_id)),
              h("p",null,r.topic),h("small",null,TP.format(r.started_at)+" IST")),
            p&&h("div",{className:"actions"},
              btn(t("Finish · 1 lecture","पूरा करें · 1 लेक्चर"),()=>quick(p,true),"primary small",{disabled:!canEdit(p)||!!quickBusy}),
              btn(t("Finish with details","विवरण के साथ पूरा करें"),()=>open({mode:"finish",plan:p}),"secondary small",{disabled:!canEdit(p)||!!quickBusy})));
        })),
      !admin&&!batches.length&&h("section",{className:"card"},h("h2",null,t("My batches")),h("p",null,t("No batch assigned yet.","अभी कोई बैच आवंटित नहीं है।")),btn(t("My batches"),()=>manage("batches"))),
      admin&&h(TP.UXPanel,{id:"insights",owner:ctx.owner,title:t("Institute overview","संस्थान की स्थिति"),cls:"ux-insights"},h(TP.Insights,{data:d,refresh:ctx.refresh,refreshKey:ctx.refreshKey,report})),
      (upcoming.length||overdue.length)?h("div",{className:"plan-grid"},
        [[t("Upcoming classes","आने वाली कक्षाएँ"),upcoming],[t("Awaiting update","अपडेट बाकी"),overdue]].map(([title,rows])=>rows.length?h(TP.UXPanel,{key:title,id:rows===upcoming?"upcoming":"overdue",owner:ctx.owner,title,lazy:false},rows.slice(0,4).map(p=>h("article",{key:p.id,className:"entry"},h("div",null,h("strong",null,p.planned_topic),h("p",null,TP.describe(d,p.assignment_id)),h("small",null,TP.format(when(p)))),
            h("div",{className:"actions"},btn(t("Start class"),()=>quick(p,false),"primary small",{disabled:!canEdit(p)||!!quickBusy}),
              btn(t("Edit"),()=>open({mode:"edit",plan:p}),"secondary small",{disabled:!canEdit(p)})))),
          btn(t("All records","सभी रिकॉर्ड"),()=>report({status:"all"}),"link small")):null)):null,
      h(TP.UXPanel,{id:"recent",owner:ctx.owner,title:t("Recent chapter progress","अध्याय की प्रगति"),cls:"recent-topics",actions:btn(t("View report")+" →",()=>report({}),"link small")},
        !recent.length&&h("p",null,t("Log a class with a syllabus topic to see progress here.","प्रगति के लिए पाठ्यक्रम से विषय चुनकर कक्षा दर्ज करें।")),
        h("div",{className:"tp-recent-scroll",tabIndex:0,role:"region","aria-label":t("Recent chapter progress","अध्याय की प्रगति")},recent.map(p=>{
          const a=d.assignments.find(r=>r.id===p.assignment_id), topic=d.syllabus.find(r=>r.id===p.syllabus_id);
          if(!a||!topic)return null;
          return h("article",{key:p.syllabus_id,className:"live-row"},
            h("div",null,h("strong",null,TP.title(topic)),h("p",null,TP.describe(d,p.assignment_id)),h("small",null,TP.format(p.actual_at)+" IST")),
            h(TP.Progress,{data:d,topicId:p.syllabus_id}),
            btn(t("Log class"),()=>open({mode:"log",topic}),"secondary small"));
        }))),
      !admin&&h(TP.UXPanel,{id:"insights",owner:ctx.owner,title:t("Batch progress","बैच प्रगति"),cls:"ux-insights"},h(TP.Insights,{data:d,refresh:ctx.refresh,refreshKey:ctx.refreshKey,report})));
  }
  const embed=document.querySelector('meta[name="teachplan-embed-origin"]')?.content||"";
  const allowed=TP.canEmbed(embed,location.ancestorOrigins,window.self!==window.top);
  TPReact.root(document.getElementById("app")).render(allowed?h(Launch):h("p",null,t("Open TeachPlan directly to continue.")));
  window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();window.tpInstallPrompt=e;window.dispatchEvent(new Event("tp-install"))});
  if("serviceWorker" in navigator && window.isSecureContext)
    navigator.serviceWorker.register("./sw.js",{scope:"./",updateViaCache:"none"}).then(reg=>{
      const announce=()=>{if(reg.waiting&&navigator.serviceWorker.controller){window.tpUpgradeReady=true;window.dispatchEvent(new Event("tp-upgrade-ready"));}};
      announce();
      reg.addEventListener("updatefound",()=>{const worker=reg.installing;worker?.addEventListener("statechange",announce)});
      let checked=Date.now();
      document.addEventListener("visibilitychange",()=>{if(!document.hidden&&navigator.onLine&&Date.now()-checked>900000){checked=Date.now();reg.update().catch(()=>{})}});
    }).catch(()=>console.warn("TeachPlan offline shell unavailable."));
})();
