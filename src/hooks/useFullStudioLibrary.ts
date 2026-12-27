import { useEffect,useState } from "react";
import { getEffectiveRows,type StoredDataset } from "@/lib/datasetLibrary";
import { readFullDataset } from "@/lib/fullDatasetStore";
export function useFullStudioLibrary(owner:string,library:StoredDataset[]){
  const [state,setState]=useState<{owner:string;items:StoredDataset[];loading:boolean;error:string}>({owner,items:[],loading:true,error:""});
  const signature=library.map(d=>`${d.id}:${d.savedAt}:${d.fingerprint}:${d.currency ?? ""}:${d.dateOrder ?? ""}`).join("|");
  useEffect(()=>{let current=true;setState({owner,items:library,loading:true,error:""});(async()=>{try{const items:StoredDataset[]=[];for(const d of library){const full=await readFullDataset(owner,d.state==="cleaned"?`${d.id}:cleaned`:d.id);items.push(full?{...d,...(d.state==="cleaned"?{cleanedRows:full.rows}:{rows:full.rows}),columns:full.meta.columns,rowCount:full.meta.count,sampledRowCount:full.meta.count,fullDataVersion:full.meta.version}:d)}if(current)setState({owner,items,loading:false,error:""})}catch(e){if(current)setState({owner,items:library,loading:false,error:e instanceof Error?e.message:"Full data could not be loaded"})}})();return()=>{current=false}},[owner,signature]);
  return state.owner===owner?state:{owner,items:[],loading:true,error:""};
}