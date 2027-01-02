"""Downloads the nine tracks used in this episode next to this file."""
import os,urllib.request
H=os.path.dirname(os.path.abspath(__file__))
U={
 "Comfortable_Mystery_4.mp3": "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Comfortable%20Mystery%204.mp3",
 "Crypto.mp3": "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Crypto.mp3",
 "Heartbreaking.mp3": "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Heartbreaking.mp3",
 "Impending_Boom.mp3": "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Impending%20Boom.mp3",
 "Lost_Time.mp3": "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Lost%20Time.mp3",
 "Man_Down.mp3": "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Man%20Down.mp3",
 "Reawakening.mp3": "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Reawakening.mp3",
 "Sad_Trio.mp3": "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Sad%20Trio.mp3",
 "Wounded.mp3": "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Wounded.mp3"
}
for f,u in U.items():
    p=os.path.join(H,f)
    if not os.path.exists(p):
        r=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'});open(p+'.part','wb').write(urllib.request.urlopen(r,timeout=120).read());os.replace(p+'.part',p)
    print(f)
