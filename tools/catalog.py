import json, re
from pyongc import ongc

CALD = {1:'NGC188',2:'NGC40',3:'NGC4236',4:'NGC7023',5:'IC342',6:'NGC6543',7:'NGC2403',8:'NGC559',9:'Sh2-155',10:'NGC663',
11:'NGC7635',12:'NGC6946',13:'NGC457',14:'NGC869',15:'NGC6826',16:'NGC7243',17:'NGC147',18:'NGC185',19:'IC5146',20:'NGC7000',
21:'NGC4449',22:'NGC7662',23:'NGC891',24:'NGC1275',25:'NGC2419',26:'NGC4244',27:'NGC6888',28:'NGC752',29:'NGC5005',30:'NGC7331',
31:'IC405',32:'NGC4631',33:'NGC6992',34:'NGC6960',35:'NGC4889',36:'NGC4559',37:'NGC6885',38:'NGC4565',39:'NGC2392',40:'NGC3626',
41:'Mel025',42:'NGC7006',43:'NGC7814',44:'NGC7479',45:'NGC5248',46:'NGC2261',47:'NGC6934',48:'NGC2775',49:'NGC2237',50:'NGC2244',
51:'IC1613',52:'NGC4697',53:'NGC3115',54:'NGC2506',55:'NGC7009',56:'NGC246',57:'NGC6822',58:'NGC2360',59:'NGC3242',60:'NGC4038',
62:'NGC247',63:'NGC7293',64:'NGC2362',65:'NGC253',66:'NGC5694',67:'NGC1097',68:'NGC6729',69:'NGC6302',70:'NGC300',
71:'NGC2477',72:'NGC55',73:'NGC1851',74:'NGC3132',75:'NGC6124',76:'NGC6231',77:'NGC5128',78:'NGC6541',79:'NGC3201',80:'NGC5139',
81:'NGC6352',82:'NGC6193',83:'NGC4945',84:'NGC5286',85:'IC2391',86:'NGC6397',87:'NGC1261',88:'NGC5823',89:'NGC6087',90:'NGC2867',
91:'NGC3532',92:'NGC3372',93:'NGC6752',94:'NGC4755',95:'NGC6025',96:'NGC2516',97:'NGC3766',98:'NGC4609',99:'Coalsack',100:'IC2944',
101:'NGC6744',102:'IC2602',103:'NGC2070',104:'NGC362',105:'NGC4833',106:'NGC104',107:'NGC6101',108:'NGC4372',109:'NGC3195'}

NAMES = {'M1':'Crab','M8':'Lagoon','M13':'Hercules Cluster','M16':'Eagle','M17':'Omega','M20':'Trifid','M27':'Dumbbell','M31':'Andromeda',
'M33':'Triangulum','M42':'Orion Nebula','M43':"De Mairan's",'M44':'Beehive','M45':'Pleiades','M51':'Whirlpool','M57':'Ring','M63':'Sunflower',
'M64':'Black Eye','M74':'Phantom','M76':'Little Dumbbell','M78':'M78 reflection','M81':"Bode's",'M82':'Cigar','M83':'Southern Pinwheel',
'M97':'Owl','M101':'Pinwheel','M104':'Sombrero','M106':'M106','M11':'Wild Duck','M6':'Butterfly Cl.','M7':"Ptolemy's",'M22':'M22','M5':'M5',
'M3':'M3','M92':'M92','M15':'M15','M2':'M2','M35':'M35','M36':'Pinwheel Cl.','M37':'M37','M38':'Starfish Cl.','M39':'M39','M41':'M41',
'M46':'M46','M47':'M47','M48':'M48','M50':'Heart-shaped Cl.','M52':'M52','M65':'M65','M66':'M66','M77':'Cetus A','M87':'Virgo A',
'M94':"Croc's Eye",'M102':'Spindle','M108':'Surfboard','M109':'M109','M110':'M110','M40':'Winnecke 4','M73':'M73 asterism','M24':'Sgr Star Cloud',
'M25':'M25','M23':'M23','M21':'M21','M18':'M18','M26':'M26','M29':'M29','M34':'M34','M103':'M103','M93':'M93'}
CNAMES = {1:'',2:'Bow-Tie',3:'',4:'Iris',5:'Hidden Galaxy',6:"Cat's Eye",7:'',8:'',9:'Cave',10:'',11:'Bubble',12:'Fireworks',13:'Owl Cluster',
14:'Double Cluster',15:'Blinking Planetary',16:'',17:'',18:'',19:'Cocoon',20:'North America',21:'',22:'Blue Snowball',23:'',24:'Perseus A',
25:'Intergalactic Wanderer',26:'',27:'Crescent',28:'',29:'',30:'',31:'Flaming Star',32:'Whale',33:'Eastern Veil',34:'Western Veil',35:'',
36:'',37:'',38:'Needle',39:'Eskimo',40:'',41:'Hyades',42:'',43:'',44:'',45:'',46:"Hubble's Var. Neb.",47:'',48:'',49:'Rosette',
50:'Satellite Cl.',51:'',52:'',53:'Spindle',54:'',55:'Saturn Neb.',56:'Skull',57:"Barnard's Gal.",58:'',59:'Ghost of Jupiter',
60:'Antennae',62:'',63:'Helix',64:'Tau CMa Cl.',65:'Sculptor',66:'',67:'',68:'',69:'Bug Neb.',70:'',71:'',72:'',73:'',74:'Eight-Burst',
75:'',76:'',77:'Centaurus A',78:'',79:'',80:'Omega Cen',81:'',82:'',83:'',84:'',85:'Omicron Vel',86:'',87:'',88:'',89:'',90:'',91:'',
92:'Eta Carinae',93:'',94:'Jewel Box',95:'',96:'',97:'',98:'',99:'Coalsack',100:'',101:'',102:'Southern Pleiades',103:'Tarantula',
104:'',105:'',106:'47 Tuc',107:'',108:'',109:''}

# imaging-extent overrides (major, minor arcmin)
OV = {'M8':(90,40),'M20':(28,28),'M16':(35,28),'M17':(46,37),'M42':(85,60),'M45':(110,110),'M44':(95,95),'M24':(90,45),'M7':(80,80),
'M31':(190,60),'M33':(70,42),'M101':(29,27),'M27':(8,5.7),'M57':(1.4,1),'M78':(8,6),'M1':(7,5),'M43':(20,15),'M76':(2.7,1.8),'M97':(3.4,3.3),
'M40':(0.8,0.8),'M73':(2.8,2.8),'M6':(25,25),'M39':(32,32),'M47':(30,30),'M41':(38,38),'M35':(28,28),
'C4':(18,18),'C9':(50,30),'C11':(15,8),'C19':(12,12),'C20':(120,100),'C27':(18,12),'C31':(37,19),'C33':(60,8),'C34':(70,6),
'C41':(330,330),'C49':(80,80),'C50':(24,24),'C92':(120,120),'C99':(420,300),'C14':(60,30),'C46':(2,1),'C103':(40,25),'C68':(4,2),
'C80':(36,36),'C69':(3,1),'C100':(15,10),'C63':(25,25),'C65':(28,7),'C85':(50,50),'C102':(50,50),'C76':(15,15),'C10':(16,16),'C13':(13,13),
'C28':(75,75),'C64':(8,8),'C91':(55,55),'C96':(30,30),'C71':(27,27),'C94':(10,10),'C58':(13,13),'C54':(12,12),'C37':(20,20),'C16':(21,21),
'C1':(15,15),'C8':(7,7),'C89':(14,14),'C95':(12,12),'C97':(12,12),'C98':(5,5),'C82':(15,15),'C75':(29,29),'C88':(10,10),'C109':(0.6,0.6),
'C51':(19,17)}

EXTRAS = [
 ('X1','Heart + Soul','IC 1805+1848',300,120,61.5,'Framing'),('X2','Sadr region','IC 1318',240,180,40.3,'Framing'),
 ('X3','Orion belt to sword','B33 + M42',230,100,-3.5,'Framing'),('X4','Veil complete','C33 + C34',180,180,31.0,'Framing'),
 ('X5','Spaghetti','Sh2-240',180,180,28.0,'Nebula'),('X6','Witch Head','IC 2118',180,60,-7.2,'Nebula'),
 ('X7',"Elephant's Trunk",'IC 1396',170,140,57.5,'Nebula'),('X8','Eagle + Omega','M16 + M17',170,60,-15.0,'Framing'),
 ('X9','Heart','IC 1805',150,150,61.5,'Nebula'),('X10','Soul','IC 1848',150,75,60.4,'Nebula'),('X11','California','NGC 1499',150,40,36.4,'Nebula'),
 ('X12','Lagoon + Trifid','M8 + M20',150,90,-23.5,'Framing'),('X13','Seagull','IC 2177',120,90,-10.6,'Nebula'),
 ('X14',"Markarian's Chain",'M84 / M86 +',90,40,13.0,'Framing'),('X15','Cone / Christmas Tree','NGC 2264',60,60,9.9,'Nebula'),
 ('X16',"Bode's + Cigar",'M81 + M82',60,35,69.3,'Framing'),('X17','Jellyfish','IC 443',50,50,22.5,'SNR'),
 ('X18','Leo Triplet','M65/66 + NGC 3628',50,35,13.3,'Framing'),('X19','Monkey Head','NGC 2174',40,30,20.5,'Nebula'),
 ('X20','Pacman','NGC 281',35,30,56.6,'Nebula'),('X21','Wizard','NGC 7380',25,20,58.1,'Nebula'),('X22',"Thor's Helmet",'NGC 2359',16,14,-13.2,'Nebula'),
 ('X23','Medusa','Abell 21',10,10,13.3,'Planetary'),('X24','Rho Ophiuchi complex','IC 4604 +',300,240,-24.0,'Nebula'),
 ('X25','Fish Head','IC 1795',40,30,62.1,'Nebula'),('X26','Tadpoles','IC 410',40,40,33.5,'Nebula')]

XRA = {'X1':2.85,'X2':20.37,'X3':5.62,'X4':20.85,'X5':5.67,'X6':5.03,'X7':21.65,'X8':18.32,'X9':2.55,'X10':2.92,'X11':4.05,
'X12':18.05,'X13':7.07,'X14':12.45,'X15':6.68,'X16':9.93,'X17':6.28,'X18':11.32,'X19':6.15,'X20':0.88,'X21':22.78,'X22':7.30,
'X23':7.49,'X24':16.43,'X25':2.43,'X26':5.37}
TYPEMAP = [('Galaxy','Galaxy'),('Globular','Globular'),('Planetary','Planetary'),('Supernova','SNR'),('Open','Open cluster'),
           ('HII','Nebula'),('Emission','Nebula'),('Reflection','Nebula'),('Nebula','Nebula'),('Dark','Dark neb.'),('Star cluster','Open cluster'),('Asterism','Asterism'),('star','Star')]

def lookup(key):
    try:
        o = ongc.Dso(key)
    except Exception as e:
        return None
    dims = o.dimensions
    dec = None
    try:
        c = o.coords
        dec = (abs(c[1][0]) + c[1][1] / 60 + c[1][2] / 3600) * (-1 if c[1][0] < 0 or str(o.dec).startswith('-') else 1)
    except Exception:
        pass
    t = 'Other'
    for k, v in TYPEMAP:
        if k.lower() in o.type.lower(): t = v; break
    ra = None
    try:
        h, m, sec = [float(v) for v in str(o.ra).split(':')]; ra = h + m / 60 + sec / 3600
    except Exception:
        pass
    return dict(name=o.name, maj=dims[0], mnr=dims[1], dec=dec, ra=ra, type=t)

out, miss = [], []
for i in range(1, 111):
    k = f'M{i}'
    r = lookup(k if i != 102 else 'NGC5866')
    if r is None: r = dict(maj=None, mnr=None, dec=None, type='Other'); miss.append(k)
    maj, mnr = OV.get(k, (r['maj'], r['mnr']))
    out.append(dict(id=k, name=NAMES.get(k, k), cat=k + (' · ' + r.get('name', '').replace('NGC0', 'NGC ').replace('NGC', 'NGC ').replace('  ', ' ') if r.get('name') else ''),
                    maj=maj, mnr=mnr, dec=r['dec'], ra=r.get('ra'), type=r['type']))
for i, key in CALD.items():
    k = f'C{i}'
    r = lookup(key) or dict(maj=None, mnr=None, dec=None, type='Nebula')
    if r['maj'] is None and k not in OV: miss.append(k)
    maj, mnr = OV.get(k, (r['maj'], r['mnr']))
    nm = CNAMES.get(i) or key.replace('NGC', 'NGC ').replace('IC', 'IC ')
    lab = k + (' + C61' if i == 60 else '') + ' · ' + key.replace('NGC', 'NGC ').replace('IC', 'IC ')
    out.append(dict(id=k, name=nm, cat=lab, maj=maj, mnr=mnr, dec=r['dec'], ra=r.get('ra'), type=r['type']))
for x in EXTRAS:
    out.append(dict(id=x[0], name=x[1], cat=x[2], maj=x[3], mnr=x[4], dec=x[5], ra=XRA[x[0]], type=x[6]))
json.dump(out, open('objs_raw.json', 'w'), indent=0)
print('missing:', miss)
for o in out:
    if o['maj'] is None or o['dec'] is None: print('NEED', o['id'], o['name'], o['maj'], o['mnr'], o['dec'], o['type'])
print(len(out))
