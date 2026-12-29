"""Desi Kahani 3D - made by Kirdaar Lab.  python3 tools/people.py <episode>
Finds people in the script who have no design yet, makes a fitting recipe from their id and name, picks a voice, and writes both into story.json. Edit the recipe there to change them."""
import sys,json,re,zlib
KNOWN='papa mummy beta didi nani dada police thug padosi aunty'.split()
# words in the id or name -> recipe
RULES=[
 (r'doctor|vaidya',dict(age='bada',outfit='coat',glasses=1,colors=dict(top='#f2f3f1',accent='#7fb6d6',bottom='#3a4152'))),
 (r'nurse|sister',dict(age='jawan',gender='f',outfit='kurta',hair='bun',colors=dict(top='#dff0ee',accent='#4aa39a',bottom='#dff0ee'))),
 (r'guard|chowkidar|watchman',dict(age='bada',outfit='uniform',cap='#23335a',moustache=1,skin='saanwla',colors=dict(top='#4a6a9a',bottom='#26304a',accent='#23335a'))),
 (r'bachchi|ladki|gudiya|munni|beti|pari',dict(age='bachcha',gender='f',outfit='frock',hair='pony',colors=dict(top='#e86a8a',accent='#ffe08a',bottom='#f3ede0'))),
 (r'bachcha|baccha|munna|chotu|golu|pinku|bacha',dict(age='bachcha',outfit='tshirt',hair='spiky',colors=dict(top='#f0b429',accent='#c0492b',bottom='#3c5a8a'))),
 (r'chor|goonda|gunda|badmash|kidnap',dict(age='jawan',outfit='hoodie',hair='curly',beard=1,skin='saanwla',colors=dict(top='#2f3138',accent='#1f2026',bottom='#26262e'))),
 (r'sadhu|baba|pandit|maulvi|tantrik',dict(age='buzurg',outfit='kurta',beard=1,moustache=1,hair='pagdi',pagdi='#e07a2c',colors=dict(top='#e07a2c',accent='#a8450f',bottom='#e9d8b8'))),
 (r'sardar|singh|paaji|sikh',dict(age='bada',outfit='shirt',beard=1,moustache=1,hair='pagdi',pagdi='#24509a')),
 (r'kisan|farmer|gaon|sarpanch',dict(age='bada',outfit='kurta',moustache=1,hair='pagdi',pagdi='#f1ece0',skin='saanwla',colors=dict(top='#f1ece0',accent='#d9cdb4',bottom='#f1ece0'))),
 (r'delivery|courier|parcel',dict(age='jawan',outfit='tshirt',cap='#d2352a',colors=dict(top='#d2352a',accent='#f3ede0',bottom='#2e3442'))),
 (r'driver|taxi|cab|auto|rickshaw|truck',dict(age='bada',outfit='shirt',moustache=1,skin='saanwla',stubble=1,colors=dict(top='#a8874f',bottom='#6d5836',accent='#8a6d3c'))),
 (r'teacher|madam|ma.?am|principal',dict(age='bada',gender='f',outfit='saree',glasses=1,hair='bun')),
 (r'boss|manager|sir$|neta|minister|vakeel|lawyer',dict(age='bada',outfit='jacket',hair='side',glasses=1,colors=dict(top='#2b2f3e',accent='#eef0f4',bottom='#2b2f3e'))),
 (r'dukan|shop|bania|chai|halwai|mechanic|plumber|electric|bijli|kaam|mistri',dict(age='bada',outfit='shirt',moustache=1,stubble=1)),
 (r'dadi|budhiya|amma',dict(age='buzurg',gender='f',outfit='saree',hair='bun',glasses=1)),
 (r'budhe|budha|dadu|nana|kaka|tau',dict(age='buzurg',outfit='kurta',moustache=1,hair='thin')),
 (r'bhabhi|chachi|mami|bua|mausi|padosan|biwi|patni|dulhan',dict(age='bada',gender='f',outfit='saree',hair='braid')),
 (r'chacha|mama|fufa|mausa|jija|pati|uncle',dict(age='bada',outfit='shirt',moustache=1)),
 (r'saheli|girl|priya|riya|neha|pooja|simran|anjali|sana|kavya|dost_f|friend_f',dict(age='jawan',gender='f',outfit='kurta',hair='long')),
 (r'bhaiya|bhai|dost|friend|ladka|rahul|rohan|aman|student',dict(age='jawan',outfit='hoodie')),
]
VOICE=dict(m=dict(bachcha=['TX3LPaxmHKxFdv7VOQHJ'],kishor=['TX3LPaxmHKxFdv7VOQHJ'],jawan=['bIHbv24MWmeRgasZH58o','IKne3meq5aSn9XLyUdCD','TX3LPaxmHKxFdv7VOQHJ'],bada=['iP95p4xoKVk53GoZ742B','cjVigY5qzO86Huf0OWal','nPczCjzI2devNBz1zQrb','CwhRBWXzGAHq8TQ4Fs17'],buzurg=['pqHfZKP75CvOlQylNhV4']),
 f=dict(bachcha=['cgSgspJ2msm6clMCkdW9'],kishor=['cgSgspJ2msm6clMCkdW9'],jawan=['FGY2WhTYpPnrIDTdsKH5','EXAVITQu4vr4xnSDxMaL'],bada=['Xb7hH8MSUJpSbSDYk0k2','XrExE9yKIg1WjnnlVkGX'],buzurg=['pFZP5JQG7iQjIQuC4Bku']))
# women's names and words: they turn any job into a woman's design
WOMAN=r'\b(mahila|aurat|lady|mrs|ms|miss|smt|didi|devi|kumari|rani|bai|begum|kaur|meera|mira|sita|gita|geeta|radha|sunita|anita|kavita|savita|rekha|seema|reema|asha|usha|lata|maya|puja|pooja|priya|neha|riya|ria|diya|tara|isha|nisha|disha|anu|anjali|sonia|sonali|deepa|deepika|shreya|swati|jyoti|kiran_f|fatima|ayesha|zoya|noor|lakshmi|laxmi|parvati|kamla|vimla|sarita|sangeeta|simran|manpreet_f|kavya|aarti|arti|pinky|rinku_f|tanvi|sneha|komal|payal|ritu|shanti|sushila|mary|nancy)\b'
def fill(ST):
    cast=ST.setdefault('cast',{});new=[]
    for w in dict.fromkeys(l['who'] for s in ST['shots'] for l in s.get('lines',[])):
        c=cast.setdefault(w,{}) if w not in KNOWN else cast.get(w,{});h=zlib.crc32(w.encode())
        if w in KNOWN:continue
        if not(c.get('make') or c.get('like') or c.get('look') or c.get('custom')):
            key=(w+' '+c.get('name','')).lower();c['make']=dict(next((r for p,r in RULES if re.search(p,key)),dict(age='bada',gender='m')));woman=re.search(WOMAN,re.sub(r'[_\d.]+',' ',key))
            if woman and c['make'].get('gender')!='f':
                c['make']['gender']='f'
                for k in('moustache','beard','stubble','pagdi'):c['make'].pop(k,None)
                if c['make'].get('hair') in(None,'pagdi','spiky','curly','side','thin'):c['make']['hair']='bun' if c['make'].get('age')=='buzurg' else 'pony' if c['make'].get('age') in('bachcha','kishor') else 'long' if w.__len__()%2 else 'braid'
                if c['make'].get('outfit') in('shirt','hoodie'):c['make']['outfit']='kurta'
            new.append(w)
        m=c.get('make',{});c.setdefault('name',w.replace('_',' ').capitalize());c.setdefault('color',['gr','rd','or','cy','li','pk'][h%6])
        if not c.get('voice') and not c.get('like'):v=VOICE[m.get('gender','m')][m.get('age','bada')];c['voice']=v[h%len(v)]
    return new
if __name__=='__main__':
    p=sys.argv[1].rstrip('/')+'/story.json';s=open(p).read();ST=json.loads(s);b=json.dumps(ST);new=fill(ST)
    if json.dumps(ST)!=b:json.dump(ST,open(p,'w'),ensure_ascii=False,indent=1)
    for w in new:print(f"Naya character bana: {w} ({ST['cast'][w]['name']}) -> {ST['cast'][w]['make']}")
