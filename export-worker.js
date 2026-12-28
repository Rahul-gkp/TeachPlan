// Spreadsheet code is fetched only when the user requests an Excel file.
self.onmessage=({data:{rows,type}})=>{
  try {
    if(type==="xlsx"){
      importScripts("./assets/excel.js");
      const {utils,write}=self.TPExcel;
      const workbook=utils.book_new(), sheet=utils.aoa_to_sheet(rows);
      sheet["!cols"]=[22,18,18,26,34,19,18,40,14,30].map(wch=>({wch}));
      utils.book_append_sheet(workbook,sheet,"Class report");
      const bytes=write(workbook,{bookType:"xlsx",type:"array",compression:true});
      self.postMessage({bytes},[bytes]);
    }else{
      const csv=v=>{
        const s=String(v??"");
        return '"'+(/^\s*[=+@-]/.test(s)?"'":"")+s.replaceAll('"','""')+'"';
      };
      const bytes=new TextEncoder().encode("\uFEFF"+rows.map(r=>r.map(csv).join(",")).join("\r\n")).buffer;
      self.postMessage({bytes},[bytes]);
    }
  }catch(e){self.postMessage({error:e.message})}
};
