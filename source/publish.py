# Builds the update repo content: version.json, words.json, audio/, APK
import json, re, shutil, os, sys
R='/home/claude/artikel-meister'; A='/home/claude/app'
js=open(f'{A}/www/data.js').read()
dv=int(re.search(r'DATA_V=(\d+)',js).group(1))
L=json.loads(re.search(r'window.LESSONS=(.*?);\n',js).group(1))
V=json.loads(re.search(r'window.VOCAB=(.*?);\n',js).group(1))
au=json.loads(open(f'{A}/www/audio/index.js').read()[len('window.AUDIO_INDEX='):-1])
man=re.search(r'versionCode="(\d+)" android:versionName="([^"]+)"',open(f'{A}/android/AndroidManifest.xml').read())
os.makedirs(f'{R}/audio',exist_ok=True)
for f in os.listdir(f'{A}/www/audio'):
    if f.endswith('.ogg') and not os.path.exists(f'{R}/audio/{f}'): shutil.copy(f'{A}/www/audio/{f}',f'{R}/audio/{f}')
json.dump({'v':dv,'lessons':L,'vocab':V,'audio':au},open(f'{R}/words.json','w'),ensure_ascii=False)
shutil.copy(f'{A}/android/Artikel-Meister.apk',f'{R}/Artikel-Meister.apk')
note=sys.argv[1] if len(sys.argv)>1 else ''
json.dump({'words':dv,'wordsNote':f'{len(L)} درساً · {len(V)} كلمة. {note}'.strip(),'apk':int(man.group(1)),'apkName':man.group(2),'apkNote':note},open(f'{R}/version.json','w'),ensure_ascii=False,indent=1)
open(f'{R}/README.md','w').write('# Artikel-Meister\n\nتحديثات تطبيق Artikel-Meister الشخصي (كلمات DaF kompakt neu A2 + تسجيلات Thorsten).\n')
print('data v',dv,'apk',man.group(1),len(V),'words')
