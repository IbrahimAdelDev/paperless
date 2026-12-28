import subprocess as S,time,re,base64,sys
def adb(*a,**k): return S.run(['adb',*a],capture_output=True,timeout=120,**k).stdout
def sh(c): return adb('shell',c).decode('utf8','ignore')
def dump():
  for _ in range(4):
    sh('uiautomator dump /sdcard/u.xml'); x=sh('cat /sdcard/u.xml')
    if '<node' in x: return x
    time.sleep(2)
  return ''
def shot(n):
  open(n+'.png','wb').write(adb('exec-out','screencap','-p'))
  S.run(['convert',n+'.png','-resize','300x','-quality','45',n+'.jpg'])
  print('IMG',n,base64.b64encode(open(n+'.jpg','rb').read()).decode(),flush=True)
def nodes(x):
  o=[]
  for m in re.finditer(r'<node [^>]*>',x):
    g=lambda k:(re.search(k+r'="([^"]*)"',m[0]) or [0,''])[1]
    b=list(map(int,re.findall(r'\d+',g('bounds')))); o.append((g('text'),g('content-desc'),g('class'),b))
  return o
def tap(name,last=False,part=False,tries=5):
  for _ in range(tries):
    h=[n for n in nodes(dump()) if (n[0]==name or n[1]==name or (part and (name in n[0] or name in n[1]))) and n[3][2]>n[3][0]]
    if h:
      b=h[-1 if last else 0][3]; sh(f'input tap {(b[0]+b[2])//2} {(b[1]+b[3])//2}'); print('TAP',name,b,flush=True); time.sleep(2); return True
    time.sleep(2)
  print('MISSING',name,[(n[0],n[1]) for n in nodes(dump()) if n[0] or n[1]][:40],flush=True); return False
P='com.ibrahimadel.paperless'
print(adb('install','-r','app.apk'))
adb('push','assets/demo/receipt.jpg','/sdcard/Pictures/receipt.jpg'); sh('am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Pictures/receipt.jpg'); sh('content call --uri content://media --method scan_volume --arg external_primary')
sh('logcat -c'); sh(f'monkey -p {P} -c android.intent.category.LAUNCHER 1'); time.sleep(20); shot('1empty')
tap('استيراد من الصور'); time.sleep(5); shot('2picker')
if not tap('Photo taken',part=True,tries=3):
  w,h=map(int,re.findall(r'(\d+)x(\d+)',sh('wm size'))[-1]); sh(f'input tap {w//6} {int(h*.62)}'); time.sleep(2)
for n in ('Add (1)','Add','Done','Select'):
  if tap(n,part=True,tries=1): break
time.sleep(4); shot('3reading')
print('PID1',sh(f'pidof {P}'))
t=time.time()
while time.time()-t<150 and 'جارٍ قراءة' in dump(): time.sleep(2)
print('OCR seconds',round(time.time()-t)); shot('4doc')
tap('النص'); time.sleep(2); shot('5text'); print('TEXT',[n[0] for n in nodes(dump()) if len(n[0])>40],flush=True)
tap('رجوع'); tap('مشاركة'); time.sleep(10); shot('6share'); sh('input keyevent 4'); time.sleep(2)
tap('رجوع'); time.sleep(1); shot('7home'); tap('المجلدات'); shot('8folders'); tap('الإعدادات'); tap('داكن'); time.sleep(1); shot('9dark'); tap('المستندات'); shot('10darkhome')
tap('مسح مستند'); time.sleep(25); shot('11scan'); print('TOP',re.findall(r'(?:topResumedActivity|ResumedActivity).*',sh('dumpsys activity activities'))[:2],flush=True)
for n in ('While using the app','ALLOW'):
  if tap(n,tries=1): break
time.sleep(10); shot('12scan2')
print('PID',sh(f'pidof {P}'))
def crash():
  c=adb('logcat','-b','crash','-d').decode('utf8','ignore')
  print('\n'.join('CRASH '+x[:300] for x in c.split('\n')[:45]),flush=True)
crash()
l=sh('logcat -d'); print('\n'.join('LOG '+x[:300] for x in l.split('\n') if re.search(r'ReactNativeJS|ReactNative:|unknown:React|chromium.*(ERROR|CONSOLE)|ocr asset|am_crash|Force finishing|lowmemory|Killing',x))[-7000:])
