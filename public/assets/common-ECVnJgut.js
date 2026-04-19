import{t as d,d as l}from"./index-DWnCs02J.js";const c=(t,o)=>o==="bn"?d(t):o==="hi"?l(t):t.toString(),f=(t,o)=>{const i=Math.round(t).toString();return o==="bn"?d(i):o==="hi"?l(i):i},s=(t,o)=>{const i=new Date(t),g=String(i.getDate()).padStart(2,"0"),e=String(i.getMonth()+1).padStart(2,"0"),r=`${i.getFullYear()}-${e}-${g}`;return o==="bn"?d(r):r},p=(t,o,i,g)=>{const e=(t==null?void 0:t.factoryName)||"Digital Khata",n=t==null?void 0:t.logoUrl;return`
    <div style="background: linear-gradient(90deg, #6366f1 0%, #a855f7 100%); color: white; padding: 20px 30px; border-bottom: 5px solid #facc15; display: flex; align-items: center; gap: 20px;">
        <div style="width: 70px; height: 70px; background: rgba(255,255,255,0.2); border-radius: 12px; display: flex; align-items: center; justify-content: center; border: 1px solid rgba(255,255,255,0.3); flex-shrink: 0; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
            ${n?`<img src="${n}" style="width: 100%; height: 100%; object-fit: contain; border-radius: 8px;" />`:`<span style="font-size: 30px; font-weight: bold; color: white;">${e.charAt(0)}</span>`}
        </div>
        <div style="flex-grow: 1;">
            <div style="font-size: 11px; opacity: 0.9; margin-bottom: 2px;">${(t==null?void 0:t.memoHeaderText)||"বিসমিল্লাহির রাহমানির রাহিম"}</div>
            <h1 style="font-size: 26px; font-weight: 800; line-height: 1.1; margin: 0;">${e}</h1>
            <div style="font-size: 13px; font-weight: 600; margin-top: 4px; opacity: 0.95;">${o}</div>
        </div>
        <div style="text-align: right; font-size: 11px; opacity: 0.9; font-weight: 600;">
            ${i}
        </div>
    </div>
    `};export{c as a,f as b,s as f,p as g};
