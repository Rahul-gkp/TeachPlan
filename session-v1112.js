// The server remains authoritative. Offline edits are stored separately from confirmed data.
(() => {
  const {React:R,api,disk,write,read,tr:t}=TP;
  const storage=()=>read("session")||read("session","sessionStorage");
  const ownerFor=w=>"user."+w.profile.role+"."+w.profile.id+".";
  function credentials(value) {
    write("session",value?.keep?value:null);
    write("session",value&&!value.keep?value:null,"sessionStorage");
    TP.setToken(value?.t);
  }
  function useSession() {
    const [session,change]=R.useState(storage),[data,show]=R.useState(null),[busy,wait]=R.useState(!!session);
    const [alert,warn]=R.useState(""),[pending,setPending]=R.useState([]),[notice,note]=R.useState("");
    const [online,setOnline]=R.useState(navigator.onLine),[updating,spin]=R.useState(false),[sending,send]=R.useState("");
    const [receipts,setReceipts]=R.useState({});
    const [refreshKey,bump]=R.useState(0),[lastTime,stamp]=R.useState(null),[opened,ready]=R.useState(false);
    const state=R.useRef({user:session,data:null,sync:false,generation:0,serial:0,canStore:false}).current;
    function apply(w,cache=true) {
      if(w?.api!==11 || (cache&&w.cursor?.build!==111))throw Error(t("Deploy the supplied V11.1 Code.gs and check the /exec URL in config.js."));
      const owner=ownerFor(w);
      if(state.user.owner && state.user.owner!==owner)throw Error(t("Session account changed. Sign in again."));
      state.user.owner=owner;
      state.data=w;show(w);
      if(!cache)return;
      const when=Date.now();stamp(when);
      if(state.user.keep&&state.canStore)disk.put(owner+"snapshot",{w,when}).catch(()=>warn(TP.noCache()));
    }
    function exit(expired=false) {
      const old=state.user;
      if(!expired&&old)api("closeSession").catch(()=>{});
      if(old?.owner){
        disk.remove(old.owner+"snapshot").catch(()=>{});
        if(!expired){
          try{for(const key of Object.keys(localStorage))if(key.startsWith(TP.ns+old.owner))localStorage.removeItem(key)}catch{}
        }
      }
      state.generation++;state.serial++;state.user=null;state.data=null;state.sync=false;state.refreshTask=null;state.more=false;
      credentials(null);change(null);show(null);wait(false);spin(false);setPending([]);stamp(null);send("");note("");ready(false);setReceipts({});
      warn(expired?t("Sign in again to continue. Unsent classes are kept for the same account.","दोबारा साइन इन करें। बाकी कक्षाएँ इसी खाते में हैं।"):"");
    }
    function refresh(force=false) {
      if(state.refreshTask&&!force)return state.refreshTask;
      const task=refreshData(force);
      state.refreshTask=task;
      const clear=()=>{if(state.refreshTask===task)state.refreshTask=null};
      task.then(clear,clear);
      return task;
    }
    async function refreshData(force=false) {
      if(!state.user)return;
      const seq=++state.serial, current=state.data;
      if(force||!current)spin(true);
      try {
        if(!navigator.onLine) {if(!current)warn(t("Reconnect to validate your session.","साइन इन के लिए इंटरनेट से जुड़ें।"));return}
        const response=await api("dashboardV11",force===true?null:current?.cursor||null);
        if(seq!==state.serial)return;
        if(response.workspace) apply(response.workspace);
        else if(response.patch && current)apply({...current,...response.patch});
        else if(response.unchanged)stamp(Date.now());
        else throw Error(t("Unexpected workspace response. Check the backend version."));
        warn("");
        if(force===true)bump(n=>n+1);
      } catch(e) {
        if(seq!==state.serial)return;
        if(e.expired)exit(true);
        else warn(e.message);
      } finally {
        if(seq===state.serial){spin(false);wait(false)}
      }
    }
    function receipt(key,status){
      setReceipts(previous=>{const next={...previous};delete next[key];next[key]=status;
        const keys=Object.keys(next);for(const old of keys.slice(0,Math.max(0,keys.length-100)))delete next[old];return next;});
    }
    async function queued(user=state.user) {
      if(!user?.owner||!state.canStore)return [];
      const rows=await disk.list(user.owner+"pending.");
      rows.sort((a,b)=>a.created-b.created);
      if(user===state.user)setPending(rows);
      return rows;
    }
    async function flush(force=false) {
      const user=state.user, gen=state.generation;
      if(!user?.owner||!state.data||!state.canStore||state.sync||!navigator.onLine)return;
      state.sync=true;
      let saved=0,video=false;
      try {
        const rows=await queued(user);
        for(const row of rows){
          if(gen!==state.generation)break;
          if(row.review||(!force&&row.retryAt>Date.now()))continue;
          if(row.req.session!==state.data.session.id){
            await disk.put(row.key,{...row,review:true,message:"Academic session changed. Check this class before re-entering it."});
            continue;
          }
          send(row.key);
          try{
            const result=await api("postClassV11",row.req);
            if(!result?.plan?.id||result.plan.id!==row.req.id)throw Error(t("Missing class confirmation. Review the entry."));
            if(result.video)video=true;
            await disk.remove(row.key);saved++;
            if(gen===state.generation)receipt(row.key,"confirmed");
          }catch(e){
            if(gen!==state.generation)return;
            if(e.expired){exit(true);return}
            const attempts=(row.attempts||0)+1;
            await disk.put(row.key,{...row,attempts,review:!e.transient,duplicate:e.duplicate,message:e.message,
              retryAt:Date.now()+Math.min(90000,3000*2**Math.min(5,attempts))});
            if(e.transient)break;
          }
        }
      } catch(e){if(gen===state.generation)warn(e.message)}
      finally{
        if(gen===state.generation){
          await queued(user).catch(()=>{});
          if(gen!==state.generation)return;
          send("");state.sync=false;
          const more=state.more;state.more=false;
          if(saved){
            note(video?t("Class saved in Sheets. Video request recorded.","कक्षा सहेजी गई। वीडियो अनुरोध दर्ज हुआ।"):t("Class saved in Sheets.","कक्षा शीट में सहेजी गई।"));
            void refresh();
          }
          if(more)void flush();
        }
      }
    }
    async function save(req,onStored) {
      const user=state.user;
      if(!user||!state.data)throw Error(t("Sign in to save."));
      const canQueue=user.keep&&state.canStore;
      if(!canQueue) {
        if(!navigator.onLine)throw Error(TP.noCache());
        const result=await api("postClassV11",req);
        if(!result?.plan?.id||result.plan.id!==req.id)throw Error(t("Missing class confirmation."));
        if(user===state.user){note(t("Class saved in Sheets.","कक्षा शीट में सहेजी गई।"));refresh()}
        return {queued:false};
      }
      const key=user.owner+"pending."+req.id;
      const row={key,req,created:Date.now(),attempts:0,review:false,message:"",retryAt:0};
      try{await disk.add(key,row)}
      catch(e){
        if(e.name==="ConstraintError") throw Error(t("This class is already waiting to sync.","यह कक्षा सिंक के लिए पहले ही दर्ज है।"));
        throw Error(t("Could not save on this device. Free storage and try again.","डिवाइस में जगह खाली करके फिर कोशिश करें।"));
      }
      if(user!==state.user)return;
      setPending(prev=>[...prev.filter(x=>x.key!==key),row]);
      note(t("Saved on this device. Waiting for Sheets confirmation.","डिवाइस पर सेव हुआ। शीट की पुष्टि बाकी है।"));
      receipt(key,"queued");
      if(typeof onStored==="function")onStored(key);
      // Release the form after IndexedDB commits. Sheets delivery is asynchronous.
      if(navigator.onLine&&!state.sync)void flush();
      else if(state.sync)state.more=true;
      return {queued:true,key};
    }
    async function resolve(row,drop=false,distinct=false) {
      if(state.sync||!state.user||!row.key.startsWith(state.user.owner+"pending."))return;
      if(drop){
        if(!confirm(t("Remove this unsent copy from this device? A class already in Sheets will be kept.","इस डिवाइस से बिना भेजी कॉपी हटाएँ? शीट में सहेजा डेटा रहेगा।")))return;
        await disk.remove(row.key);
        receipt(row.key,"removed");
      }else{
        if(distinct&&row.duplicate){
          if(!confirm(t("Confirm this is a separate lecture?","क्या यह अलग लेक्चर है?")))return;
          row={...row,req:{...row.req,record:{...row.req.record,distinct:true}}};
        }
        await disk.put(row.key,{...row,review:false,retryAt:0,message:""});
      }
      await queued();
      if(!drop)flush(true);
    }
    async function prepare(user,initial) {
      try {await disk.get("health");state.canStore=true}catch{state.canStore=false}
      if(user!==state.user)return;
      if(initial)apply(initial);
      else if(user.keep&&user.owner&&state.canStore) {
        const snapshot=await disk.get(user.owner+"snapshot").catch(()=>null);
        if(user!==state.user)return;
        if(snapshot?.w?.api===11&&snapshot.when>Date.now()-30*86400000&&ownerFor(snapshot.w)===user.owner) {
          apply(snapshot.w,false);stamp(snapshot.when);wait(false);spin(true);
        }
      }
      if(user!==state.user)return;
      if(user.owner)await queued(user).catch(()=>{state.canStore=false});
      if(user!==state.user)return;
      ready(true);
      if(initial){wait(false);flush(true)}
      else{await refresh();if(user===state.user)flush(true)}
    }
    async function login(mode,value,pass,keep) {
      wait(true);warn("");
      try{
        const response=mode==="teacher"?await api("signInTeacher",value,pass,11):
          mode==="admin"?await api("signInAdmin",value,11):await api("signInAdminMobile",value,pass,11);
        if(response.needCode)return response;
        if(response.workspace?.cursor?.build!==111)throw Error(t("Deploy V11.1 Code.gs before opening this version."));
        const user={t:response.token,keep,owner:ownerFor(response.workspace)};
        state.generation++;state.user=user;credentials(user);change(user);
        TP.stats.splice(1);
        write("tab",mode==="teacher"?"teacher":"admin");
        if(mode==="teacher"){write("mobile",keep?value:null);write("requireCode",!!pass)}
        else write("device",keep?(response.deviceKey||read("device")):null);
        await prepare(user,response.workspace);
      }catch(e){warn(e.message)}
      finally{wait(false)}
    }
    R.useEffect(()=>{
      if(state.user){TP.setToken(state.user.t);prepare(state.user).catch(e=>{wait(false);warn(e.message)})}
      const online=()=>{setOnline(navigator.onLine);if(navigator.onLine&&state.data){refresh();flush(true)}};
      const visible=()=>{if(!document.hidden&&state.data&&navigator.onLine){refresh();flush()}};
      window.addEventListener("online",online);window.addEventListener("offline",online);
      document.addEventListener("visibilitychange",visible);
      const timer=setInterval(()=>{if(!document.hidden&&state.data&&!state.sync)flush()},12000);
      return ()=>{clearInterval(timer);window.removeEventListener("online",online);window.removeEventListener("offline",online);document.removeEventListener("visibilitychange",visible)};
    },[]);
    R.useEffect(()=>{
      if(!notice)return;
      const timer=setTimeout(()=>note(""),5200);
      return ()=>clearTimeout(timer);
    },[notice]);
    return {data,busy,session,updating,online,notice,alert,opened,lastTime,refreshKey,pending,sending,receipts,login,save,refresh,resolve,exit,
      owner:session?.owner,remember:!!(session?.keep&&state.canStore),warn};
  }
  TP.useSession=useSession;
})();
