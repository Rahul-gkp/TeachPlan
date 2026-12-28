// Fast path. No chart package, timer loop or separate request for the default view.
(() => {
  const {React:R,h,btn,tr:t,field}=TP;
  const day=(date,n)=>new Date(Date.parse(date)+n*86400000).toISOString().slice(0,10);
  const monday=date=>day(date,-((new Date(date).getUTCDay()+6)%7));
  const prefs=()=>TP.read("theme")||"system";
  function applyTheme(){
    const dark=prefs()==="dark"||prefs()==="system"&&window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    document.documentElement.setAttribute?.("data-tone",dark?"dark":"light");
  }
  window.matchMedia?.("(prefers-color-scheme: dark)")?.addEventListener?.("change",applyTheme);
  applyTheme();
  function Theme() {
    const [value,set]=R.useState(prefs);
    const change=()=>{const next=({system:"dark",dark:"light",light:"system"})[value];TP.write("theme",next);set(next);applyTheme()};
    const label=t("Theme","रंग")+" · "+({dark:t("Dark","गहरा"),light:t("Light","हल्का"),system:t("System","सिस्टम")})[value];
    return btn(h("svg",{viewBox:"0 0 24 24",width:17,height:17,fill:"none",stroke:"currentColor",strokeWidth:1.8,"aria-hidden":true},
      value==="system"?h("path",{d:"M3 4h18v13H3z M8 21h8 M12 17v4"}):value==="dark"?h("path",{d:"M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z"}):
      h("path",{d:"M12 7a5 5 0 1 0 .01 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"})),change,"secondary small theme111",{title:label,"aria-label":label});
  }
  const reduced=()=>document.hidden||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  function visible(node,start){
    if(!node||reduced()||!window.IntersectionObserver){start(false);return}
    const io=new IntersectionObserver(entries=>{if(entries.some(x=>x.isIntersecting)){io.disconnect();start(!reduced())}});
    io.observe(node);return ()=>io.disconnect();
  }
  function Count({value,suffix=""}){
    const ref=R.useRef(null),last=R.useRef(0);
    R.useEffect(()=>{
      const el=ref.current,old=last.current;
      let frame;last.current=value;
      if(old===value||!el)return;
      const stop=visible(el,animate=>{
        if(!animate)return;
        const start=performance.now();
        function run(now){
          const f=reduced()?1:Math.min(1,Math.max(0,(now-start)/400));
          el.textContent=(f===1?value:Math.round(old+(value-old)*(1-(1-f)**3)))+suffix;
          if(f<1)frame=requestAnimationFrame(run);
        }
        run(start);
      });
      const done=()=>{if(document.hidden){cancelAnimationFrame(frame);el.textContent=value+suffix}};
      document.addEventListener("visibilitychange",done);
      return ()=>{stop?.();cancelAnimationFrame(frame);document.removeEventListener("visibilitychange",done)};
    },[value,suffix]);
    return h("strong",{ref,"aria-label":value+suffix},value+suffix);
  }
  function Reveal({children,cls}){
    const ref=R.useRef(null);
    R.useEffect(()=>visible(ref.current,motion=>{if(motion)ref.current?.classList.add("appear111")}),[]);
    return h("section",{ref,className:"card "+cls},children);
  }
  const modules={};
  function load(name){
    return modules[name]||(modules[name]=new Promise((resolve,reject)=>{
      const script=document.createElement("script");script.src="./"+name+".js";script.onload=resolve;
      script.onerror=()=>{delete modules[name];reject(Error(t("Could not load this tool. Reconnect and try again.","इंटरनेट से जुड़कर फिर कोशिश करें।")))};
      document.head.append(script);
    }));
  }
  function Tool({kind,...props}){
    const [ready,set]=R.useState(!!TP.Tools),[error,warn]=R.useState("");
    R.useEffect(()=>{if(!ready)load("tools").then(()=>set(true)).catch(e=>warn(e.message))},[]);
    return ready?h(TP.Tools,{kind,...props}):h(TP.Modal,{title:"TeachPlan",close:props.close},error||t("Loading…","खुल रहा है…"));
  }
  function Widget({kind,props}){
    const [ready,set]=R.useState(()=>!!TP.WidgetViews),[error,warn]=R.useState("");
    const fetchWidget=()=>load("dashboard-widgets-v1111").then(()=>{
      if(!TP.WidgetViews)throw Error(t("Could not load widgets.","विजेट नहीं खुल सके।"));
      set(true);
    }).catch(e=>warn(e.message));
    R.useEffect(()=>{if(!ready)fetchWidget()},[]);
    if(ready&&TP.WidgetViews?.[kind])return h(TP.WidgetViews[kind],props);
    return error?h("div",{role:"status"},h("p",null,error),btn(t("Retry"),()=>{warn("");fetchWidget()},"secondary small")):
      h("div",{className:"ux-skeleton",role:"status","aria-label":t("Loading…")},h("i"),h("i"),h("i"));
  }
  function Dashboard({ctx,batches,report,open,manage}){
    const {data:d}=ctx,admin=d.profile.role==="manager",stats=d.stats;
    const today=TP.dayNow(),week=monday(today);
    const [period,pick]=R.useState("today"),[custom,setDates]=R.useState([today,today]);
    const [result,show]=R.useState(null),[error,warn]=R.useState(""),[panel,panelSet]=R.useState("");
    const [full,expand]=R.useState(false),[prefs,set]=R.useState(()=>TP.read(ctx.owner+"widgets")||{});
    const choices={today:t("Today"),yesterday:t("Yesterday","बीता कल"),week:t("This week"),month:t("This month"),custom:t("Custom","अन्य")};
    const [from,to]=({today:[today,today],yesterday:[day(today,-1),day(today,-1)],week:[week,today],month:[today.slice(0,7)+"-01",today],custom})[period];
    const remote=period!=="today";
    R.useEffect(()=>{
      let alive=true;warn("");show(null);
      if(!remote)return;
      if(!from||!to||from>to){warn(t("Check your dates.","तारीख जाँचें।"));return}
      const timer=setTimeout(()=>TP.api("academic111",{from,to}).then(x=>{if(alive)show(x)}).catch(e=>alive&&warn(e.message)),100);
      return ()=>{alive=false;clearTimeout(timer)};
    },[from,to,period,d.cursor?.rev,ctx.online]);
    R.useEffect(()=>{
      if(!full)return;
      const escape=e=>{if(e.key==="Escape")expand(false)};
      document.addEventListener("keydown",escape);return ()=>document.removeEventListener("keydown",escape);
    },[full]);
    const dates=Array.from({length:7},(_,i)=>day(to||today,i-6)).filter(date=>!remote||date>=from);
    const attendance=remote?result?.attendance||[]:d.attendance||[];
    const submitted=attendance.filter(r=>r.state==="submitted").length,pending=attendance.filter(r=>r.state==="pending").length;
    const days=remote?result?.days||{}:stats.days||{};
    const launch=(kind,seed={})=>{expand(false);manage(kind,seed)};
    const view=f=>{expand(false);report(f)};
    const widgets={bars:t("Lecture activity","लेक्चर गतिविधि"),rings:t("Syllabus progress","पाठ्यक्रम प्रगति"),heat:t("Batch activity","बैच गतिविधि"),line:t("Latest class activity","हाल की कक्षाएँ")};
    const visible=k=>prefs[k]!==false;
    const order=TP.uxOrder(Object.keys(widgets),prefs.order);
    function applyPrefs(next){set(next);TP.write(ctx.owner+"widgets",next)}
    function move(k,delta){
      const next=[...order],i=next.indexOf(k),j=i+delta;
      if(j<0||j>=next.length)return;
      [next[i],next[j]]=[next[j],next[i]];
      applyPrefs({...prefs,order:next});
    }
    const total=remote?result?.total:stats.today;
    const kpis=[[t("Lectures","लेक्चर"),total,"lime",()=>view({from,to}),choices[period]],
      [t(admin?"Batches":"My batches"),batches.length,"lavender",()=>launch("batches"),t("View batches")],
      ...(admin?[[t("Submitted","जमा किया"),submitted,"",()=>launch("monitor",{date:to,state:"submitted"}),TP.formatDate(to||today)],
        [t("Pending","बाकी"),pending,"warm111",()=>launch("monitor",{date:to,state:"pending"}),TP.formatDate(to||today)]]:
        [[t("This week"),stats.week,"",()=>view({from:week,to:today}),t("View report")],
          [t("This month"),stats.month,"",()=>view({from:today.slice(0,7)+"-01",to:today}),t("View report")]])];
    const buttons=[...(admin?[["admin",t("Admin tools","प्रशासन")]]:[]),["calendar",t("Calendar","कैलेंडर")],["weekly",t("Weekly summary","साप्ताहिक सारांश")],["compare",t("Compare batches","बैच तुलना")],
      ...(admin?[["monitor",t("Daily submissions","दैनिक सबमिशन")]]:[])];
    const msg=d.news?.[0];
    return h("div",{className:"board111"+(full?" full111":"")},
      d.reminder&&h("div",{className:"spread reminder111"},t("Your class update is due today.","आज की कक्षा का विवरण देना बाकी है।"),btn(t("Log class"),()=>open({mode:"log"}),"primary small")),
      msg&&btn(h("span",null,h("b",null,t("Announcement","सूचना")+"  ·  "),msg.text),()=>launch("inbox"),"news111"),
      h("div",{className:"toolbar111"},
        h("div",{className:"pills111"},Object.entries(choices).map(([k,v])=>btn(v,()=>pick(k),period===k?"small selected111":"small secondary",{key:k,"aria-pressed":period===k}))),
        h("div",{className:"pills111"},
          btn(t("Widgets","विजेट"),()=>panelSet(panel?"":"widgets"),"secondary small",{"aria-expanded":!!panel}),
          btn(full?t("Exit","वापस"):t("Expand","पूरा देखें"),()=>expand(!full),"secondary small"))),
      panel&&h("div",{className:"card ux-order"},order.map((k,i)=>h("div",{key:k},
        h("label",{className:"check-line"},h("input",{type:"checkbox",checked:visible(k),onChange:()=>applyPrefs({...prefs,[k]:!visible(k)})}),widgets[k]),
        btn("↑",()=>move(k,-1),"secondary small",{"aria-label":t("Move up","ऊपर")+" "+widgets[k],disabled:i===0}),
        btn("↓",()=>move(k,1),"secondary small",{"aria-label":t("Move down","नीचे")+" "+widgets[k],disabled:i===order.length-1}))),
        btn(t("Reset order","क्रम रीसेट करें"),()=>applyPrefs({...prefs,order:Object.keys(widgets)}),"link small")),
      period==="custom"&&h("div",{className:"quick-pair"},[0,1].map(i=>h("label",{key:i},i?t("To","तक"):t("From","से"),
        h("input",{type:"date",value:custom[i],max:today,onChange:e=>setDates(i?[from,e.target.value]:[e.target.value,to])})))),
      error&&h("p",{role:"alert"},error),
      h("div",{className:"kpis"},kpis.map(([label,value,cls,go,caption],i)=>
        h("button",{key:i,className:"stat tp-tap "+cls,onClick:go,disabled:remote&&!result&&i!==1},
          h("span",{className:"stat-label"},label),remote&&!result&&i!==1?h("strong",null,"…"):h(Count,{value:value||0}),
          h("span",{className:"cardlink"},caption+" ↗")))),
      h("div",{className:"pills111 shortcuts111"},buttons.map(([kind,label])=>btn(label,()=>launch(kind),"secondary small",{key:kind})),
        btn(t("Notifications","सूचनाएँ")+" · "+((d.news?.length||0)+Number(!!d.reminder)),()=>launch("inbox"))),
      !admin&&h("section",{className:"teacher111"},
        h("div",null,h("small",null,t("Your teaching overview","आपकी कक्षाओं का सारांश")),h("h2",null,
          stats.today+" "+t("lectures today","लेक्चर आज")),h("p",null,TP.name(d.subjects,d.profile.subject_id)+" · "+stats.week+" "+t("this week","इस सप्ताह"))),
        btn("+ "+t("Log a class"),()=>open({mode:"log"}),"primary",{disabled:!ctx.opened})),
      dates.length>0&&(visible("bars")||visible("heat"))&&h("small",{className:"period111"},t("Daily activity","दैनिक गतिविधि")+" · "+TP.formatDate(dates[0])+" – "+TP.formatDate(to||today)),
      TP.uxDaily(d,ctx.owner,view),
      h("div",{className:"charts111 ux-widgets"},order.filter(visible).map(k=>{
        const node=k==="bars"?((!remote||result)?h(Widget,{kind:k,props:{dates,days,report:view}}):h("div",{className:"ux-skeleton",role:"status","aria-label":t("Loading…")},h("i"),h("i"),h("i"))):
          k==="rings"?h(Widget,{kind:k,props:{data:d,report:view}}):k==="heat"?((!remote||result)?h(Widget,{kind:k,props:{rows:batches,dates,days,report:view}}):h("div",{className:"ux-skeleton",role:"status","aria-label":t("Loading…")},h("i"),h("i"),h("i"))):
          h(Widget,{kind:k,props:{data:d,report:view,manage:launch}});
        return h(TP.UXPanel,{key:k,id:k,owner:ctx.owner,title:widgets[k],cls:"ux-widget ux-"+k},node);
      })));
  }
  Object.assign(TP,{Theme,dayOffset:day,monday,Dashboard,Tool,load,WidgetReveal:Reveal});
})();
