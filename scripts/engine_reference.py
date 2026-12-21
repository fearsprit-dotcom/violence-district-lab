import json,itertools,collections,hashlib,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
D=json.load(open('violence_district_data.json'))
perks={p['name']:p for p in D['perks']}
def dump(path,obj): json.dump(obj,open(path,'w'),ensure_ascii=False,indent=1)

# ---------- 1. klasifikasi: primary|secondary|playstyle|keandalan
C='''Time To Grow Up|escape_speed||chase|sedang
Great Collapse|escape_speed|killer_control|chase,aggressive_stun|sedang
Intense Workout|rescue|team_speed|rescuer|sedang
Break Free|stealth|escape_speed,information|chase,stealth|sedang
Evasive Manoeuvre|vault|escape_speed|chase|sedang
No Way Back|escape_speed|information|chase|rendah
Left Behind|endgame|escape_speed|endgame|rendah
Heads Up|information|escape_speed|chase,solo|tinggi
Hyperactive|status_recovery|movement|chase|tinggi
Perfect Landing|escape_speed||chase|rendah
Quick Recovery|vault|escape_speed|chase|sedang
We're Stronger Together|team_speed||team|sedang
Against All Odds|healing|information|healer,rescuer|sedang
Call Me Back|healing|information|healer,team|sedang
Ambitious Medic|self_recovery|healing|solo|sedang
Born In Blood|team_speed|healing|healer,team|sedang
Enhanced Touch|team_buff|healing,repair|healer,repair|sedang
Second Wind|anti_tunnel||survival|rendah
Expensive Decor|healing||team|sedang
High Karma|self_recovery|anti_tunnel|rescuer,solo|sedang
Last Stand|endgame|healing,information|endgame|rendah
Grab My Hand|healing||rescuer,healer|sedang
Nobody Left Behind|endgame|rescue,information|endgame,rescuer|rendah
Built Different|self_recovery|anti_tunnel|survival|sedang
Desperate|self_recovery|anti_carry|survival,solo|sedang
Pacifist|healing||healer|tinggi
Debut Showcase|information||team,aggressive_stun|sedang
Eyes of Heaven|information||chase,solo|tinggi
Hearing Aid|information||solo,stealth|sedang
On My Own|endgame|information,escape_speed|endgame,solo|rendah
Visual Learner|information|utility|solo|sedang
Familiar Soul|information||team|tinggi
Group Project|repair|team_buff|repair,team|sedang
Perfectionist Planning|repair|information|repair,team|tinggi
On Screen Fear|repair|healing,movement|repair|sedang
Partners In Crime|repair|healing,information|repair,team|sedang
Flawless Execution|repair||repair,solo|rendah
Snake Step|stealth|movement|stealth|tinggi
No Pain No Gain|self_recovery|stealth|solo,survival|tinggi
Iron Tranquility|stealth||stealth,survival|sedang
Flowstate|vault||chase|sedang
Absolute Confidence|team_buff|information|chase,team|sedang
Abrasive|killer_control|information|chase,team|sedang
Bounce Back|information|escape_speed|team,solo|sedang
Carpenter|pallet|information|chase|sedang
Perseverance|repair|rescue,survival|repair,rescuer|sedang
Diminishing Returns|repair_slowdown||slowdown|tinggi
King's Scourge|generator_control|information|slowdown|sedang
Trade Off|generator_control|information|slowdown,hook_pressure|sedang
Veiled Corruption|generator_control|information|slowdown,early_game|tinggi
Visceral Drive|generator_control|information|patrol,hook_pressure|sedang
Cold Blooded|chase_control|information|chase,snowball|sedang
Containment|map_control|chase_speed|chase|tinggi
Touch Of Death|one_shot|information|trap,chase|sedang
Murderous Acrobatics|chase_speed||chase|sedang
Stage Fright|chase_speed|information|chase|rendah
Surge of Power|chase_speed|movement|patrol,chase|sedang
Deep Wound|anti_heal||attrition|sedang
Exposure Therapy|one_shot|anti_heal,information|attrition,snowball|sedang
All Seeing Eye|information|repair_slowdown|patrol,slowdown|sedang
Eyes of Hell|information|chase_control|chase|tinggi
Dread Harvest|generator_control|chase_speed|hook_pressure|sedang
Silent Shadow|stealth||stealth|rendah
Excitement|hook_speed|movement|hook_pressure|tinggi
Brutal Strength|destruction|generator_control|chase,patrol|tinggi
Offscreen Scare|stealth|movement|stealth,patrol|sedang
Predator|information|chase_speed|chase|sedang
Eternal Torment|anti_stun|chase_control,one_shot|chase|sedang
Play With Your Food|chase_speed||chase|rendah
Terror Spread|anti_speed||anti_perk|sedang
Sloppy Mess|anti_heal|information|attrition|tinggi
Resentment Clinger|chase_range||chase|sedang
Echo Location|information||patrol|rendah
Enhanced Senses|information||chase|sedang
Next In Line|information||snowball|sedang
Hard Swing|anti_speed|chase_speed|anti_perk,chase|tinggi
Combo Streak|chase_speed||chase|tinggi
Crackdown|generator_control||slowdown|sedang
Corrupted Path|chase_control||chase|tinggi
Abyssal Covenant|generator_control||slowdown,trap|sedang
Shadow Trace|stealth||stealth,early_game|sedang
Piercing Reverie|generator_control|information|slowdown,hook_pressure|sedang
Blood Between Worlds|generator_control|repair_slowdown|slowdown,attrition|tinggi
Echo Of The Void|information||patrol|sedang
Foundation Staff|anti_heal|repair_slowdown|attrition,hook_pressure|sedang
Sustenance|chase_control|item_block|chase,attrition|sedang
Desire For The Living|information||patrol,chase|sedang
Split The Pain|anti_stun|item_block,information|anti_perk|sedang
Bloodhound|information||attrition,patrol|tinggi
Rotten Stench|repair_slowdown|information|slowdown,attrition|tinggi'''
AMBIG={"Diminishing Returns":"Maksud 'double all valves' tidak jelas.","Expensive Decor":"Kalimat wiki ambigu.","Visual Learner":"Nilai per level dan aturan token tidak ditulis.",
"Time To Grow Up":"Hubungan bonus speed, durasi, dan Winded ditulis membingungkan.","Predator":"Pemicu (lolos chase) bertentangan dengan 'hanya saat chase'.","Terror Spread":"Tidak jelas semua survivor atau hanya yang repair.","Break Free":"Efek mana yang terkena cooldown tidak jelas."}
cls={}
for line in C.split('\n'):
    n,pri,sec,ps,rel=line.split('|'); p=perks[n]
    lvl='CONFLICTING SOURCE' if p['source_status']=='konflik' else 'UNVERIFIED' if n in AMBIG else 'VERIFIED'
    cls[n]=dict(perk_id=p['perk_id'],name=n,side=p['side'],official_wiki_category=None if p['category']=='Killer unlock' else p['category'],
      primary_category=pri,secondary_categories=[x for x in sec.split(',') if x],mechanic_tags=p['mechanic_tags'],activation_conditions=p['activation_condition'],
      effects=dict(description_indonesian=p['effect'],values=p['effect_values'],cooldown=p['cooldown'],duration=p['duration'],range=p['range']),
      status_effects=p['related_status_effects'],limitations=p['limitations'],playstyle_tags=ps.split(','),activation_reliability=rel,
      evidence_level=lvl,evidence_note=p['source_note'] or AMBIG.get(n),classification_basis="interpretasi proyek dari efek perk",source_url=p['source_url'])

# ---------- 2. aturan pasangan
rules={}
def R(a,b,t,why,mech,cond,lvl,conf):
    pa,pb=perks[a],perks[b]; assert pa['side']==pb['side'] and a!=b,(a,b)
    k=frozenset((a,b))
    if k in rules: return   # aturan pertama (paling spesifik) menang
    if 'CONFLICTING SOURCE' in (cls[a]['evidence_level'],cls[b]['evidence_level']) and lvl=='VERIFIED': lvl='STRONG THEORY'
    if 'UNVERIFIED' in (cls[a]['evidence_level'],cls[b]['evidence_level']) and lvl in('VERIFIED','STRONG THEORY'): lvl='THEORY'; conf='rendah'
    ids=sorted([pa,pb],key=lambda p:p['perk_id'])
    rules[k]=dict(rule_id=None,perk_a_id=ids[0]['perk_id'],perk_b_id=ids[1]['perk_id'],perk_a=ids[0]['name'],perk_b=ids[1]['name'],side=pa['side'],
      relationship_type=t,explanation_indonesian=why,mechanical_reason=mech,activation_condition=cond,
      evidence=[f"{p['name']}: {p['effect']} {p['limitations'] or ''}".strip() for p in ids],evidence_level=lvl,confidence=conf,
      source_urls=sorted({pa['source_url'],pb['source_url']}),requires_in_game_testing=True)
def pairs(A,B,*args):
    for a in A:
        for b in B:
            if a!=b: R(a,b,*args)
# spesifik dulu
R("Flawless Execution","Group Project","CONFLICT","Flawless butuh repair sendirian; Group Project butuh teman di generator yang sama.","syarat aktivasi saling meniadakan","saat repair","VERIFIED","tinggi")
R("Flawless Execution","Partners In Crime","CONFLICT","Flawless butuh sendirian; Partners butuh repair berdua untuk aktif.","syarat aktivasi saling meniadakan","saat repair","VERIFIED","tinggi")
R("No Pain No Gain","Ambitious Medic","CONFLICT","No Pain No Gain membuatmu permanen injured, sedangkan Ambitious Medic berguna untuk memulihkan injured.","permanen injured","sepanjang match","STRONG THEORY","sedang")
R("No Pain No Gain","Expensive Decor","CONFLICT","Bonus di-heal hampir tidak terpakai jika permanen injured.","permanen injured","sepanjang match","THEORY","sedang")
R("No Pain No Gain","Last Stand","CONFLICT","Last Stand memulihkan health state, No Pain No Gain membuat permanen injured. Prioritas keduanya tidak ditulis.","dua efek berlawanan","endgame","THEORY","rendah")
R("No Pain No Gain","Desperate","CONDITIONAL","Pulih sendiri dari downed tumpang tindih; bonus wiggle Desperate tetap berguna.","redundansi sebagian","saat downed/digendong","STRONG THEORY","sedang")
R("No Pain No Gain","Iron Tranquility","CONDITIONAL","No Pain No Gain sudah menghentikan genangan darah, jadi pengurangan umur darah mubazir; efek aura di spike tetap berguna.","redundansi sebagian","pasif","STRONG THEORY","sedang")
R("No Pain No Gain","Perseverance","SYNERGY","Perseverance aktif saat injured, dan kamu selalu injured.","status injured permanen","sepanjang match","STRONG THEORY","tinggi")
R("No Pain No Gain","Break Free","COMPLEMENT","Syarat injured untuk menyembunyikan darah selalu terpenuhi.","status injured permanen","fast vault","THEORY","sedang")
R("No Pain No Gain","Built Different","SYNERGY","Bangkit sendiri lewat No Pain No Gain memicu Endurance dari Built Different ('pulih dengan cara apa pun').","self recovery memicu Endurance","saat downed","STRONG THEORY","sedang")
R("Desperate","Built Different","SYNERGY","Pulih sendiri lewat Desperate memicu Endurance Built Different.","self recovery memicu Endurance","setelah downed","STRONG THEORY","sedang")
R("High Karma","Expensive Decor","CONDITIONAL","Anti-Heal dari High Karma membuatmu tidak bisa di-heal selama durasinya.","Anti-Heal memblokir heal","setelah self-unspike","STRONG THEORY","tinggi")
R("High Karma","Ambitious Medic","CONDITIONAL","Selama Anti-Heal, self-heal kemungkinan tidak bisa.","Anti-Heal memblokir heal","setelah self-unspike","THEORY","sedang")
R("High Karma","Second Wind","UNKNOWN","Wiki tidak menjelaskan apakah self-unspike memicu Second Wind.","urutan pemicu tidak diketahui","saat di spike","UNVERIFIED","rendah")
R("Time To Grow Up","Hyperactive","SYNERGY","Hyperactive memulihkan Winded dari Time To Grow Up lebih cepat.","pengurangan Winded","setelah kena hit","THEORY","sedang")
R("Containment","Touch Of Death","CONDITIONAL","Containment memblokir window yang baru kamu lewati, sehingga survivor tidak bisa memicu Touch Of Death selama 12-16 detik.","window terblokir menunda pemicu","setelah Killer vault window","STRONG THEORY","sedang")
R("Containment","Murderous Acrobatics","SYNERGY","Keduanya bekerja pada vault window: satu vault memberi Haste dan memblokir window.","pemicu sama","vault window saat chase","STRONG THEORY","sedang")
R("Touch Of Death","Murderous Acrobatics","COMPLEMENT","Satu vault window menandai window dan memberi Haste.","pemicu sama","vault window saat chase","THEORY","sedang")
for a in ("Brutal Strength","Crackdown"):
    R("Visceral Drive",a,"CONDITIONAL","Saat Visceral Drive aktif, damage tendangan dibatasi 10/13/16%, jadi tambahan damage bisa terpotong. Di luar itu keduanya bekerja.","batas damage tendangan","selama Visceral Drive aktif","STRONG THEORY","sedang")
R("Crackdown","Brutal Strength","SYNERGY","Tendangan generator lebih cepat dan lebih sakit.","sama-sama memperkuat kick","kick generator","STRONG THEORY","sedang")
pairs(["Stage Fright"],["Desire For The Living"],"SYNERGY","Desire For The Living membuka auramu ke survivor, dan itu memicu speed Stage Fright.","aura terungkap adalah pemicu","saat speed boost / break pallet","VERIFIED","tinggi")
pairs(["Silent Shadow","Offscreen Scare","Shadow Trace"],["Stage Fright","Desire For The Living"],"CONDITIONAL","Saat Undetectable aura Killer tersembunyi, sehingga perk yang mengandalkan auramu terlihat bisa tertahan.","Stealth menyembunyikan aura","selama waktu stealth bertumpuk","THEORY","sedang")
pairs(["Excitement"],["Silent Shadow","Shadow Trace"],"CONDITIONAL","Excitement memperbesar intent radius saat menggendong, berlawanan dengan tujuan stealth.","efek intent radius berlawanan","saat menggendong","THEORY","sedang")
pairs(["Exposure Therapy"],["Deep Wound","Sloppy Mess","Foundation Staff"],"CONDITIONAL","Menghambat heal menunda pemicu Exposure Therapy (heal harus selesai), tetapi memperpanjang tekanan.","anti-heal menunda pemicu 'heal selesai'","di terror radius","STRONG THEORY","sedang")
R("Exposure Therapy","Diminishing Returns","COMPLEMENT","Satu damage mengisi token keduanya.","pemicu damage sama","saat survivor terluka","STRONG THEORY","tinggi")
R("Offscreen Scare","Silent Shadow","COMPLEMENT","Dua sumber Undetectable di luar chase dengan pemicu berbeda.","cakupan stealth","di luar chase","THEORY","sedang")
R("All Seeing Eye","King's Scourge","COMPLEMENT","Informasi dan hambatan repair pada tahap generator berbeda.","cakupan generator","saat survivor repair","THEORY","rendah")
R("Sloppy Mess","Rotten Stench","COMPLEMENT","Serangan yang sama menghambat heal dan repair.","pemicu damage","setelah hit","STRONG THEORY","sedang")
R("Hard Swing","Combo Streak","SYNERGY","Satu basic attack memberi Winded ke korban dan speed ke kamu.","pemicu basic attack sama","hit basic attack","STRONG THEORY","tinggi")
R("Terror Spread","Hard Swing","CONDITIONAL","Keduanya memberi Winded; tumpang tindih jika waktunya bersamaan, saling mengisi jika tidak.","status sama","generator selesai / basic attack","THEORY","sedang")

# survivor: Winded
W=["Great Collapse","Break Free","Evasive Manoeuvre","Heads Up","Perfect Landing","Quick Recovery","Time To Grow Up","Last Stand"]
gated={"Great Collapse","Break Free","Heads Up","Perfect Landing","Quick Recovery","Last Stand"}
for a,b in itertools.combinations(W,2):
    if "Time To Grow Up" in (a,b):
        R(a,b,"CONDITIONAL","Winded menghalangi perpanjangan durasi Time To Grow Up (bonus speed-nya tetap), dan Winded dari Time To Grow Up mengunci perk lain.","berbagi status Winded","selama Winded","STRONG THEORY","sedang")
    else:
        lv="VERIFIED" if a in gated and b in gated else "STRONG THEORY"
        R(a,b,"CONFLICT",f"Keduanya memakai Winded. Setelah salah satu aktif, yang lain terkunci sampai Winded hilang."+(" Last Stand memberi Winded tanpa batas." if "Last Stand" in (a,b) else ""),"saling mengunci lewat Winded","selama Winded",lv,"tinggi" if lv=="VERIFIED" else "sedang")
pairs(["Abrasive"],W,"CONFLICT","Abrasive tidak bekerja saat Winded, dan perk pasangannya memberi Winded.","Winded mematikan Abrasive","selama Winded","STRONG THEORY","tinggi")
pairs(["Hyperactive"],[x for x in W if x!="Last Stand"],"SYNERGY","Hyperactive memulihkan Winded 5/10/15% lebih cepat, jadi perk pasangannya lebih sering siap.","pengurangan durasi Winded","selama Winded","STRONG THEORY","tinggi")
R("Hyperactive","Last Stand","UNKNOWN","Winded dari Last Stand tanpa batas waktu; percepatan pemulihan kemungkinan tidak berpengaruh.","durasi tak terbatas","endgame","UNVERIFIED","rendah")
pairs(["Visual Learner"],["Heads Up","Debut Showcase","Hearing Aid","No Way Back","On My Own","Break Free","Last Stand","Carpenter","Against All Odds","Bounce Back","Call Me Back"],"SYNERGY","Visual Learner memperpanjang 3 detik aura yang ditampilkan kepadamu.","perpanjangan durasi aura","saat aura tampil","THEORY","sedang")
pairs(["Visual Learner"],["Quick Recovery","Flowstate"],"COMPLEMENT","Token Visual Learner dipakai saat fast vault window, pemicu yang sama.","pemicu fast vault","fast vault window","THEORY","rendah")
R("Born In Blood","Enhanced Touch","SYNERGY","Satu heal yang selesai memicu keduanya.","pemicu sama","heal yang kamu mulai selesai","VERIFIED","tinggi")
for a,b in itertools.combinations(["Intense Workout","Grab My Hand","High Karma"],2):
    R(a,b,"SYNERGY","Satu kali unspike memicu atau mengaktifkan keduanya.","pemicu unspike sama","saat unspike survivor","STRONG THEORY","tinggi")
pairs(["Call Me Back"],["Born In Blood","Enhanced Touch"],"COMPLEMENT","Heal yang selesai memberi bonus langsung dan menandai target untuk Call Me Back.","rantai dari heal","setelah heal","THEORY","sedang")
pairs(["Pacifist"],["Grab My Hand","Against All Odds"],"COMPLEMENT","Bonus kecepatan heal dari kondisi berbeda; cara penjumlahannya tidak diketahui.","stack heal tidak diketahui","saat heal","THEORY","rendah")
R("Group Project","Partners In Crime","SYNERGY","Keduanya aktif saat repair berdua.","syarat sama","repair bersama","STRONG THEORY","tinggi")
R("Group Project","Perfectionist Planning","COMPLEMENT","Planning menandai generator untuk tim; Group Project mempercepat repair bersama.","informasi mengundang repair bersama","saat repair","THEORY","sedang")
R("Great Collapse","Debut Showcase","SYNERGY","Stun pallet memberi speed dan membuka aura Killer ke tim.","pemicu stun sama","stun dengan pallet","VERIFIED","tinggi")
R("Great Collapse","Carpenter","SYNERGY","Carpenter menegakkan pallet lagi, memberi peluang stun baru.","membuat ulang sumber pemicu","setelah pallet jatuh","STRONG THEORY","sedang")
R("Eyes of Heaven","Carpenter","COMPLEMENT","Mengetahui posisi pallet dan bisa memulihkannya.","informasi + sumber daya","chase","THEORY","sedang")
R("Abrasive","Second Wind","COMPLEMENT","Endurance lebih lama membuka peluang slow ganda Abrasive jika kena hit.","Endurance dianggap Invulnerable","setelah unspike","THEORY","rendah")
R("Abrasive","Built Different","COMPLEMENT","Kena hit saat Endurance bisa menggandakan durasi slow Abrasive.","Endurance dianggap Invulnerable","setelah pulih","THEORY","rendah")
# killer: pemicu sama
pairs(["Cold Blooded"],["Next In Line"],"SYNERGY","Satu down membuka aura survivor dekat dan terjauh.","pemicu down sama","saat down","STRONG THEORY","tinggi")
for a,b in itertools.combinations(["Diminishing Returns","Visceral Drive","Dread Harvest"],2):
    R(a,b,"SYNERGY","Satu kali chaining mengaktifkan keduanya.","pemicu chain sama","chain survivor","STRONG THEORY","sedang")
for a,b in itertools.combinations(["Trade Off","Abyssal Covenant","Crackdown"],2):
    R(a,b,"UNKNOWN","Sama-sama memakai Cursed Chain; wiki tidak menjelaskan apakah satu chain memicu keduanya atau jumlah chain bertambah.","mekanik Cursed Chain bersama","chain di Cursed Chain","UNVERIFIED","rendah")
for a,b in itertools.combinations(["Eternal Torment","Resentment Clinger","Split The Pain"],2):
    R(a,b,"SYNERGY","Satu stun memicu keduanya. Hanya bernilai jika survivor memang men-stun.","pemicu stun sama","saat Killer di-stun","STRONG THEORY","sedang")
pairs(["Predator"],["Cold Blooded","Visceral Drive","Echo Location","Enhanced Senses","Next In Line","Echo Of The Void","Bloodhound","Rotten Stench","Split The Pain","Desire For The Living","Touch Of Death","Exposure Therapy"],"SYNERGY","Predator memberi speed saat kamu membaca aura survivor; perk pasangannya menyediakan aura.","aura sebagai pemicu","saat aura survivor terbaca, Predator tidak cooldown","THEORY","sedang")

out=sorted(rules.values(),key=lambda r:(r['side'],r['perk_a_id'],r['perk_b_id']))
for i,r in enumerate(out,1): r['rule_id']=f"R{i:03d}"

# ---------- 3. analyzer
by_id={p['perk_id']:n for n,p in perks.items()}
W_SCORE={'SYNERGY':2,'COMPLEMENT':1,'CONDITIONAL':0,'UNKNOWN':0,'NEUTRAL':0,'CONFLICT':-2}
def analyze(ids):
    if not 1<=len(ids)<=3 or len(set(ids))!=len(ids): raise ValueError("1-3 perk berbeda")
    names=[by_id[i] for i in ids]
    if len({perks[n]['side'] for n in names})>1: raise ValueError("Survivor dan Killer tidak bisa dicampur")
    prs=[]
    for a,b in itertools.combinations(names,2):
        r=rules.get(frozenset((a,b)))
        prs.append(dict(a=a,b=b,type=r['relationship_type'] if r else 'NEUTRAL',rule_id=r and r['rule_id'],
          evidence_level=r['evidence_level'] if r else None,explanation=r['explanation_indonesian'] if r else "Tidak ada interaksi yang ditemukan di teks wiki. Belum berarti terbukti tidak ada."))
    n=collections.Counter(x['type'] for x in prs)
    label=('BERKONFLIK' if n['CONFLICT'] else 'BELUM DIKETAHUI' if n['UNKNOWN'] else 'BERSYARAT' if n['CONDITIONAL'] else 'SINERGI' if n['SYNERGY'] else 'SALING MELENGKAPI' if n['COMPLEMENT'] else 'NETRAL')
    warn=[]
    wn=[x for x in names if x in W]
    if len(wn)>=2: warn.append(f"{len(wn)} perk berbagi Winded: "+", ".join(wn))
    warn+=[f"{x}: sumber bertentangan/ambigu ({cls[x]['evidence_note']})" for x in names if cls[x]['evidence_level']!='VERIFIED']
    roles=sorted({cls[x]['primary_category'] for x in names}|{s for x in names for s in cls[x]['secondary_categories']})
    core=(['information','repair','healing','escape_speed','stealth'] if perks[names[0]]['side']=='Survivor' else ['information','generator_control','chase_speed','anti_heal','stealth'])
    order={'rendah':0,'sedang':1,'tinggi':2}
    return dict(perks=names,overall_compatibility=label,score=sum(W_SCORE[x['type']] for x in prs),synergy_count=n['SYNERGY'],complement_count=n['COMPLEMENT'],
      conflict_count=n['CONFLICT'],conditional_count=n['CONDITIONAL'],unknown_count=n['UNKNOWN'],pairs=prs,strengths=roles,
      weaknesses=[c for c in core if c not in roles],activation_reliability=min((cls[x]['activation_reliability'] for x in names),key=order.get),warnings=warn)

# ---------- 4. status effect
S=collections.OrderedDict()
def st(name,desc,given,removed,dur,eff,give=(),req=(),mod=()):
    S[name]=dict(name=name,description_indonesian=desc,source_url="https://violencedistrict.fandom.com/wiki/Status_effects",how_applied=given,how_removed=removed,duration=dur,effect_on_player=eff,
      perks_applying=list(give),perks_requiring=list(req),perks_removing_or_modifying=list(mod))
U='unknown'
def has(s): return [n for n,p in perks.items() if s in p['related_status_effects']]
st("Winded","Kelelahan","Dipakai setelah perk tertentu aktif; Terror Spread dan Hard Swing","Habis waktu","30-70 s; Last Stand tanpa batas","Perk yang memberi Winded tidak bisa dipakai",W+["Terror Spread","Hard Swing"],[],["Hyperactive"])
st("Haste","Gerak lebih cepat","Perk, ability, item",U,"tergantung sumber","Speed naik",[n for n,p in perks.items() if 'Haste' in p['related_status_effects']],["Lihat catatan: wiki tidak menyebut perk yang mensyaratkan"][:0])
st("Hindered","Gerak melambat","Perk, ability, Holy Water","Habis waktu","tergantung sumber","Speed turun",["Abrasive","Cold Blooded","Eyes of Hell","Eternal Torment","Corrupted Path","Sustenance"],[],["Hyperactive (hanya yang bukan dari Killer)"])
st("Exposure","Aura terlihat","Perk, ability, item","Habis waktu / anti-aura","tergantung sumber","Posisi diketahui lawan",[n for n,p in perks.items() if 'aura' in p['mechanic_tags']],["Stage Fright","Predator","Desire For The Living"],["Snake Step","Iron Tranquility","Visual Learner"])
st("Stealth","Intent radius dan aura Killer tersembunyi (Undetectable)","Perk Killer, ability",U,"tergantung sumber","Killer sulit dideteksi; tidak menembus Eyes of Heaven; Motion Tracker menembusnya",["Silent Shadow","Offscreen Scare","Shadow Trace"])
st("Translucency","Transparan/tak terlihat","The Slasher (Lake of Mist), The Hidden (diam)",U,"13 s untuk Lake of Mist","Sulit dilihat")
st("Anti-Heal","Tidak bisa di-heal","High Karma, Deep Wound, Evil's Grasp, Twist of Fate macet","Habis waktu; cara lain unknown","20-110 s","Heal tidak bisa",["High Karma","Deep Wound"])
st("Vulnerable","Satu hit langsung down","King's Scourge, Touch Of Death, Exposure Therapy, Eternal Torment","Habis waktu","5-30 s, bisa lebih untuk Exposure Therapy","Down dalam satu hit (tombak Veil tidak)",["King's Scourge","Touch Of Death","Exposure Therapy","Eternal Torment"])
st("Butchered","Darah lebih deras, heal lambat","Sloppy Mess",U,U,"Heal lambat 15/20/25% (halaman status: 25/30/35%)",["Sloppy Mess"])
st("Corrupted","Meninggalkan jejak korupsi","Corrupted Path",U,"20/25/30 s","Jejak memperlambat 7%",["Corrupted Path"])
st("Endurance","Kebal serangan Killer","Built Different","Habis waktu","6/7/8 s; diperpanjang Second Wind","Tidak bisa dilukai",["Built Different","Perseverance"],[],["Second Wind","Abrasive (slow ganda saat invulnerable)"])
st("Silenced","Tidak bisa memakai item","Sustenance, Split The Pain, Your Heart Is Mine","Habis waktu / bebas dari rantai","10-35 s","Item terkunci; dengan Split The Pain recharge item berhenti",["Sustenance","Split The Pain"])
st("Fatigue","Lelah setelah aksi (Frenzy, setelah unspike)","Frenzy; setelah di-unspike","Habis waktu","Frenzy 2,5 s; unspike unknown","Melambat",(),[],["Second Wind"])
st("Pestilence","Infeksi The Cure","Elucidation, SCP-049-2","Otomatis setelah 90 s","90 s","Memberi The Cure bonus speed break/vault")
S["Winded"]["note"]="Aturan conflict Winded bertumpu pada definisi halaman Status effects."
S["Endurance"]["note"]="Menyamakan Endurance, invulnerable, dan Invulnerability (Perseverance) adalah asumsi proyek."

# ---------- 5. Killer x ability
# (ability tags, status, penguat, pengganggu, keyakinan, alasan)
KA={
"Lake of Mist":("stealth,mobility",["Stealth","Haste"],["Offscreen Scare","Silent Shadow"],[],"THEORY","Perk stealth memperpanjang tekanan tak terlihat di luar mist."),
"Pursuit":("chase,destruction",["Hindered"],["Brutal Strength"],[],"UNVERIFIED","Pursuit menghancurkan pallet dengan sentuhan; apakah Brutal Strength berpengaruh tidak diketahui."),
"Stalk":("stealth,charge",["Stealth"],[],["Desire For The Living"],"THEORY","Membuka aura sendiri merusak mode stalker."),
"Evil's Grasp":("grab,anti_heal",["Anti-Heal"],["Play With Your Food"],["Exposure Therapy"],"THEORY","Grab tidak dihitung basic attack menurut patch; interaksi token perlu diuji."),
"Frenzy":("chase,multi_hit",[],["Sloppy Mess","Resentment Clinger"],["Combo Streak"],"STRONG THEORY","Combo Streak tidak bekerja dengan Frenzy (patch 30 Sep 2025)."),
"Passive":("stealth",["Translucency"],[],[],"UNVERIFIED","Tidak ada bukti interaksi."),
"Mark":("lunge,info",[],[],["Combo Streak"],"STRONG THEORY","Patch 30 Sep 2025 menyebut Combo Streak tidak bekerja dengan lunge Hidden."),
"Leap":("mobility",[],[],[],"UNVERIFIED","Tidak ada bukti interaksi."),
"Mask Up":("transform,random",[],["Hard Swing","Combo Streak"],[],"THEORY","Keunggulan mask bersifat acak, jadi efek perk tidak selalu sejalan."),
"Dark Severance":("melee_area",[],[],["Combo Streak"],"STRONG THEORY","Patch 30 Sep 2025 menyebut Combo Streak tidak bekerja dengan slash."),
"Abyssal Burst":("global_slow,info",["Hindered","Exposure"],["Predator"],[],"THEORY","Burst membuka aura yang bisa memicu Predator."),
"Pierced Vow":("ranged",["Hindered"],["Blood Between Worlds"],["Touch Of Death","Exposure Therapy"],"STRONG THEORY","Tombak tidak bisa one-shot survivor Vulnerable (patch 14 Nov 2025); Blood Between Worlds terpicu damage apa pun."),
"Through the Veil":("ranged,wall_bypass",[],[],[],"UNVERIFIED","Tidak ada bukti interaksi tambahan."),
"Elucidation":("zoning,slow",["Pestilence","Hindered"],["Desire For The Living"],[],"THEORY","Pestilence memberi boost break/vault; apakah dihitung 'speed boost' belum diketahui."),
"I Am The Cure":("minion,hook_alternative",["Hindered","Pestilence"],[],["Sustenance","Piercing Reverie"],"THEORY","Mengubah korban tanpa spike bisa mengurangi pemicu berbasis spike."),
"Your Heart Is Mine":("tether,pull",["Silenced"],[],[],"UNVERIFIED","Tidak ada bukti interaksi tambahan."),
"Tendons":("trap",["Exposure"],["Predator","Bloodhound"],[],"THEORY","Jebakan melukai dan membuka survivor: mengisi target Bloodhound dan bisa memicu Predator.")}
ka=[]
for k in D['killers']:
    for a in k['abilities']:
        if a['name'] not in KA: continue
        t,s,up,down,lv,why=KA[a['name']]
        for x in up+down: assert x in perks
        ka.append(dict(killer=k['name'],ability=a['name'],effect=a['description_indonesian'],mechanic_tags=t.split(','),status_effects=s,
          perks_may_enhance=[perks[x]['perk_id'] for x in up],perks_may_hinder=[perks[x]['perk_id'] for x in down],evidence_level=lv,reason=why,
          source_note=a['source_note'],source_url=k['source_url'],requires_in_game_testing=True))

# ---------- 6. konflik sumber: simpan kedua versi
V=[("Sustenance","durasi slow","tabel perk halaman The Cure","4/5/6 s","2026-11-20","patch 24 Okt 2026 (halaman sama)","2/3/4 s","2026-10-24"),
("Crackdown","tambahan damage generator","teks perk halaman The Masked","4/7/10%","2026-12-16","patch 17 Jan 2026","3/6/9 charge","2026-01-17"),
("Through the Veil","cooldown","bagian Skills halaman The Veil","30 s","2026-12-16","patch 24 Okt 2026","45 s","2026-10-24"),
("High Karma","durasi Anti-Heal","halaman Perks","110/95/80 s","2026-12-21","BUILDS SURV","90/75/60 s","2026-11-05"),
("Heads Up","durasi Winded","halaman Perks","50 s","2026-12-21","BUILDS SURV","40 s","2026-11-05"),
("Born In Blood","speed","halaman Perks","10/20/30%","2026-12-21","Updates","30/40/50%","2025-09-12"),
("Last Stand","durasi aura","halaman Perks","5/7/10 s","2026-12-21","Updates","10/15/20 s","2025-09-12"),
("Desperate","wiggle","halaman Perks","20/25/30%","2026-12-21","Updates","10/15/20%","2025-09-12"),
("Sloppy Mess","pengurangan heal","halaman The Killer","15/20/25%","2026-12-16","Status effects","25/30/35%","2026-06-03"),
("Combo Streak","special attack","teks perk halaman The Masked","memberi 2% speed","2026-12-16","patch 30 Sep 2025","tidak bekerja dengan special attack","2025-09-30"),
("Alex (Swan)","kecepatan charge","tabel mask","30 studs/s, 3 s","2026-12-16","patch 24 Okt 2026","27 studs/s, 3,6 s","2026-10-24"),
("Jake (Cobra)","mask pemberi pisau","tabel mask","Jake","2026-12-16","catatan halaman The Masked","Dennis (Wolf)","2026-12-16"),
("Parrying Dagger","cooldown","halaman item","60 s","2026-12-12","Updates","50 s","2025-11-14"),
("Dread Harvest","kecepatan regresi","halaman Perks","100/130/160%","2026-12-21","teks build halaman The Slasher","100-200%","2026-12-16"),
("Adrenaline Shot","speed","halaman item","5%","2026-12-12","Updates","10%","2025-08-09"),
("The Veil","kecepatan dasar","bagian Stats","115%","2026-12-16","bagian Tips halaman yang sama","110%","2026-12-16"),
("Flashlight","durasi/fuel","halaman item","20 s","2026-05-22","Updates","15 s","2025-07-18")]
src=[dict(subject=s,field=f,evidence_level="CONFLICTING SOURCE",versions=[dict(source=a,value=av,date=ad),dict(source=b,value=bv,date=bd)],resolved=False) for s,f,a,av,ad,b,bv,bd in V]

# ---------- tulis data
CL=list(cls.values())
dump('data/perk_categories.json',CL)
tags=collections.defaultdict(list)
for c in CL:
    for t in c['mechanic_tags']: tags[t].append(c['perk_id'])
dump('data/mechanic_tags.json',dict(sorted(tags.items())))
dump('data/status_effects.json',list(S.values()))
dump('data/synergy_rules.json',[r for r in out if r['relationship_type'] in('SYNERGY','COMPLEMENT')])
dump('data/conflict_rules.json',[r for r in out if r['relationship_type']=='CONFLICT'])
dump('data/conditional_rules.json',[r for r in out if r['relationship_type'] in('CONDITIONAL','UNKNOWN')])
dump('data/killer_ability_interactions.json',ka)
dump('data/source_conflicts.json',src)

# ---------- dokumen
H="Diperiksa dari wiki pada 21 Desember 2026. **Belum ada satu pun yang diuji di dalam game.**\n"
def md(name,title,body): open('docs/'+name,'w').write(f"# {title}\n\n{H}\n{body}\n")
def table(head,rows): return "\n".join(["| "+" | ".join(head)+" |","|"+"---|"*len(head)]+["| "+" | ".join(str(x).replace('|','/') for x in r)+" |" for r in rows])
legend="VERIFIED = teks wiki kedua perk menyatakan mekaniknya secara jelas (bukan diuji di game). STRONG THEORY = kesimpulan logis dari teks. THEORY = perlu diuji. UNVERIFIED = info tidak cukup.\n\n"
md('PERK_CLASSIFICATION.md','Klasifikasi perk',"Kategori wiki = resmi. Kategori primer, playstyle, dan keandalan = interpretasi proyek.\n\n"+table(["Perk","Sisi","Kategori wiki","Primer","Sekunder","Playstyle","Keandalan","Bukti"],
  [[c['name'],c['side'],c['official_wiki_category'] or '-',c['primary_category'],", ".join(c['secondary_categories']),", ".join(c['playstyle_tags']),c['activation_reliability'],c['evidence_level']] for c in CL]))
md('STATUS_EFFECT_ANALYSIS.md','Status effect',"\n".join(f"## {s['name']}\n{s['description_indonesian']}. Efek: {s['effect_on_player']}.\n\n- Diberikan: {s['how_applied']}\n- Hilang: {s['how_removed']}\n- Durasi: {s['duration']}\n- Perk pemberi: {', '.join(s['perks_applying']) or '-'}\n- Perk yang mensyaratkan: {', '.join(s['perks_requiring']) or 'unknown'}\n- Perk pengubah: {', '.join(s['perks_removing_or_modifying']) or 'unknown'}\n"+(f"- Catatan: {s['note']}\n" if 'note' in s else '') for s in S.values()))
def ruledoc(types):
    b=legend
    for side in ('Survivor','Killer'):
        for t in types:
            rs=[r for r in out if r['side']==side and r['relationship_type']==t]
            if rs: b+=f"## {side}: {t} ({len(rs)})\n"+table(["ID","Perk A","Perk B","Alasan","Bukti","Keyakinan"],[[r['rule_id'],r['perk_a'],r['perk_b'],r['explanation_indonesian'],r['evidence_level'],r['confidence']] for r in rs])+"\n\n"
    return b
md('SYNERGY_ANALYSIS.md','Analisis synergy',ruledoc(['SYNERGY','COMPLEMENT']))
md('CONFLICT_ANALYSIS.md','Analisis conflict dan conditional',ruledoc(['CONFLICT','CONDITIONAL','UNKNOWN']))
md('KILLER_ABILITY_ANALYSIS.md','Perk x ability Killer',table(["Killer","Ability","Mungkin memperkuat","Mungkin mengganggu","Bukti","Alasan"],
  [[x['killer'],x['ability'],", ".join(by_id[i] for i in x['perks_may_enhance']) or '-',", ".join(by_id[i] for i in x['perks_may_hinder']) or '-',x['evidence_level'],x['reason']] for x in ka]))
md('UNVERIFIED_MECHANICS.md','Mekanik belum terverifikasi',"## Sumber bertentangan (kedua versi disimpan)\n"+table(["Subjek","Data","Versi A","Versi B"],[[c['subject'],c['field']]+[f"{v['value']} ({v['source']}, {v['date']})" for v in c['versions']] for c in src])+
 "\n\nTanggal = tanggal patch, atau tanggal edit terakhir halaman wiki.\n\n## Teks perk ambigu\n"+"\n".join(f"- **{k}**: {v}" for k,v in AMBIG.items())+
 "\n\n## Pertanyaan untuk diuji di game (urut dampak)\n1. Apakah Winded benar mengunci semua perk pemberi Winded? (dasar sebagian besar conflict)\n2. Apakah speed boost dan bonus heal dari beberapa perk bisa ditumpuk?\n3. Apakah satu Cursed Chain memicu Trade Off, Abyssal Covenant, dan Crackdown sekaligus?\n4. Apakah Endurance sama dengan invulnerable untuk Abrasive?\n5. Apakah Undetectable menahan Stage Fright dan Desire For The Living?\n")

# contoh + distribusi
def ids(*n): return [perks[x]['perk_id'] for x in n]
EX=[analyze(ids(*x)) for x in (("Great Collapse","Debut Showcase","Carpenter"),("Heads Up","Quick Recovery","Abrasive"),("Containment","Touch Of Death","Murderous Acrobatics"))]
dist={}
for side in ('Survivor','Killer'):
    pid=[p['perk_id'] for p in D['perks'] if p['side']==side]
    dist[side]=collections.Counter(analyze(list(c))['overall_compatibility'] for c in itertools.combinations(pid,3))
def exmd(e): return f"### {' + '.join(e['perks'])}\n**{e['overall_compatibility']}** (skor {e['score']}), keandalan aktivasi: {e['activation_reliability']}\n\n"+"\n".join(f"- {p['a']} ↔ {p['b']}: {p['type']}. {p['explanation']}" for p in e['pairs'])+"\n"+"".join(f"- Peringatan: {w}\n" for w in e['warnings'])
total={s:sum(v.values()) for s,v in dist.items()}
md('BUILD_ANALYZER_DESIGN.md','Desain Build Analyzer',f"""Implementasi acuan: `tools/engine.py`, fungsi `analyze(ids)`.

## Alur
1. Validasi: 1-3 perk, tidak duplikat, satu sisi.
2. Ambil efek tiap perk dari `perk_categories.json`.
3. Periksa pasangan A-B, A-C, B-C. Tanpa aturan = NEUTRAL (bukan bukti tidak ada interaksi).
4. Cek level build: berapa perk berbagi Winded, perk dengan sumber bermasalah.
5. Cakupan: fungsi yang ada (strengths) dan fungsi inti yang tidak ada (weaknesses).
6. Keandalan aktivasi = nilai terendah dari ketiga perk.

## Label keseluruhan (diperiksa berurutan)
BERKONFLIK, BELUM DIKETAHUI, BERSYARAT, SINERGI, SALING MELENGKAPI, NETRAL.

## Skor
SYNERGY +2, COMPLEMENT +1, CONFLICT -2, lainnya 0. Bobot ini pilihan desain, **bukan** ukuran win rate. Tampilkan label dan alasan lebih menonjol daripada skor.

## Cakupan aturan saat ini
"""+table(["Sisi","Kombinasi 3 perk","Semua pasangan NETRAL","BERKONFLIK","BELUM DIKETAHUI","BERSYARAT","SINERGI","SALING MELENGKAPI"],
 [[s,total[s],v['NETRAL'],v['BERKONFLIK'],v['BELUM DIKETAHUI'],v['BERSYARAT'],v['SINERGI'],v['SALING MELENGKAPI']] for s,v in dist.items()])+
"""

## Kelemahan desain
- Label hanya berdasar pasangan yang punya aturan; SINERGI bisa berarti satu pasangan saja.
- Interaksi tiga arah belum dimodelkan selain Winded.
- Stacking angka tidak dihitung karena aturannya tidak diketahui.
- Item dan lawan (perk sisi seberang) belum diperhitungkan.

## Contoh keluaran
"""+"\n".join(exmd(e) for e in EX))

# ---------- validasi
errs=[]
if len(CL)!=90 or len({c['perk_id'] for c in CL})!=90: errs.append("klasifikasi/duplikat")
for r in out:
    if r['perk_a_id'] not in by_id or r['perk_b_id'] not in by_id or not r['explanation_indonesian'] or not r['evidence_level']: errs.append(r['rule_id'])
if len({(r['perk_a_id'],r['perk_b_id']) for r in out})!=len(out): errs.append("pasangan ganda")
subj={c['subject'] for c in src}
miss=[n for n,p in perks.items() if p['source_status']=='konflik' and n not in subj]
if miss: errs.append(("konflik sumber hilang",miss))
for f in os.listdir('data'): json.load(open('data/'+f))
for line in open('backup/SHA256SUMS'):
    h,f=line.split()
    if hashlib.sha256(open(f,'rb').read()).hexdigest()!=h: errs.append("data awal berubah: "+f)
print("errors",errs)
print("rules",len(out),collections.Counter(r['relationship_type'] for r in out),collections.Counter(r['evidence_level'] for r in out))
print("perks tanpa aturan",[n for n in perks if not any(n in k for k in rules)])
print("classif",collections.Counter(c['evidence_level'] for c in CL),"ka",len(ka))
print(dist)
for e in EX: print(e['perks'],e['overall_compatibility'],e['score'])
