// Full rows live in IndexedDB, never in the quota-limited localStorage library.
import type { Row } from "./queryEngine";
import * as Papa from "papaparse";
export interface FullDatasetMeta { owner: string; id: string; columns: string[]; count: number; chunks: number; version: string; updatedAt: number }
const DB = "spaceforge-full-datasets";
const scope = (owner: string, id: string) => JSON.stringify([owner,id]);
export const FULL_CHUNK_ROWS = 2000;
export function openFullStore(): Promise<IDBDatabase> {
  return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{r.result.createObjectStore("metadata");r.result.createObjectStore("chunks")};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error??new Error("Full-data storage unavailable"));});
}
async function read<T>(store: string, key: string): Promise<T|undefined> {
  const db=await openFullStore();return new Promise((resolve,reject)=>{const tx=db.transaction(store,"readonly"),r=tx.objectStore(store).get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);tx.oncomplete=()=>db.close();tx.onabort=()=>{db.close();reject(tx.error)}});
}
export const getFullDatasetMeta = (owner: string,id: string)=>read<FullDatasetMeta>("metadata",scope(owner,id));
export async function beginFullDataset(owner:string,id:string,columns:string[]) {
  const version=crypto.randomUUID();let count=0,chunks=0;
  const writeChunk=async(rows:Row[])=>{const db=await openFullStore();await new Promise<void>((resolve,reject)=>{const tx=db.transaction("chunks","readwrite");tx.objectStore("chunks").put(rows,JSON.stringify([owner,id,version,chunks]));tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>{db.close();reject(tx.error??new Error("Not enough browser storage for full data"))}});chunks++;count+=rows.length;};
  return {
    append:async(rows:Row[])=>{for(let i=0;i<rows.length;i+=FULL_CHUNK_ROWS)await writeChunk(rows.slice(i,i+FULL_CHUNK_ROWS))},
    commit:async(finalColumns=columns)=>{const previous=await getFullDatasetMeta(owner,id);const meta:FullDatasetMeta={owner,id,columns:finalColumns,count,chunks,version,updatedAt:Date.now()};const db=await openFullStore();await new Promise<void>((resolve,reject)=>{const tx=db.transaction(["metadata","chunks"],"readwrite");tx.objectStore("metadata").put(meta,scope(owner,id));if(previous)for(let i=0;i<previous.chunks;i++)tx.objectStore("chunks").delete(JSON.stringify([owner,id,previous.version,i]));tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>{db.close();reject(tx.error)}});return meta;},
    abort:async()=>{const db=await openFullStore();await new Promise<void>((resolve,reject)=>{const tx=db.transaction("chunks","readwrite");for(let i=0;i<chunks;i++)tx.objectStore("chunks").delete(JSON.stringify([owner,id,version,i]));tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>{db.close();reject(tx.error)}})}
  };
}
export async function saveFullDataset(owner:string,id:string,columns:string[],rows:Row[]){const writer=await beginFullDataset(owner,id,columns);try{await writer.append(rows);return await writer.commit()}catch(e){await writer.abort();throw e}}
export async function* fullDatasetChunks(meta:FullDatasetMeta):AsyncGenerator<Row[]> {
  for(let i=0;i<meta.chunks;i++){const rows=await read<Row[]>("chunks",JSON.stringify([meta.owner,meta.id,meta.version,i]));if(!rows)throw new Error("Full dataset is incomplete. Re-import the original file.");yield rows;}
}
export async function readFullDataset(owner:string,id:string):Promise<{meta:FullDatasetMeta;rows:Row[]}|null>{const meta=await getFullDatasetMeta(owner,id);if(!meta)return null;const rows:Row[]=[];for await(const chunk of fullDatasetChunks(meta))for(const r of chunk)rows.push(r);if(rows.length!==meta.count)throw new Error("Full dataset count mismatch");return {meta,rows}}
export async function moveFullDataset(owner:string,from:string,to:string){if(from===to)return;const meta=await getFullDatasetMeta(owner,from);if(!meta)throw new Error("Full import is missing");const writer=await beginFullDataset(owner,to,meta.columns);try{for await(const chunk of fullDatasetChunks(meta))await writer.append(chunk);await writer.commit();await deleteFullDataset(owner,from)}catch(e){await writer.abort();throw e}}
export async function deleteFullDataset(owner:string,id:string){const meta=await getFullDatasetMeta(owner,id);if(!meta)return;const db=await openFullStore();await new Promise<void>((resolve,reject)=>{const tx=db.transaction(["metadata","chunks"],"readwrite");tx.objectStore("metadata").delete(scope(owner,id));for(let i=0;i<meta.chunks;i++)tx.objectStore("chunks").delete(JSON.stringify([owner,id,meta.version,i]));tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>{db.close();reject(tx.error)}})}
export async function importFullCSV(file:File,owner:string,id:string,onProgress:(count:number)=>void){
  const writer=await beginFullDataset(owner,id,[]);let columns:string[]=[],count=0;const sample:Row[]=[];
  try{await new Promise<void>((resolve,reject)=>{Papa.parse<Row>(file,{header:true,skipEmptyLines:"greedy",chunkSize:256*1024,dynamicTyping:(field:string)=>!/(?:^|[ _-])(id|code|zip|pin|phone)$|[a-z](?:ID|Id)$/.test(field),chunk:(result,parser)=>{parser.pause();if(result.errors.length){parser.abort();reject(new Error(result.errors[0].message));return}columns=result.meta.fields??columns;for(const r of result.data)if(sample.length<2000)sample.push(r);count+=result.data.length;writer.append(result.data).then(()=>{onProgress(count);parser.resume()},e=>{parser.abort();reject(e)})},complete:()=>resolve(),error:e=>reject(e)});});if(!count)throw new Error("No data found in file");await writer.commit(columns);return {sample,columns,count};}catch(e){await writer.abort();throw e}
}