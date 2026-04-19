import{a as n,b as o,f as G}from"./common-ECVnJgut.js";const T=(s,l,b,t,L,e)=>{const w=l.length<=30?l.length:18,$=28;let v=(e==null?void 0:e.qty)||0,h=(e==null?void 0:e.fitting)||0,a=(e==null?void 0:e.income)||0,g=(e==null?void 0:e.expense)||0;const c=[];if(l.length===0&&a===0)c.push([]);else if(l.length>w){c.push(l.slice(0,w));let r=l.slice(w);for(;r.length>0;)c.push(r.slice(0,$)),r=r.slice($)}else c.push(l);const u=c.length;let _="";const x=`
        <div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 0; overflow: hidden;">
            <div style="transform: rotate(-45deg); font-size: 80px; font-weight: 900; color: #f3f4f6; text-transform: uppercase; white-space: nowrap; opacity: 0.5;">
                Digital Khata<br/>Digital Khata<br/>Digital Khata
            </div>
        </div>
    `;return c.forEach((r,p)=>{const m={qty:v,fit:h,income:a,expense:g};let z="";p===0?e&&(e.qty>0||e.fitting>0||e.income>0||e.expense>0)&&e&&(z+=`
                <tr style="background-color: #fff7ed; color: #9a3412; font-weight: bold; height: 35px; border-bottom: 2px solid #fdba74;">
                    <td colspan="2" style="text-align: right; padding-right: 15px; font-size: 12px; vertical-align: middle;">পূর্বের মোট কাজ ও খরচ (Opening):</td>
                    <td style="text-align: center; vertical-align: middle;">${n(e.qty,t)}</td>
                    <td style="text-align: center; vertical-align: middle;">${n(e.fitting,t)}</td>
                    <td style="text-align: center; vertical-align: middle;">${o(e.income,t)}</td>
                    <td style="text-align: center; vertical-align: middle; color: #dc2626;">${o(e.expense,t)}</td>
                </tr>`):p>0&&(z+=`
            <tr style="background-color: #fff7ed; color: #9a3412; font-weight: bold; height: 35px; border-bottom: 2px solid #fdba74;">
                <td colspan="2" style="text-align: right; padding-right: 15px; font-size: 12px; vertical-align: middle;">পূর্ব পেজের মোট (B/F):</td>
                <td style="text-align: center; vertical-align: middle;">${n(m.qty,t)}</td>
                <td style="text-align: center; vertical-align: middle;">${n(m.fit,t)}</td>
                <td style="text-align: center; vertical-align: middle;">${o(m.income,t)}</td>
                <td style="text-align: center; vertical-align: middle; color: #dc2626;">${o(m.expense,t)}</td>
            </tr>`);const S=r.map(d=>{const R=(d.quantity||0)*(d.ratePerPair||0)+(d.fittingQuantity||0)*(d.fittingRate||0),A=d.expense||0;return v+=d.quantity||0,h+=d.fittingQuantity||0,a+=R,g+=A,`
                <tr style="border-bottom: 1px solid #e5e7eb; height: 35px;">
                    <td style="text-align: center; vertical-align: middle; font-weight: 500; color: #374151; font-size: 12px;">${G(d.date,t)}</td>
                    <td style="text-align: left; vertical-align: middle; padding-left: 10px; font-weight: 600; color: #111827; font-size: 12px;">${d.workCategoryName}</td>
                    <td style="text-align: center; vertical-align: middle; font-weight: 600; color: #374151; font-size: 13px;">${n(d.quantity||0,t)}</td>
                    <td style="text-align: center; vertical-align: middle; font-weight: 600; color: #374151; font-size: 13px;">${n(d.fittingQuantity||0,t)}</td>
                    <td style="text-align: center; vertical-align: middle; font-weight: 700; color: #1f2937; font-size: 13px;">${o(R,t)}</td>
                    <td style="text-align: center; vertical-align: middle; font-weight: 700; color: #dc2626; font-size: 13px;">${o(A,t)}</td>
                </tr>`}).join("");let P="";if(p===u-1&&r.length<5){const d=5-r.length;for(let R=0;R<d;R++)P+=`
                    <tr style="border-bottom: 1px solid #f9fafb; height: 35px;">
                        <td></td><td></td><td></td><td></td><td></td><td></td>
                    </tr>`}z+=S+P;const j=`
            <thead>
                <tr style="color: white; height: 40px; font-size: 13px;">
                    <th style="background-color: #10b981; width: 110px; text-align: center; vertical-align: middle;">তারিখ</th>
                    <th style="background-color: #3b82f6; text-align: left; padding-left: 10px; vertical-align: middle;">কাজের নাম</th>
                    <th style="background-color: #f59e0b; width: 60px; text-align: center; vertical-align: middle;">কাজ</th>
                    <th style="background-color: #8b5cf6; width: 60px; text-align: center; vertical-align: middle;">ফিটিং</th>
                    <th style="background-color: #06b6d4; width: 90px; text-align: center; vertical-align: middle;">মোট টাকা</th>
                    <th style="background-color: #ef4444; width: 80px; text-align: center; vertical-align: middle;">খরচ</th>
                </tr>
            </thead>`,F=`
            <tfoot>
                <tr style="background-color: #f3f4f6; font-weight: 800; color: #111827; height: 40px; border-top: 2px solid #e5e7eb; font-size: 13px;">
                    <td colspan="2" style="text-align: right; padding-right: 20px; vertical-align: middle;">${p===u-1?"সর্বমোট (Total):":"চলমান মোট (C/F):"}</td>
                    <td style="text-align: center; vertical-align: middle;">${n(v,t)}</td>
                    <td style="text-align: center; vertical-align: middle;">${n(h,t)}</td>
                    <td style="text-align: center; vertical-align: middle;">${o(a,t)}</td>
                    <td style="text-align: center; vertical-align: middle; color: #dc2626;">${o(g,t)}</td>
                </tr>
            </tfoot>`,y=a-g,N=p===u-1?y>=0?"মোট পাওনা":"মোট দেনা":"বর্তমান স্থিতি (চলমান)",q=y>=0?"#047857":"#b91c1c",i=y>=0?"#ecfdf5":"#fef2f2",f=y>=0?"#10b981":"#ef4444",k=`
            <div style="margin: 20px 40px; padding: 10px 15px; background-color: ${i}; border: 1px solid ${f}; border-radius: 8px; text-align: right; position: relative; z-index: 10; display: flex; justify-content: flex-end; gap: 20px; align-items: center;">
                <span style="font-size: 13px; font-weight: 600; color: #4b5563;">${N}:</span>
                <span style="font-size: 18px; font-weight: 800; color: ${q};">${o(Math.abs(y),t)} ৳</span>
            </div>
        `;let E="";if(p===0){const d=b==null?void 0:b.logoUrl;E=`
                <div style="background: linear-gradient(135deg, #7c3aed, #a855f7); padding: 30px 40px; color: white; position: relative; overflow: hidden; text-align: center; min-height: 120px; display: flex; align-items: center; justify-content: center;">
                    
                    ${d?`
                    <div style="position: absolute; left: 40px; top: 50%; transform: translateY(-50%); background: white; padding: 5px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); z-index: 10;">
                        <img src="${d}" style="width: 70px; height: 70px; object-fit: contain;" />
                    </div>`:""}
                    
                    <div style="z-index: 10; width: 100%;">
                        <h1 style="font-size: 32px; font-weight: 800; margin: 0; line-height: 1.1;">${(b==null?void 0:b.factoryName)||"ফ্যাক্টরি নাম"}</h1>
                        <p style="font-size: 14px; margin-top: 4px; opacity: 0.9; font-weight: 500; letter-spacing: 0.5px;">কর্মচারী কাজের রিপোর্ট</p>
                    </div>

                    <div style="position: absolute; top: -20px; left: -20px; width: 150px; height: 150px; background: rgba(255,255,255,0.1); border-radius: 50%;"></div>
                    <div style="position: absolute; bottom: -40px; right: -20px; width: 200px; height: 200px; background: rgba(255,255,255,0.1); border-radius: 50%;"></div>
                </div>
                
                <div style="padding: 20px 40px; display: flex; align-items: center; justify-content: center; gap: 20px; position: relative; z-index: 10; border-bottom: 2px solid #f3f4f6; margin-bottom: 20px;">
                     <div style="width: 60px; height: 60px; background: #e0f2fe; border-radius: 50%; display: flex; align-items: center; justify-content: center; overflow: hidden; border: 2px solid #3b82f6;">
                        ${s.imageUrl?`<img src="${s.imageUrl}" style="width:100%; height:100%; object-fit:cover;" />`:'<span style="font-weight:bold; font-size:24px; color:#3b82f6;">?</span>'}
                    </div>
                    <div>
                        <h2 style="font-size: 24px; font-weight: 800; color: #111827; margin: 0; line-height: 1;">${s.name}</h2>
                        <p style="font-size: 13px; color: #6b7280; margin-top: 2px; font-weight: 600;">${s.designation}</p>
                    </div>
                </div>`}else E=`
                <div style="padding: 20px 40px; border-bottom: 2px solid #f3f4f6; margin-bottom: 20px;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <h2 style="font-size: 18px; font-weight: 800; color: #1f2937; margin: 0;">${s.name}</h2>
                            <p style="font-size: 12px; color: #6b7280;">রিপোর্ট চলমান...</p>
                        </div>
                        <span style="font-size: 12px; color: #9ca3af;">পাতা ${n(p+1,t)}</span>
                    </div>
                </div>`;const O=`
            <table style="width: 100%; border-collapse: collapse; font-size: 13px; font-family: 'Hind Siliguri', sans-serif;">
                ${j}
                <tbody>${z}</tbody>
                ${F}
            </table>`;_+=`
            <div style="width: 794px; min-height: 1123px; background: white; position: relative; overflow: hidden; display: flex; flex-direction: column; margin-bottom: 20px; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">
                ${x}
                ${E}
                <div style="padding: 0 40px; flex-grow: 1; position: relative; z-index: 10;">
                    ${O}
                </div>
                ${k}
                
            <div style="margin-top: auto; padding: 15px; text-align: center; font-size: 11px; color: #1f2937; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; opacity: 0.8;">
                Security by Digital Khata
            </div>
        
            </div>
        `}),_},W=(s,l,b,t)=>{const e=s.length<=25?s.length:20,H=28,w=`কাজের রিপোর্ট - ${b}`;let $=0,v=0,h=0,a=0;const g=[];if(s.length===0)g.push([]);else if(s.length>e){g.push(s.slice(0,e));let x=s.slice(e);for(;x.length>0;)g.push(x.slice(0,H)),x=x.slice(H)}else g.push(s);const c=g.length;let u="";const _=`
        <div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 0; overflow: hidden;">
            <div style="transform: rotate(-45deg); font-size: 80px; font-weight: 900; color: #f3f4f6; text-transform: uppercase; white-space: nowrap; opacity: 0.5;">
                Digital Khata
            </div>
        </div>
    `;return g.forEach((x,r)=>{const p={qty:$,fit:v,amount:h,expense:a};let m="";r>0&&(m+=`
            <tr style="background-color: #fff7ed; color: #9a3412; font-weight: bold; height: 35px; border-bottom: 2px solid #fdba74;">
                <td colspan="3" style="text-align: right; padding-right: 15px; font-size: 12px; vertical-align: middle;">পূর্ব পেজের মোট (B/F):</td>
                <td style="text-align: center; vertical-align: middle;">${n(p.qty,t)}</td>
                <td style="text-align: center; vertical-align: middle;">${n(p.fit,t)}</td>
                <td style="text-align: right; padding-right: 8px; vertical-align: middle;">${o(p.amount,t)}</td>
                <td style="text-align: right; padding-right: 8px; vertical-align: middle; color: #dc2626;">${o(p.expense,t)}</td>
            </tr>`);const z=x.map(i=>{const f=(i.quantity||0)*(i.ratePerPair||0)+(i.fittingQuantity||0)*(i.fittingRate||0),k=i.expense||0;return $+=i.quantity||0,v+=i.fittingQuantity||0,h+=f,a+=k,`
                <tr style="border-bottom: 1px solid #e5e7eb; height: 35px;">
                    <td style="text-align: center; vertical-align: middle; font-weight: 500; color: #374151; font-size: 12px;">${G(i.date,t)}</td>
                    <td style="text-align: left; vertical-align: middle; padding-left: 8px; font-weight: 600; color: #111827; font-size: 12px;">${i.employeeName}</td>
                    <td style="text-align: left; vertical-align: middle; padding-left: 8px; font-weight: 500; color: #4b5563; font-size: 11px;">${i.workCategoryName}</td>
                    <td style="text-align: center; vertical-align: middle; font-weight: 600; color: #374151; font-size: 13px;">${n(i.quantity||0,t)}</td>
                    <td style="text-align: center; vertical-align: middle; font-weight: 600; color: #374151; font-size: 13px;">${n(i.fittingQuantity||0,t)}</td>
                    <td style="text-align: right; padding-right: 8px; vertical-align: middle; font-weight: 700; color: #1f2937; font-size: 13px;">${o(f,t)}</td>
                    <td style="text-align: right; padding-right: 8px; vertical-align: middle; font-weight: 700; color: #dc2626; font-size: 13px;">${o(k,t)}</td>
                </tr>`}).join("");let S="";if(r===c-1&&x.length<5){const i=5-x.length;for(let f=0;f<i;f++)S+=`
                    <tr style="border-bottom: 1px solid #f9fafb; height: 35px;">
                        <td></td><td></td><td></td><td></td><td></td><td></td><td></td>
                    </tr>`}m+=z+S;const P=`
            <thead>
                <tr style="color: white; height: 40px; font-size: 12px;">
                    <th style="background-color: #10b981; width: 85px; text-align: center; vertical-align: middle;">তারিখ</th>
                    <th style="background-color: #3b82f6; text-align: left; padding-left: 8px; vertical-align: middle;">কর্মচারী</th>
                    <th style="background-color: #6366f1; text-align: left; padding-left: 8px; vertical-align: middle;">বিবরণ</th>
                    <th style="background-color: #f59e0b; width: 50px; text-align: center; vertical-align: middle;">কাজ</th>
                    <th style="background-color: #8b5cf6; width: 50px; text-align: center; vertical-align: middle;">ফিটিং</th>
                    <th style="background-color: #06b6d4; width: 75px; text-align: right; padding-right: 8px; vertical-align: middle;">বিল</th>
                    <th style="background-color: #ef4444; width: 65px; text-align: right; padding-right: 8px; vertical-align: middle;">খরচ</th>
                </tr>
            </thead>`,C=`
            <tfoot>
                <tr style="background-color: #f3f4f6; font-weight: 800; color: #111827; height: 40px; border-top: 2px solid #e5e7eb; font-size: 13px;">
                    <td colspan="3" style="text-align: right; padding-right: 20px; vertical-align: middle;">${r===c-1?"সর্বমোট (Total):":"চলমান মোট (C/F):"}</td>
                    <td style="text-align: center; vertical-align: middle;">${n($,t)}</td>
                    <td style="text-align: center; vertical-align: middle;">${n(v,t)}</td>
                    <td style="text-align: right; padding-right: 8px; vertical-align: middle;">${o(h,t)}</td>
                    <td style="text-align: right; padding-right: 8px; vertical-align: middle; color: #dc2626;">${o(a,t)}</td>
                </tr>
            </tfoot>`;let F="";if(r===c-1){const i=h-a,f=i>=0?"#047857":"#b91c1c",k=i>=0?"#ecfdf5":"#fef2f2",E=i>=0?"#10b981":"#ef4444";F=`
                <div style="margin: 20px 40px; padding: 15px 20px; background-color: ${k}; border: 1px solid ${E}; border-radius: 8px; display: flex; justify-content: flex-end; gap: 40px; align-items: center; box-shadow: 0 2px 4px rgba(0,0,0,0.05);">
                    <div style="text-align: right;">
                        <div style="font-size: 12px; color: #4b5563; font-weight: 600;">মোট বিল</div>
                        <div style="font-size: 16px; font-weight: 800; color: #1f2937;">${o(h,t)}</div>
                    </div>
                    <div style="width: 1px; height: 30px; background: #d1d5db;"></div>
                    <div style="text-align: right;">
                        <div style="font-size: 12px; color: #ef4444; font-weight: 600;">মোট খরচ</div>
                        <div style="font-size: 16px; font-weight: 800; color: #dc2626;">${o(a,t)}</div>
                    </div>
                    <div style="width: 1px; height: 30px; background: #d1d5db;"></div>
                    <div style="text-align: right;">
                        <div style="font-size: 12px; color: ${f}; font-weight: 600;">নীট পাওনা</div>
                        <div style="font-size: 20px; font-weight: 900; color: ${f};">${o(i,t)} ৳</div>
                    </div>
                </div>
            `}let y="";if(r===0){const i=l==null?void 0:l.logoUrl;y=`
                <div style="background: linear-gradient(135deg, #1e3a8a, #2563eb); padding: 30px 40px; color: white; position: relative; overflow: hidden; text-align: center; min-height: 120px; display: flex; align-items: center; justify-content: center;">
                    
                    ${i?`
                    <div style="position: absolute; left: 40px; top: 50%; transform: translateY(-50%); background: white; padding: 5px; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.2); z-index: 10;">
                        <img src="${i}" style="width: 70px; height: 70px; object-fit: contain;" />
                    </div>`:""}
                    
                    <div style="z-index: 10; width: 100%;">
                        <h1 style="font-size: 32px; font-weight: 800; margin: 0; line-height: 1.1;">${(l==null?void 0:l.factoryName)||"ফ্যাক্টরি নাম"}</h1>
                        <p style="font-size: 14px; margin-top: 4px; opacity: 0.9; font-weight: 500; letter-spacing: 0.5px;">${(l==null?void 0:l.address)||""}</p>
                        <div style="display: inline-block; background: rgba(255,255,255,0.15); padding: 4px 15px; border-radius: 50px; font-weight: bold; font-size: 12px; margin-top: 8px; border: 1px solid rgba(255,255,255,0.2);">
                            ${w}
                        </div>
                    </div>

                    <div style="position: absolute; top: -20px; left: -20px; width: 150px; height: 150px; background: rgba(255,255,255,0.1); border-radius: 50%;"></div>
                    <div style="position: absolute; bottom: -40px; right: -20px; width: 200px; height: 200px; background: rgba(255,255,255,0.1); border-radius: 50%;"></div>
                </div>
                <div style="height: 20px;"></div>`}else y=`
                <div style="padding: 20px 40px; border-bottom: 2px solid #f3f4f6; margin-bottom: 20px;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <div>
                            <h2 style="font-size: 16px; font-weight: 800; color: #1f2937; margin: 0;">${w}</h2>
                            <p style="font-size: 11px; color: #6b7280;">রিপোর্ট চলমান...</p>
                        </div>
                        <span style="font-size: 11px; color: #9ca3af;">পাতা ${n(r+1,t)}</span>
                    </div>
                </div>`;const N=`
            <table style="width: 100%; border-collapse: collapse; font-size: 13px; font-family: 'Hind Siliguri', sans-serif;">
                ${P}
                <tbody>${m}</tbody>
                ${C}
            </table>`;u+=`
            <div style="width: 794px; min-height: 1123px; background: white; position: relative; overflow: hidden; display: flex; flex-direction: column; margin-bottom: 20px; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">
                ${_}
                ${y}
                <div style="padding: 0 40px; flex-grow: 1; position: relative; z-index: 10;">
                    ${N}
                </div>
                ${F}
                
            <div style="margin-top: auto; padding: 15px; text-align: center; font-size: 10px; color: #9ca3af; font-weight: 600; text-transform: uppercase; letter-spacing: 1px;">
                Generated by Digital Khata
            </div>
        
            </div>
        `}),u};export{W as a,T as g};
