
export default {
  figures: `{cam:[.12,1.2,11],at:[.12,1.05,0],fov:15.8,figs:[{who:'hero',x:-2.05,yaw:0},{who:'hero',x:-1.2,yaw:40},{who:'hero',x:-.45,yaw:90},{who:'hero',x:.25,yaw:180},{who:'brute',x:1.25,yaw:-25,face:'rage'},{who:'worker',x:2.2,yaw:-15,face:'stare'}]}`,
  faces: `{cam:[0,1.5,6],at:[.01,1.5,0],fov:17,figs:['calm','bored','angry','wow','worried','blink'].map((f,i)=>({who:'hero',x:-1.02+(i%6)*.5-.22,yaw:i%2?20:-20,face:f,only:['head','mark','neck','shirt','collar']}))}`,
  brutes: `{cam:[0,1.95,5],at:[0,1.95,0],fov:9.5,figs:[{who:'brute',x:-.42,yaw:-30,face:'rage'},{who:'brute',x:.1,yaw:20,face:'shock'},{who:'brute',x:.55,yaw:88,face:'strain'}].map(f=>({...f,only:['head','hair','beard','neck']}))}`,
  hands: `{cam:[0,1.2,3],at:[0,1.2,0],fov:16,figs:['relaxed','fist','splay','open'].map((k,i)=>({who:'hero',x:-.52+i*.36,yaw:0,only:['armR','handR'],pose:FG=>({fingersR:FG[k],handR:{local:[.12,.06,.12],d:[.1,1,.1],t:i%2?[-1,0,.2]:[1,0,.2],pole:[1,-1,-.3]}})}))}`,
};
