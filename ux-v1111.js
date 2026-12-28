(() => {
  const {React:R,h,tr:t,btn}=TP;
  function ordered(keys,saved){
    const valid=new Set(keys),seen=new Set(Array.isArray(saved)?saved.filter(k=>valid.has(k)):[]);
    return [...seen,...keys.filter(k=>!seen.has(k))];
  }
  function Lazy({children}){
    const [ready,set]=R.useState(()=>!window.IntersectionObserver),ref=R.useRef(null);
    R.useEffect(()=>{
      if(ready)return;
      if(!ref.current||!window.IntersectionObserver){set(true);return}
      const io=new window.IntersectionObserver(rows=>{
        if(rows.some(row=>row.isIntersecting)){io.disconnect();set(true)}
      },{rootMargin:"180px 0px"});
      io.observe(ref.current);return ()=>io.disconnect();
    },[ready]);
    return ready?children:h("div",{ref,className:"ux-skeleton","role":"status","aria-label":t("Loading…","खुल रहा है…")},h("i"),h("i"),h("i"));
  }
  function Panel({owner,id,title,children,actions,cls="",lazy=true}){
    const key=owner+"collapse."+id;
    const [closed,set]=R.useState(()=>!!TP.read(key));
    return h("section",{className:"card ux-panel "+cls},
      h("div",{className:"ux-panel-head"},
        h("button",{type:"button",className:"ux-toggle",onClick:()=>{set(!closed);TP.write(key,!closed)},
          "aria-expanded":!closed},h("span",null,title),h("span",{"aria-hidden":true},closed?"+":"−")),actions),
      !closed&&h("div",{className:"ux-panel-body"},lazy?h(Lazy,null,children):children));
  }
  function daily(data,owner,report){
    const rows=data.attendance||[],admin=data.profile.role==="manager";
    const active=rows.filter(r=>["submitted","pending"].includes(r.state));
    const done=active.filter(r=>r.state==="submitted").length;
    const missing=active.reduce((sum,r)=>sum+(r.missing?.length||0),0);
    const today=TP.dayNow(), own=active.find(r=>r.id===data.profile.id);
    const confirmed=Number(data.stats.today)||0;
    return h(Panel,{owner,id:"today",title:t("Today's class completion","आज की कक्षाओं की स्थिति"),lazy:false},
      h("div",{className:"ux-today"},
        h("strong",null,admin?done+" / "+active.length+" "+t("teachers submitted","शिक्षकों ने जमा किया"):
          confirmed+" "+t("lectures logged","लेक्चर दर्ज")),
        admin&&active.length>0&&h("progress",{value:done,max:active.length,"aria-label":t("Today's teacher submissions","आज के सबमिशन")}),
        !admin&&own&&h("progress",{value:own.state==="submitted"?1:0,max:1,"aria-label":t("Daily update status","दैनिक अपडेट स्थिति")}),
        h("small",null,admin?(active.length-done)+" "+t("teachers pending","शिक्षक बाकी"):
          own?.state==="submitted"?t("Daily update submitted","दैनिक अपडेट जमा हुआ"):own?t("Daily update pending","दैनिक अपडेट बाकी"):t("No daily update required","आज अपडेट आवश्यक नहीं")),
        missing>0&&h("small",null,missing+" "+t("open class records today","आज के खुले रिकॉर्ड")),
        btn(t("View today's classes","आज की कक्षाएँ"),()=>report({from:today,to:today,status:"all"}),"secondary small")));
  }
  function gesture(start,end,scrollY){
    const dx=end.x-start.x,dy=end.y-start.y;
    if(start.top&&scrollY<=4&&dy>=78&&dy>Math.abs(dx)*1.5)return "refresh";
    if(Math.abs(dx)>=72&&Math.abs(dx)>Math.abs(dy)*1.5)return dx<0?"next":"previous";
    return "";
  }
  function tapFeedback(){try{if(!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)navigator.vibrate?.(12)}catch{}}
  Object.assign(TP,{UXPanel:Panel,UXLazy:Lazy,uxOrder:ordered,uxDaily:daily,uxGesture:gesture,tapFeedback});
})();
