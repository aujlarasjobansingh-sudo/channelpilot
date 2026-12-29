// Desi Kahani 3D - original aivxer cast. Round heads for elders, oval heads for the young ones.
// Every design here (names, hair, clothes, colours) is aivxer's own. Change colours/hair to make new people.
const KURTA=[[-.42,.262,.236],[-.24,.238,.206],[-.06,.206,.176],[.08,.176,.146],[.22,.156,.120],[.36,.170,.122],[.46,.185,.118],[.53,.168,.100],[.575,.112,.078],[.605,.070,.060],[.645,.060,.057]];
const SHIRT=[[-.12,.212,.190],[-.04,.204,.176],[.08,.180,.150],[.22,.158,.120],[.36,.172,.122],[.46,.185,.118],[.53,.168,.100],[.575,.112,.078],[.605,.070,.060],[.645,.060,.057]];
const SAREE=[[-.10,.135,.105],[-.02,.140,.110],[.08,.150,.118],[.22,.152,.114],[.36,.170,.122],[.46,.185,.118],[.53,.168,.100],[.575,.112,.078],[.605,.070,.060],[.645,.060,.057]];
const SLIM=[[-.16,.196,.168],[-.05,.178,.150],[.08,.156,.128],[.22,.144,.110],[.36,.158,.114],[.46,.172,.110],[.53,.156,.094],[.575,.104,.074],[.605,.066,.056],[.645,.056,.054]];
const eye={ic:['#643a1f','#24120a'],lash:0};
export const CAST={
 papa:{name:'Papa',color:'or',legs:{c:'#4a4438',shoe:'#5b3a26'},look:{shape:'round',ring:SHIRT,hem:'#5e1f2a',top:'#7b2b38',topPat:24,sleeve:'#e9dfc8',cuff:'#e9dfc8',collar:'#e9dfc8',skin:'#bd7a43',neck:'#ab6c39',hand:'#bd7a43',hair:{style:'side',c:'#3a3436',top:0.162,w:0.146},glasses:'#2a2228',square:1,
   face:{...eye,cheek:'rgba(208,92,52,.26)',lid:'#ab6c39',brow:'#2a2224',bw:.0105,lip:'#6d2c20',mous:'#2c2527',eyeR:.0400,ex:.0550,ey:.008,low:.004}}},
 mummy:{name:'Mummy',color:'pk',skirt:{c:'#d99a2b',hem:'#0f6b66'},look:{shape:'round',ring:SAREE,hem:'#0f6b66',top:'#0f7f78',sleeve:'#0f7f78',cuff:'#e9b949',cuffR:[.050,.053,.050],skin:'#c98a52',neck:'#b97b46',hand:'#c98a52',hair:{style:'braid',c:'#1d1418',top:0.166,w:0.144,back:.125},earring:{c:'#e9b949',r:.014},pallu:['#d99a2b','#a8450f','#0f6b66'],bangle:['#0f9a90','#e9b949','#0f9a90'],hs:1.03,
   face:{...eye,cheek:'rgba(224,104,76,.34)',lid:'#bb7d49',brow:'#1d1418',bw:.0082,lip:'#9c2f33',lash:1,bindi:1,nosepin:1,eyeR:.0425,ex:.0550,ey:.008,low:.002}}},
 beta:{name:'Kabir',color:'cy',scale:.94,legs:{c:'#39455f',shoe:'#e9e4da'},look:{shape:'oval',ring:SLIM,hem:'#8f3a22',top:'#c4552f',sleeve:'#efe4cf',cuff:'#8f3a22',hood:'#a94424',skin:'#cb8a50',neck:'#b97b45',hand:'#cb8a50',hair:{style:'spiky',c:'#17121a',top:0.174,w:0.124},
   face:{...eye,cheek:'rgba(214,92,52,.30)',lid:'#b97b45',brow:'#1c1214',bw:.0095,lip:'#6d2a22',eyeR:.0400,ex:.0490,ey:.010,low:.010}}},
 didi:{name:'Meher',color:'li',legs:{c:'#d8cfe6',shoe:'#8a4a2a'},look:{shape:'oval',ring:KURTA,hem:'#f0c04a',top:'#6a3fa8',sleeve:'#6a3fa8',cuff:'#f0c04a',cuffR:[.048,.051,.048],skin:'#cf9058',neck:'#bd7f4a',hand:'#cf9058',hair:{style:'pony',c:'#1b1218',top:0.168,w:0.120,band:'#f0c04a'},earring:{c:'#f0c04a',r:.010},bangle:['#d9dce6'],hs:1.02,
   face:{...eye,cheek:'rgba(224,104,76,.32)',lid:'#bd7f4a',brow:'#1b1218',bw:.0080,lip:'#8f3032',lash:1,eyeR:.0410,ex:.0495,ey:.010,low:.010}}},
 nani:{name:'Nani',color:'li',scale:.93,skirt:{c:'#a33c6b',hem:'#e9b949'},look:{shape:'round',ring:SAREE,hem:'#e9b949',top:'#5d7f3a',sleeve:'#5d7f3a',cuff:'#e9b949',cuffR:[.050,.053,.050],skin:'#d39a63',neck:'#c48c57',hand:'#d39a63',hair:{style:'bun',c:'#dcd8dd',top:0.160,w:0.144,r:.060,band:'#e9b949'},earring:{c:'#e9b949'},glasses:'#e8b63c',pallu:['#a33c6b','#e6b45a','#e9b949'],bangle:['#e9b949','#c41f3a','#e9b949'],hs:1.05,
   face:{cheek:'rgba(224,110,80,.34)',ic:['#5c3c28','#231309'],lid:'#c68d58',brow:'#b9b3b8',bw:.0075,lip:'#8c3029',lash:1,wrinkle:1,bindi:1,eyeR:.0425,ex:.0555,ey:.008,low:.002}}},
 dada:{name:'Dada ji',color:'gr',scale:.97,legs:{c:'#f1ece0',shoe:'#6b3f22'},look:{shape:'round',ring:KURTA,hem:'#f1ece0',top:'#8a5a34',topPat:24,sleeve:'#f1ece0',collar:'#8a5a34',skin:'#c4874f',neck:'#b27743',hand:'#c4874f',hair:{style:'thin',c:'#e6e2e4',top:.150,w:.158},glasses:'#4a3a34',
   face:{...eye,cheek:'rgba(214,100,62,.28)',lid:'#b27743',brow:'#dcd7d9',bw:.0110,lip:'#74342a',mous:'#a8a3a9',wrinkle:1,eyeR:.0395,ex:.0550,ey:.008,low:.004}}},
 police:{name:'Inspector',color:'gr',scale:1.03,legs:{c:'#a8874f',shoe:'#3a2218'},look:{shape:'round',ring:SHIRT,hem:'#5a3518',top:'#bb965a',sleeve:'#bb965a',collar:'#a8834a',skin:'#a96a3a',neck:'#985d32',hand:'#a96a3a',cap:'#8f6f3c',hair:'#17121a',badge:1,
   face:{...eye,cheek:'rgba(196,84,48,.22)',lid:'#985d32',brow:'#17121a',bw:.0115,lip:'#5f271d',mous:'#17121a',eyeR:.0385,ex:.0545,ey:.006,low:.004}}},
 thug:{name:'Ajnabi',color:'rd',legs:{c:'#2e2c36',shoe:'#1d1b22'},look:{shape:'oval',ring:SHIRT,hem:'#23252e',top:'#33363f',sleeve:'#33363f',hood:'#2a2c34',skin:'#8f5a34',neck:'#7f4e2c',hand:'#8f5a34',hair:{style:'curly',c:'#141018',top:0.162,w:0.122},
   face:{...eye,cheek:'rgba(150,60,36,.20)',stubble:'rgba(40,24,22,.30)',lid:'#7f4e2c',brow:'#141018',bw:.0115,lip:'#54221c',eyeR:.0365,ex:.0480,ey:.008,low:.010}}},
 padosi:{name:'Verma ji',color:'gr',legs:{c:'#55606e',shoe:'#3a2a20'},look:{shape:'round',ring:SHIRT,hem:'#2f6f5a',top:'#3f8f74',sleeve:'#3f8f74',collar:'#2f6f5a',skin:'#c08048',neck:'#ae703c',hand:'#c08048',hair:{style:'curly',c:'#2b2326',top:0.154,w:0.148},
   face:{...eye,cheek:'rgba(208,92,52,.26)',lid:'#ae703c',brow:'#2b2326',bw:.0100,lip:'#6d2c20',eyeR:.0400,ex:.0545,ey:.008,low:.004}}},
 aunty:{name:'Aunty ji',color:'pk',skirt:{c:'#3b74c9',hem:'#e8e2f2'},look:{shape:'round',ring:SAREE,hem:'#e8e2f2',top:'#b63a4c',sleeve:'#b63a4c',cuff:'#e8e2f2',cuffR:[.050,.053,.050],skin:'#cf9560',neck:'#bd8450',hand:'#cf9560',hair:{style:'bun',c:'#241a1c',top:0.164,w:0.144,by:.115,r:.060},earring:{c:'#e8e2f2',r:.013},pallu:['#3b74c9','#a9c6f0','#e8e2f2'],bangle:['#b63a4c','#e8e2f2'],hs:1.03,
   face:{...eye,cheek:'rgba(224,104,76,.34)',lid:'#bd8450',brow:'#241a1c',bw:.0082,lip:'#a8283a',lash:1,bindi:1,eyeR:.0425,ex:.0550,ey:.008,low:.002}}},
};
