// Deferred chart and activity widgets. Loaded as a card approaches the viewport.
(() => {
  const {React:R,h,btn,tr:t,WidgetReveal:Reveal}=TP;
  const num=(obj,keys)=>keys.reduce((sum,k)=>sum+(obj[k]?.total||0),0);
  function Activity({dates,days,report}) {
    const maximum=Math.max(1,...dates.map(x=>days[x]?.total||0));
    const fmt=new Intl.DateTimeFormat(TP.language()==="hi"?"hi-IN":"en-IN",{weekday:"short",timeZone:"UTC"});
    return h(Reveal,{cls:"bars111"},
      h("div",{className:"spread"},h("h2",null,t("Lecture activity","लेक्चर गतिविधि")),
        h("strong",null,num(days,dates)+" "+t("lectures","लेक्चर"))),
      h("div",{className:"graph111",style:{gridTemplateColumns:"repeat("+Math.max(1,dates.length)+",1fr)"}},dates.map(date=>{
        const total=days[date]?.total||0,label=TP.formatDate(date)+" · "+total;
        return h("button",{key:date,onClick:()=>report({from:date,to:date}),title:label,"aria-label":label},
          h("b",null,total),h("span",{className:"bar111"},h("i",{style:{height:100*total/maximum+"%"}})),
          h("span",null,fmt.format(new Date(date))),h("small",null,+date.slice(8)));
      })));
  }
  function Subjects({data,report}){
    const rings=R.useMemo(()=>{
      const results=new Map(), totals=new Map(data.progress.map(r=>[r.syllabus_id,r.lectures_taken]));
      const active=new Set(data.batches.filter(b=>!b.archived).map(b=>b.id));
      for(const row of data.syllabus){
        if(row.archived||!active.has(row.batch_id))continue;
        const g=results.get(row.subject_id)||{n:0,max:0};
        g.max+=Number(row.planned_lectures);g.n+=Math.min(Number(row.planned_lectures),totals.get(row.id)||0);
        results.set(row.subject_id,g);
      }
      return data.subjects.filter(s=>!s.archived&&results.get(s.id)?.max).map(s=>{
        const {n,max}=results.get(s.id);return {...s,n,max,p:Math.round(100*n/max)};
      });
    },[data]);
    return h(Reveal,{cls:"subjects111"},h("h2",null,t("Syllabus progress","पाठ्यक्रम प्रगति")),
      !rings.length&&h("p",null,t("Link syllabus topics to track progress.","प्रगति के लिए पाठ्यक्रम जोड़ें।")),
      h("div",{className:"rings111"},rings.map(s=>h("button",{key:s.id,onClick:()=>report({subject:s.id})},
        h("span",{className:"ring111"},h("svg",{viewBox:"0 0 64 64","aria-hidden":true},
          h("circle",{cx:32,cy:32,r:27}),h("circle",{cx:32,cy:32,r:27,pathLength:100,strokeDasharray:100,strokeDashoffset:100-s.p})),
          h("b",null,s.p+"%")),h("span",null,s.name),h("small",null,s.n+" / "+s.max)))));
  }
  function Heat({rows,days,dates,report}){
    const [q,set]=R.useState(""),[more,all]=R.useState(false);
    const list=rows.filter(b=>b.name.toLowerCase().includes(q.toLowerCase())).map(b=>({...b,values:dates.map(d=>days[d]?.batches[b.id]||0)}));
    list.sort((a,b)=>Math.max(...b.values)-Math.max(...a.values)||a.name.localeCompare(b.name,"en",{numeric:true}));
    return h("section",{className:"card heat111"},
      h("div",{className:"spread"},h("h2",null,t("Batch activity","बैच गतिविधि")),
        h("input",{type:"search",placeholder:t("Search batches","बैच खोजें"),"aria-label":t("Search batches","बैच खोजें"),value:q,onChange:e=>set(e.target.value)})),
      h("div",{className:"matrix111",style:{gridTemplateColumns:"minmax(54px,1.6fr) repeat("+Math.max(1,dates.length)+",minmax(0,1fr))"}},h("small",null,t("Batch")),dates.map(d=>h("small",{key:d},+d.slice(8))),
        (more?list:list.slice(0,6)).map(b=>h(R.Fragment,{key:b.id},h("strong",null,b.name),
          dates.map((d,i)=>{const n=b.values[i],label=b.name+" · "+TP.formatDate(d)+" · "+n;
            return btn(n||"–",()=>report({batch:b.id,from:d,to:d}),"cell111 shade"+Math.min(3,Math.ceil(n)),{key:d,title:label,"aria-label":label});
          })))),
      list.length>6&&btn(more?t("Show less","कम दिखाएँ"):t("All")+" ("+list.length+")",()=>all(!more),"link small"),
      !list.length&&h("p",null,t("No batches found","कोई बैच नहीं मिला")));
  }
  function Timeline({data,report,manage}){
    return h("section",{className:"card line111"},h("h2",null,t("Latest class activity","हाल की कक्षाएँ")),
      !data.feed?.length&&h("p",null,t("No entries yet","अभी कोई रिकॉर्ड नहीं")),
      h("div",{className:"tp-recent-scroll",tabIndex:0,role:"region","aria-label":t("Latest class activity","हाल की कक्षाएँ")},data.feed?.map((p,i)=>{
        const a=data.assignments.find(a=>a.id===p.id);
        return h("button",{key:i,onClick:()=>p.action==="assigned"?manage("activity"):report({batch:a?.batch_id,teacher:a?.teacher_id,status:"all"})},
          h("i"),h("span",null,h("strong",null,p.action==="assigned"?t("Teacher assignments")+" · "+p.topic:p.topic),h("small",null,p.who+" · "+t(p.action,p.action==="assigned"?"आवंटित":p.action==="edited"?"बदला":"दर्ज किया"))),h("small",null,TP.format(p.time)));
      })));
  }
  TP.WidgetViews={bars:Activity,rings:Subjects,heat:Heat,line:Timeline};
})();
