// Shared UI, transport and storage for TeachPlan V11. No external runtime dependencies.
(() => {
  const {React}=TPReact;
  const h=React.createElement;
  const apiUrl=window.TEACHPLAN_API || "";
  const scope=new URL(".",location.href).pathname;
  let namespace=0;
  for(const c of scope+apiUrl) namespace=(Math.imul(namespace,31)+c.charCodeAt(0))>>>0;
  const ns="teachplan11."+namespace+".";
  function read(key,box="localStorage") {
    try {return JSON.parse(window[box].getItem(ns+key))} catch {return null}
  }
  function write(key,value,box="localStorage") {
    try {
      if(value==null)window[box].removeItem(ns+key);
      else window[box].setItem(ns+key,JSON.stringify(value));
      return true;
    } catch {return false}
  }
  const hindi={
    "Teacher":"शिक्षक","Teacher workspace":"शिक्षक कार्यक्षेत्र","Admin workspace":"प्रशासक कार्यक्षेत्र","Admin":"प्रशासक",
    "Mobile number":"मोबाइल नंबर","10-digit number":"10 अंक का नंबर","Access code":"एक्सेस कोड","Password":"पासवर्ड",
    "Keep me signed in on this device":"इस डिवाइस पर मुझे साइन इन रखें","Sign in":"साइन इन करें","Signing in…":"साइन इन हो रहा है…",
    "Open admin dashboard":"एडमिन डैशबोर्ड खोलें","Sign out":"साइन आउट","Refresh":"रिफ्रेश","Dashboard":"डैशबोर्ड","Class plans":"कक्षाएँ",
    "Syllabus":"पाठ्यक्रम","Manage setup":"सेटिंग्स","Setup":"सेटिंग्स","Choose…":"चुनें…","Subject":"विषय","Teacher accounts":"शिक्षक खाते",
    "Batch":"बैच","All teachers":"सभी शिक्षक","Log lecture":"लेक्चर दर्ज करें","Edit":"बदलें","Close":"बंद करें","Save":"सेव करें",
    "Log class":"दर्ज करें","Log a class":"कक्षा दर्ज करें","Start class":"कक्षा शुरू करें","Start a class":"कक्षा शुरू करें","Finish class":"कक्षा पूरी करें",
    "Submit class":"जमा करें","Classes today":"आज की कक्षाएँ","My batches":"मेरे बैच","Batches":"बैच","This week":"इस सप्ताह",
    "This month":"इस महीने","View report":"रिपोर्ट देखें","View batches":"बैच देखें","Online":"ऑनलाइन","Offline":"ऑफलाइन","Updating…":"अपडेट हो रहा है…",
    "Planned":"नियोजित","Running":"जारी","Completed":"पूर्ण","Partly completed":"आंशिक रूप से पूर्ण","Cancelled":"रद्द","Rescheduled":"समय बदला",
    "Classes":"कक्षाएँ","Teacher assignments":"शिक्षक आवंटन","History":"इतिहास","Class edit history":"कक्षा का इतिहास","Choose a topic":"विषय चुनें",
    "Add to my batches":"मेरे बैच में जोड़ें","Assign a new batch":"नया बैच जोड़ें","Name":"नाम","Add teacher":"शिक्षक जोड़ें","Add batch":"बैच जोड़ें",
    "Add subject":"विषय जोड़ें","Assign teacher":"शिक्षक आवंटित करें","Save assignment":"आवंटन सहेजें","Start new session":"नया सत्र शुरू करें",
    "Academic session":"शैक्षणिक सत्र","Rename session":"सत्र का नाम बदलें","Teacher contribution":"शिक्षक का योगदान","Save settings":"सेटिंग्स सहेजें",
    "Batch self-assignment":"खुद बैच चुनें","No syllabus topics for this batch and subject yet.":"इस बैच और विषय का पाठ्यक्रम अभी उपलब्ध नहीं है।",
    "Sign-in settings":"साइन इन सेटिंग्स","Set subject":"विषय चुनें","Archive":"संग्रहित करें","Rename":"नाम बदलें","Archived batches":"संग्रहित बैच",
    "Restore":"वापस लाएँ","Cancel":"रद्द करें","Back":"पीछे","Next":"आगे","All":"सभी","Confirm":"पुष्टि करें","Today":"आज","Tomorrow":"कल",
    "Last 28 days":"पिछले 28 दिन","Add topic":"विषय जोड़ें","Class date and time (IST)":"कक्षा की तारीख और समय (IST)","Date":"तारीख",
    "Retry":"फिर कोशिश करें","Remove":"हटाएँ","Reset":"रीसेट","Done":"हो गया","Previous":"पिछला","Unfinished":"अधूरा","Saving…":"सहेज रहे हैं…"
  };
  let locale=read("language")==="hi"?"hi":"en";
  function language(v) {
    if(v){locale=v;write("language",v)}
    document.documentElement.lang=locale;
    return locale;
  }
  language();
  function tr(en,hi) {return locale==="hi"?(hi||hindi[en]||window.TPHindi?.(en)||en):en}
  function btn(label,onClick,cls="secondary small",extra={}) {
    return h("button",{type:"button",className:cls,onClick,...extra},label);
  }
  function field(label,props) {return h("label",null,label,h("input",props))}
  const stats=[];
  let token="";
  class NetworkError extends Error {constructor(msg){super(msg);this.transient=true}}
  async function api(fn,...args) {
    if(!navigator.onLine)throw new NetworkError(tr("Offline. Reconnect to sync.","इंटरनेट से जुड़ने पर सिंक होगा।"));
    if(!apiUrl)throw Error(tr("Set the Apps Script /exec URL in config.js."));
    const started=performance.now(), ctrl=new AbortController();
    const timeout=setTimeout(()=>ctrl.abort(),fn==="exportPdf"?120000:45000);
    let ok=false, body="";
    try {
      try{
        const res=await fetch(apiUrl,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},
          body:JSON.stringify({fn,args:[token,...args]}),cache:"no-store",credentials:"omit",signal:ctrl.signal});
        if(!res.ok) throw Error("HTTP "+res.status);
        body=await res.text();
      }catch{throw new NetworkError(tr("Could not reach TeachPlan. Check your connection.","सर्वर से संपर्क नहीं हुआ। इंटरनेट जाँचें।"))}
      let envelope;
      try{envelope=JSON.parse(body)}catch{throw Error(tr("Check the Apps Script deployment and access settings. A JSON response was expected."))}
      if(!envelope.ok) {
        const error=new Error(envelope.error||"Request unsuccessful.");
        if(/lock timeout|timed out|try again later|service invoked too many times/i.test(error.message))error.transient=true;
        if(/sign-in has expired/i.test(error.message))error.expired=true;
        error.duplicate=/^Possible duplicate/.test(error.message);
        error.message=tr(error.message);
        throw error;
      }
      ok=true;
      return envelope.result;
    } finally {
      clearTimeout(timeout);
      stats.unshift({fn,ok,ms:Math.round(performance.now()-started),bytes:new Blob([body]).size,time:Date.now()});
      stats.length=Math.min(40,stats.length);
    }
  }
  let opening;
  function db() {
    if(opening)return opening;
    opening=new Promise((resolve,reject)=>{
      const req=indexedDB.open(ns+"cache",1);
      req.onupgradeneeded=()=>req.result.createObjectStore("items");
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error);
      req.onblocked=()=>reject(Error(tr("Close other TeachPlan tabs and reopen this page.")));
    }).catch(e=>{opening=null;throw e});
    return opening;
  }
  async function tx(mode,execute) {
    const instance=await db();
    return new Promise((resolve,reject)=>{
      const tx=instance.transaction("items",mode);
      const req=execute(tx.objectStore("items"));
      tx.oncomplete=()=>resolve(req?.result);
      tx.onabort=()=>reject(tx.error||Error(tr("Storage unavailable.")));
      tx.onerror=()=>reject(tx.error||Error(tr("Storage error.")));
    });
  }
  const range=p=>IDBKeyRange.bound(p,p+"\uffff");
  const disk={
    get:key=>tx("readonly",s=>s.get(key)),
    put:(key,v)=>tx("readwrite",s=>s.put(v,key)),
    remove:key=>tx("readwrite",s=>s.delete(key)),
    clear:p=>tx("readwrite",s=>s.delete(range(p))),
    list:p=>tx("readonly",s=>s.getAll(range(p))),
    add:(key,v)=>tx("readwrite",s=>s.add(v,key))
  };
  const id=()=>crypto.randomUUID();
  const dateNow=()=>TP.toLocal(new Date().toISOString());
  const dayNow=()=>dateNow().slice(0,10);
  const localDay=(n=0)=>new Date(Date.parse(dayNow()+"T00:00:00Z")+n*86400000).toISOString().slice(0,10);
  const formatDate=iso=>new Intl.DateTimeFormat(locale==="hi"?"hi-IN":"en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Kolkata"}).format(new Date(iso));
  window.TP={React,h,ns,read,write,tr,language,btn,field,api,stats,disk,id,dateNow,dayNow,localDay,formatDate,
    setToken:v=>{token=v||""},noCache:()=>tr("Use a private device with browser storage enabled to save offline.","ऑफलाइन सेव करने के लिए निजी डिवाइस पर ब्राउज़र स्टोरेज चालू करें।")};
})();
