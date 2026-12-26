/* The places, part two: the rest of the world. Same one-line recipes as 85g. */
{
OP.addPlaces(`
# ---- Asia, central
kg-signature: vale land=alp bg=alps town=0 hero=yurt;s:1.35;dz:12;dx:-2 +yurt@-9,-16;s:1.1 +yurt@12,-24;s:1.1 +fence@left;l:6 beasts=horse*8 bfx=4 bfz=-6 trees=pine nt=14 fields=0 folk=4 snowline=34 flowers=70 birds=kite
kz-signature: canyon dry=1 land=red bg=mesa trees=none scrub=sage nscrub=16 folk=3 birds=kite rock=#c8693f rock2=#8f3f2a sand=#d8976a up=28 +hoodoo@hero;h:9 +hoodoo@left;h:6
ru-signature: plain land=tundra bg=volcano vh=92 vx=20 snowline=34 trees=birch,pine nt=16 hero=boulder;s:.01 beasts=deer*8 flower=#c8503c,#e0a040 folk=1 birds=goose woods=.3
tj-signature: lake bg=alps lw=60 deep=#0f7f94 shal=#5fd0c4 snowline=26 hero=yurt;s:1.1 trees=none land=dry folk=3 beasts=goat*7 bfx=15 bfz=15 rock=#8f8478 birds=kite
tm-signature: plain land=desert bg=dunes hero=firecrater;s:1.1 track=0 trees=none folk=6 beasts=camel*3 bfx=-9 bfz=2 scrub=sage nscrub=16 pools=4/-27/16
uz-signature: square paving=1 norows=1 hero=madrasa;s:1.35 +madrasa@-16,-15;ry:1.5;s:1.2 +madrasa@19,-15;ry:-1.5;s:1.2 trees=lime nt=5 folk=16 bg=flat land=dry sd=-20 birds=pigeon pave=#cdb48c
almaty-skyline: vale bg=alps snowline=26 hero=skyline;w:40;h:13;n:22;pal:white,stone,glass;dz:-8 +needle@far;kind:pod;h:16;y:12 trees=apple,birch,pine nt=40 fields=0 folk=5 flowers=40
ashgabat-skyline: axis hero=domed;c:#f8f6f0;cap:#e0b048;lan:#e0b048;w:18;r:3.2;s:1.15 avenue=pine bg=peaks bgs=.5 land=dry +needle@-20,-44;kind:column;h:14;c:#f4f2ea +needle@20,-44;kind:spike;h:20 pave=#e8e4da paving=1
astana-skyline: axis pool=1 hero=needle;kind:bayterek;h:20;s:1 +skyline@-24,-48;n:9;w:26;h:20;pal:glass,white +skyline@26,-48;n:9;w:26;h:22;pal:glass +pyramid@-13,-34;glass:1;h:7;c:#8fb0bc bg=flat land=steppe avenue=birch
novosibirsk-skyline: bank farz=-34 soft=1 norows=1 up=2 +truss@4,-12;l:74;n:6;y:7;ry:0;c:#6b7a80 rail=train/7.1/-12/1/4 hero=skyline;w:50;h:13;n:26;pal:stone,white,glass trees=birch,pine nt=16 bg=flat boats=ship*1
tashkent-skyline: axis hero=mosque;cap:#3f9ab0;tile:#3f9ab0;c:#e0c89c;onion:.12;s:1.1 +needle@22,-60;kind:pod;h:26 avenue=lime trees=lime,oak nt=24 bg=peaks bgs=.35 land=dry
vladivostok-skyline: quay up=14 hz=-46 sty=haus,stucco,soviet hero=church;tower:onion;c:#f0ead8;cap:#d8ab45 +cablestay@24,-12;l:76;h:26;y:9;ry:-.7;a:1 moor=fishing*3 boats=ship*1,ferry*1 bg=hills
yekaterinburg-skyline: bank farz=-24 sty=stucco,haus,soviet hero=church;tower:onion;c:#f0e8d8;cap:#d8ab45;s:1.2 +skyline@-26,-44;n:8;w:26;h:20;pal:glass trees=birch,lime nt=26 bg=hills boats=rowboat*2 traffic=tram*1
# ---- Asia, east
cn-signature: hill hero=watch;roof:1;s:1.4 up=20 r=30 greatwall=1 trees=pine,oak nt=36 bg=peaks bgs=.5 fields=0 green=.32 folk=5 birds=crow snowline=999
hk-signature: bank farz=-26 norows=1 up=16 hero=skyline;n:34;w:74;h:28;d:12;pal:glass,white,neon;kinds:slab,slab,taper2,crown,set;hd:0 +tower@16,-34;h:33;w:3.4;kind:taper;c:#8fb0c4 +tower@-14,-33;h:30;w:3;kind:slab;c:#d8dcd8 boats=junk*1,ferry*1 trees=jungle bg=peaks bgs=.5 snowline=999 lit=1.4 ty=9 birds=kite
hong-kong-skyline: bank farz=-26 near=11 norows=1 up=18 hero=skyline;n:36;w:80;h:30;d:12;pal:glass,neon,white +tower@9,-35;h:36;w:3.4;kind:taper;c:#8fb0c4 +tower@-20,-34;h:31;w:3;kind:wedge;c:#7f98b0 boats=junk*2,ferry*1 bg=peaks bgs=.5 snowline=999 lit=1.4 trees=jungle ty=10 +rail@-5,12;l:14 +rail@9,12;l:12
jp-signature: lake bg=volcano vh=96 vx=6 snowline=38 hero=pagoda;c:#c04a34;s:1.15;roof:#4a5054 trees=apple,pine nt=26 lw=70 farz=-74 boats=rowboat*1 folk=3 flowers=30 ty=8 birds=crow
kp-signature: vale bg=karst bgs=1.5 land=alp hero=hall;tiers:2;s:.9 trees=pine,oak nt=40 rock=#a8a49c rock2=#7a7670 fog=1.8 fields=0 folk=2 +needles@right;h:14;dz:-22 +needles@far;h:22;dx:14
kr-signature: square paving=1 norows=1 hero=hall;w:13;d:6.5;tiers:2;h:2.7;beam:#3f7a70;c:#a8483a;s:1.15 +hall@-15,-14;w:7;ry:1.5;base:.4 +hall@19,-14;w:7;ry:-1.5;base:.4 bg=peaks bgs=.45 snowline=999 trees=oak,pine nt=14 folk=12 pave=#c8bca4
seoul-skyline: square paving=1 norows=1 hero=hall;w:12;d:6;tiers:2;h:2.7;beam:#3f7a70;s:1.1 +wallseg@-9,-20;c:#c8b490 +wallseg@16,-20;c:#c8b490 +needle@-30,-90;kind:pod;h:24;y:16 +skyline@40,-70;n:9;w:30;h:24;pal:glass bg=peaks bgs=.6 snowline=999 trees=pine,oak nt=18 folk=12 pave=#c8bca4
mn-signature: plain land=steppe bg=hills hero=yurt;s:1.4 +yurt@-7,-20;s:1.2 +yurt@11,-24;s:1.15 beasts=horse*9,sheep*7 bfx=-4 bfz=-6 trees=none folk=3 woods=0 birds=kite fog=.8
ulaanbaatar-skyline: hill up=8 r=34 land=steppe hero=yurt;s:1.3;dz:16;dx:-4 +yurt@-9,-16;s:1.1 +yurt@14,-26;s:1.1 +fence@fore;l:6 +skyline@-20,-96;n:24;w:60;h:11;pal:white,stone trees=none beasts=horse*5 bg=hills woods=.1
mo-signature: hill up=13 town=1 sty=pastel,med,tube hero=facade;s:1.25 +needle@far;kind:pod;h:34;dx:62;dz:-10 trees=palm,jungle nt=14 bg=sea fields=0 folk=9 r=26
macau-skyline: bank farz=-24 norows=0 sty=pastel,med,tube up=10 hero=facade;s:1.1;dz:-8 +needle@26,-40;kind:pod;h:30 +cablestay@-30,-10;l:60;h:14;y:5;ry:.3 boats=junk*1,ferry*1 bg=flat trees=palm
tw-signature: terrace land=tropic hero=hall;w:6;s:.9 bg=peaks bgs=.7 snowline=999 crop=hedge/9/-26/-18/18/2.6 trees=bamboo,jungle nt=20 fog=1.6 folk=5 folkc=#d8c49a,#5f7a94
beijing-skyline: axis pool=0 up=2 hero=heaven;s:1.35 avenue=pine trees=pine nt=24 bg=flat paving=1 pave=#d8d0bc folk=14 birds=pigeon
busan-skyline: quay up=24 sty=tube,pastel,cube hero=needle;kind:pod;h:15 moor=fishing*6 boats=ferry*1 bg=hills trees=pine
chengdu-skyline: wood trees=bamboo nt=80 hero=pandas;s:1.2 +hall@far;w:6;s:.9 land=tropic folk=0 beasts=panda*3 bfx=1 bfz=-3 bs=1.15 birds=0 bg=hills
chongqing-skyline: bank farz=-22 up=26 norows=1 hero=stilttown;s:1.25;dz:2 +skyline@-26,-50;n:12;w:36;h:24;pal:neon,glass +skyline@34,-50;n:12;w:34;h:24;pal:neon,stone boats=ferry*1 bg=peaks bgs=.4 snowline=999 lit=1.5 trees=jungle fog=1.4 ty=9
fukuoka-skyline: river w=7 bend=2 sty=tube,office,machiya storeys=4 +bridge@far;l:20;n:3;dz:20 +yatai@left;dx:1.8 +yatai@-7,2;ry:1.5 +yatai@-7,-14;ry:1.5 bg=flat lit=1.4 folk=16 trees=apple nt=8 lampgap=6 pools=-6/2/4|-6/-6/4
guangzhou-skyline: bank farz=-26 norows=1 hero=canton;s:1.25;dz:-4 +skyline@-24,-42;n:16;w:46;h:20;pal:glass,white +skyline@38,-42;n:12;w:30;h:20;pal:glass boats=ferry*2 trees=palm,jungle bg=flat ty=9 lit=1.3
hangzhou-skyline: lake land=tropic bg=hills lw=70 hero=pavilion;s:1.15 +pagoda@34,-74;n:7;w:3;s:1;y:6 +hump@4,-24;l:16;h:3;c:#c8bca4;ry:.1 boats=sampan*3 trees=willow,apple nt=20 +lily@water +lily@1,1 +lily@-4,2 fog=1.8 folk=4
kaohsiung-skyline: lake bg=flat land=tropic lw=60 farz=-60 hero=pagoda;n:7;w:2.8;c:#e0a03c;roof:#c8703c;s:1.1 +pagoda@6,-30;n:7;w:2.8;c:#e0a03c;roof:#c8703c;y:0;s:1.1 +dragon@1,-24;s:1.1 +skyline@30,-80;n:10;w:40;h:18 +lily@water +lily@0,3 +lily@9,-3 trees=palm,jungle folk=7
nanjing-skyline: vale town=0 hero=gatehouse;c:#8f8a80;tx:1;s:1.9;dz:8 +wallseg@-4,-38;c:#8f8a80;s:1.4 +wallseg@-10,-38;c:#8f8a80;s:1.4 +wallseg@16,-38;c:#8f8a80;s:1.4 +wallseg@22,-38;c:#8f8a80;s:1.4 +skyline@-26,-100;n:12;w:46;h:26 trees=apple,hawthorn nt=40 bg=hills folk=9 paved=1 fields=0 season=
osaka-skyline: hill up=7 r=24 crag=.7 rock=#a8a294 rock2=#8a8578 hero=tenshu;s:1.35 trees=apple,apple,pine nt=44 bg=flat fields=0 folk=9 +skyline@-34,-100;n:12;w:46;h:20 flower=#ffd8e4,#fff
pyongyang-skyline: bank farz=-24 paving=1 sty=soviet hero=needle;kind:column;h:20;c:#d8d0bc;s:1 +domed@-24,-34;r:3;w:16;c:#e8e2d2;cap:#6f9a88 boats=ferry*1 trees=willow,pine nt=14 bg=hills traffic=tram*1
sapporo-skyline: axis pool=0 steps=1 hero=needle;kind:lattice;h:20;c:#b5563a;s:1.1 +skyline@-22,-44;n:9;w:26;h:12;pal:stone,white +skyline@24,-44;n:9;w:26;h:12;pal:stone,brick avenue=birch trees=pine,birch bg=fells bgs=.8 folk=12 +fountain@mid
shanghai-skyline: bank farz=-26 norows=1 hero=needle;kind:ball;h:27;s:1;dx:-9 +tower@16,-40;h:36;w:5;kind:twist;c:#9ab4c0 +tower@9,-38;h:30;w:4.4;kind:taper;c:#7f98a8 +tower@22,-37;h:27;w:4;kind:crown;c:#b8b4a4 +skyline@2,-48;n:26;w:80;h:16;pal:glass,white boats=ferry*2,ship*1 bg=flat trees=lime lit=1.4 ty=10
shenzhen-skyline: bay norows=1 land=tropic hero=skyline;w:60;h:26;n:26;dz:10;dx:-14;y:1;pal:glass,white,neon trees=palm bg=hills beach=7 head=2 boats=dinghy*3 folk=9 +tower@24,-84;h:44;w:5;kind:taper;c:#9ab4c0;y:1
taipei-skyline: hill up=6 r=34 land=tropic hero=t101;s:1.4 town=0 +skyline@-6,-58;n:26;w:80;h:10;pal:white,stone trees=jungle,bamboo nt=30 bg=peaks bgs=.6 snowline=999 fog=1.5 fields=0 folk=5
tianjin-skyline: river w=9 bend=2 sty=haus,office,stucco storeys=4 +wheel@hero;r:9;dz:-6;y:1.5;dx:0 +bridge@hero;l:24;n:3;h:2.8 boats=ferry*1 bg=flat trees=willow,lime ty=7 lit=1.3
tokyo-skyline: hill up=5 r=36 hero=needle;kind:lattice;h:28;c:#c8503a;s:1.05;dz:4 +skyline@-24,-60;n:24;w:60;h:15;pal:white,neon,stone +skyline@36,-60;n:20;w:50;h:15;pal:glass,neon +needle@-46,-120;kind:spike;h:56 trees=apple,oak,pine nt=34 fields=0 bg=flat lit=1.5 folk=7
tokyo-jp-tower: =tokyo-skyline
wuhan-skyline: hill up=10 r=24 hero=pagoda;n:5;w:5.4;fh:1.9;t:.12;c:#a8452f;roof:#d8a23c trees=apple,pine nt=36 bg=flat fields=0 +suspension@-30,-90;l:90;h:16;y:6;stone:#a89a84;c:#6f7a80 +skyline@40,-110;n:14;w:50;h:22 folk=8
xian-skyline: axis pool=1 hero=pagoda;n:7;w:5.4;t:.1;fh:1.7;c:#c09468;roof:#8a7050;edge:#a8885c avenue=lime trees=lime,pine nt=20 bg=flat folk=12 +hall@-17,-30;w:7;ry:.6 +hall@17,-30;w:7;ry:-.6
# ---- Asia, south
af-signature: lake bg=mesa land=desert deep=#0f4f9a shal=#3fa8c4 rock=#d8b48c rock2=#b08a64 hero=house;sty:mud;s:1.1 trees=none boats=swanboat*2 folk=4 beasts=goat*5 bfx=15 bfz=15 lw=66
bd-signature: lake bg=flat land=tropic lw=90 farz=-90 boats=dhow*4,sampan*2 hero=house;sty:hut;s:1.1 trees=palm,banana,jungle nt=20 reeds=30 fog=1.7 deep=#6b7a5c shal=#a8a878 folk=4 ty=4
bt-signature: hill up=19 r=22 crag=1 iz=-44 ix=8 hero=dzong;s:.95 rock=#7a746a rock2=#57534c trees=pine nt=46 bg=alps bgs=.8 fields=0 folk=3 flags=1 fog=1.5 birds=crow ty=20
in-signature: axis hero=taj;s:1.2 avenue=cypress bg=flat land=tropic folk=14 paving=1 pave=#d8b49a trees=jungle nt=14 birds=parrot fog=1.3
lk-signature: vale land=tropic bg=hills bgs=1.7 hero=viaduct;h:9;l:64;n:9;c:#a89078;tx:1;dz:-4;dx:-3 rail=train/12/-42/1/3.2 trees=palm,jungle,banana nt=50 crop=hedge/2/-18/-20/-4/2.4 fields=0 folk=6
mv-signature: bay norows=1 land=tropic bg=sea beach=14 head=0 sand=#fbf0d8 deep=#1490a8 shal=#8fe8dc sea=.14 +overwater@14,-18;s:1.1 +overwater@26,-34;s:1.1;v:1 trees=palm nt=26 boats=dhow*1,canoe*1 folk=4 up=.6 +parasol@beach +parasol@-5.4,5;v:1
np-signature: lake bg=alps bgs=1.15 snowline=30 lw=64 hero=pagoda;n:2;w:3;fh:1.6;c:#8f4a36;roof:#7a4a38;s:1.1 boats=rowboat*4 trees=pine,oak nt=24 flags=1 folk=4
pk-signature: square sd=-22 norows=1 paving=1 pave=#c49a80 hero=badshahi;s:1.25 folk=16 bg=flat land=dry birds=pigeon trees=none
lahore-skyline: axis pool=1 hero=badshahi;s:1.25 folk=15 bg=flat land=dry birds=kite avenue=palm pave=#b87a60 paving=1
bengaluru-skyline: axis pool=0 steps=1 hero=glasshouse;w:12;d:7;h:4;s:1.15 +skyline@-26,-62;n:10;w:36;h:17 +skyline@28,-62;n:10;w:36;h:17 avenue=jungle trees=jungle,palm nt=30 land=tropic flowers=120 bg=flat folk=12
chennai-skyline: axis pw=5 hero=gopuram;H:13;s:1.3 +gopuram@-15,-38;s:.7 avenue=palm trees=palm,jungle nt=20 land=tropic bg=flat folk=16 folkc=#c8503c,#e8b03c,#3f8a80,#a84a80 paving=1
colombo-skyline: bay land=tropic prom=1 norows=1 hero=lotus;s:1.3;dx:-30;dz:30;y:1.6 +skyline@16,-76;n:16;w:44;h:18;y:1.5 trees=palm nt=14 beach=8 folk=14 head=0 bg=flat boats=longtail*1 +stall@left
delhi-skyline: axis hero=humayun;s:1.2 avenue=cypress trees=jungle,palm nt=16 land=dry bg=flat folk=10 pave=#c8876a birds=parrot fog=1.4
dhaka-skyline: bank farz=-20 soft=0 norows=1 hero=palace;w:18;h:4.6;c:#d8849a;dome:#d8849a;s:1.1;st:12 boats=sampan*4,ferry*1 trees=palm,jungle land=tropic bg=flat deep=#5f6f58 shal=#8f9a70 +skyline@-34,-54;n:10;w:36;h:9;pal:stone,white fog=1.6
hyderabad-skyline: square sty=tube,pastel hero=charminar;s:1.35 +stall@left +stall@right +stall@fore traffic=tuktuk*3 land=dry bg=flat folk=22 lit=1.5 hw=7 pools=-8/4/4|9/1/4|-5.6/11.5/3 birds=pigeon
islamabad-skyline: axis hero=faisal;s:1.25 bg=fells bgs=1.1 land=alp avenue=cypress trees=pine,oak nt=30 folk=9 paving=1 pave=#e0dccf
kabul-skyline: hill up=26 r=44 town=1 sty=mud hero=wallseg;s:1.4;c:#c09a6c land=desert bg=alps snowline=30 trees=none kites=5 folk=7 fields=0 iz=-56
karachi-skyline: bay land=desert norows=1 bg=flat beach=18 sea=.7 hero=boulder;s:.01 riders=camel/4 +skyline@34,-104;n:14;w:46;h:14;y:1 trees=palm nt=5 folk=12 birds=gull boats=dhow*2 head=2
kathmandu-skyline: square sd=-16 sty=mud,brown,machiya hero=stupa;eyes:1;flags:1;H:14;s:1.15 bg=alps bgs=1.1 snowline=28 folk=16 birds=pigeon trees=none hw=10 folkc=#a83a3a,#c8703c,#5f4a6b
kolkata-skyline: bank farz=-46 near=11 norows=1 +truss@4,-16;l:70;n:3;y:7;c:#6f7a80 +howrah@4,-16;s:1 boats=rowboat*4,ferry*1 hero=skyline;w:70;h:9;n:26;pal:stone,brick trees=palm land=tropic bg=flat deep=#5f6b58 shal=#9a9a78 fog=1.5 ty=7
male-skyline: isle norows=1 up=1.4 r=26 steep=3 sx=.62 sea=.14 deep=#1490a8 shal=#8fe8dc hero=skyline;n:34;w:40;d:16;h:8;pal:white,neon,#7fc4c0,#e8a880;kinds:slab +mosque@-9,-18;cap:#dcb04a;c:#f4f0e4;s:.8 boats=ferry*1,dhow*2 land=tropic trees=palm nt=10 bg=sea ty=4
mumbai-skyline: bank farz=-22 paving=1 norows=1 hero=indiagate;s:1.25;dx:-9 +palace@15,-34;w:18;h:7;c:#b8a08c;roof:#a85a48;dome:#a8604c;st:12 boats=ferry*1,dhow*1,fishing*3 birds=pigeon trees=palm land=tropic folk=18 bg=flat
thimphu-skyline: vale bg=peaks snowline=44 land=alp hero=dzong;s:1.15 town=1 sty=chalet,hanok gap=1.4 trees=pine,willow nt=40 fields=0 crop=cropstub/4/-14/-20/-6/2 flags=1
# ---- Asia, south-east
bn-signature: axis pw=7 pool=1 hero=mosque;cap:#dca838;mcap:#dca838;c:#f8f4ea;s:1.25;mh:12 avenue=palm land=tropic trees=palm,jungle bg=hills +stonebarge@mid paving=1 pave=#ece6d8
bandar-seri-begawan-skyline: =bn-signature
id-signature: plain land=ash bg=volcano vh=60 vx=26 track=0 hero=bromo;s:1.2;dz:-30;dx:-6 riders=horse/4 trees=pine nt=10 fog=2 birds=0 folk=3 snowline=999 woods=.1 rock=#7a7468 rock2=#57524a
kh-signature: axis pw=6 hero=angkor;s:1.1;dz:-6 avenue=palm trees=palm,jungle nt=26 land=tropic bg=flat +lily@0,4 +lily@3,-4 +lily@-3,-9 folk=5 sky=#ffb070 birds=parrot pave=#9a8c74
la-signature: terrace land=tropic bg=karst hero=wat;s:1.15 trees=palm,jungle nt=30 fog=2.2 folk=5 folkc=#d8842c,#c8702a
mm-signature: plain land=dry bg=hills hero=baganbig;s:1.2 +bagan@-12,-22;s:1 +bagan@15,-34;s:1.1;v:1 +bagan@-24,-46;s:1.2;v:2 +bagan@30,-56;s:1.3 +bagan@-7,-60;s:1.4;v:1 +bagan@-40,-80;s:1.6 +bagan@48,-90;s:1.7;v:2 balloons=-12/12/-44|10/17/-60|24/11/-50|-28/16/-80|2/22/-90|38/18/-84 trees=jungle,palm nt=26 fog=2 folk=3 beasts=cow*4
my-signature: axis pool=1 pw=5 hero=tower;kind:twin;h:38;w:7;c:#a8b8c0;s:1 +skyline@-26,-46;n:9;w:28;h:18 +skyline@28,-46;n:9;w:28;h:18 land=tropic avenue=palm trees=jungle,palm bg=flat ty=13 cam.fov=40 lit=1.4 birds=parrot
kuala-lumpur-skyline: vale land=tropic town=0 hero=tower;kind:twin;h:34;w:6.4;c:#a8b8c0;dz:-18 +skyline@-14,-66;n:18;w:56;h:16 +needle@-26,-56;kind:pod;h:28 +skyline@40,-70;n:14;w:46;h:15 trees=jungle,palm nt=50 bg=hills fields=0 folk=6 ty=10 lit=1.5
ph-signature: lake land=tropic bg=karst bgs=1.25 lw=34 farz=-58 deep=#0f7a80 shal=#6fe0cc hero=karst;h:12;s:.9;dx:-4 +karst@20,-34;h:15;v:1 +karst@-24,-38;h:14;v:2 boats=dhow*2,canoe*2 trees=jungle,palm nt=26 folk=0 sand=#f4e6c4 ptx=-6 snowline=999
sg-signature: bank farz=-24 paving=1 norows=1 hero=tower;kind:deck;h:17;w:6;d:3.6;c:#d8dcd8;dx:4 +lotusmuseum@-9,-26;s:1.1 +skyline@-34,-44;n:14;w:36;h:24;pal:glass,white +merlion@-9,2;s:.9;ry:2.6 boats=ferry*1 land=tropic trees=palm lit=1.4 ty=8 folk=12
singapore-skyline: lake land=tropic bg=flat lw=70 farz=-46 hero=supertree;s:1.2 +supertree@-21,-17;s:.95 +supertree@-9,-19;s:1 +tower@16,-54;kind:deck;h:19;w:7;d:4;c:#d8dcd8 +skyline@-26,-60;n:12;w:40;h:26 trees=palm,jungle folk=9 lit=1.5 ty=7
singapore-sg-marina: =sg-signature
th-signature: bank farz=-22 norows=1 hero=prang;H:15;s:1.15 +wat@-12,-30;s:.9 +wat@22,-31;s:.9 boats=longtail*3 land=tropic trees=palm,jungle bg=flat deep=#6b6a50 shal=#a8a074 folk=8 ty=7
bangkok-skyline: bank farz=-22 norows=1 hero=prang;H:14;s:1.1;dx:-8 +wat@16,-31;s:1 +skyline@44,-66;n:12;w:40;h:24;pal:glass boats=longtail*2,ferry*1 land=tropic trees=palm bg=flat deep=#6b6a50 shal=#a8a074 lit=1.4 ty=7
tl-signature: bay land=tropic norows=1 bg=fells bgs=.8 beach=12 head=15 boats=dhow*1,canoe*2 trees=palm,jungle nt=30 sand=#f0deb4 deep=#157f94 shal=#7fd8c8 folk=5 +canoe@beach
vn-signature: lake bg=sea lw=200 farz=-220 norows=1 karsts=16 deep=#1f6f68 shal=#6fb8a0 boats=junk*3,rowboat*2 hero=karst;h:15;s:.01 trees=jungle nt=8 folk=2 fog=2 birds=kite ty=7 ptx=-60
cebu-skyline: bay land=tropic norows=1 bg=hills beach=13 head=10 sand=#fbf0d8 deep=#1490a8 shal=#8fe8dc boats=dhow*2,longtail*2 moor=longtail*3 trees=palm nt=34 +house@left;sty:hut +house@-20,-14;sty:stilt;ry:1.4 folk=6
da-nang-skyline: bank farz=-30 norows=1 +dragonbridge@2,-9;s:1.15 hero=skyline;n:24;w:76;h:12;pal:white,glass,neon boats=ferry*1 land=tropic bg=peaks bgs=.5 snowline=999 trees=palm lit=1.5 ty=6
davao-skyline: vale land=tropic bg=volcano vh=66 vx=14 snowline=999 hero=house;sty:stilt;s:1.1 crop=banana/8/-26/-20/-4/3.4 trees=palm,banana,jungle nt=50 fields=0 folk=5 beasts=cow*3
dili-skyline: bay land=dry prom=1 sty=stucco,med bg=fells bgs=.8 beach=9 head=17 moor=longtail*4 boats=fishing*2 trees=palm nt=12 deep=#157f94 shal=#7fd8c8 hero=statue;h:3;fs:4 folk=9
hanoi-skyline: lake land=tropic bg=flat lw=50 farz=-50 hero=turtle;s:1.15 +hump@8,2;l:15;h:2;c:#b8402f;tx:0;ry:.5;d:1.4 +skyline@20,-72;n:18;w:60;h:7;pal:stone,#e8c65c,#9cc4c0 trees=willow,jungle nt=30 folk=9 fog=1.8 +lily@water
ho-chi-minh-city-skyline: bank farz=-26 norows=1 hero=tower;kind:drill;h:32;w:5;c:#8fb0c0 +tower@-14,-36;h:24;w:4;kind:taper;c:#7f9fb0 +tower@24,-38;h:38;w:5;kind:set;c:#a8c0c8 +skyline@4,-48;n:28;w:86;h:12;pal:glass,white,neon boats=ferry*1,sampan*2 traffic=bike*7 land=tropic trees=palm bg=flat lit=1.4 ty=9
jakarta-skyline: axis hero=monas;s:1.3 +skyline@-28,-56;n:16;w:42;h:24 +skyline@30,-56;n:16;w:42;h:24 avenue=palm land=tropic trees=jungle bg=flat lit=1.4 ty=8 paving=1
mandalay-skyline: lake land=dry bg=hills lw=90 farz=-84 hero=boulder;s:.01 +teakbridge@4,-18;s:1.1 boats=sampan*3,duck*6 trees=palm,jungle nt=10 folk=0 ty=4 fog=1.4
manila-skyline: bay land=tropic prom=1 norows=1 hero=skyline;n:24;w:60;h:19;dx:-10;dz:12;y:1.4;pal:glass,white,neon trees=palm nt=18 beach=5 boats=dinghy*4,longtail*1 bg=flat head=0 lit=1.4 folk=14
phnom-penh-skyline: bank farz=-20 norows=1 hero=wat;s:1.35;gold:1 +wat@-14,-30;s:.95 +wat@22,-30;s:.95 +stupa@13,-33;H:8;c:#e8e0d0 boats=longtail*2 land=tropic trees=palm deep=#7a6b4c shal=#b0a070 bg=flat folk=9
surabaya-skyline: bank farz=-40 near=11 norows=1 +cablestay@4,-14;l:84;h:24;y:7;c:#c8503a;ry:.1 hero=skyline;w:70;h:9;n:24 boats=dhow*2,fishing*2 land=tropic trees=palm,jungle bg=volcano vh=44 vx=-60 snowline=999 ty=8
vientiane-skyline: axis pool=0 steps=1 hero=stupa;gold:1;bell:1;minis:1;H:15;s:1.15 avenue=palm trees=palm,jungle land=tropic bg=flat folk=9 folkc=#d8842c,#c8702a,#f0e8d8 pave=#ddd2ba paving=1
yangon-skyline: hill up=9 r=28 hero=stupa;gold:1;bell:1;minis:1;H:20;s:1.1 +wat@-12,-36;s:.8 +wat@24,-37;s:.8 trees=palm,jungle nt=50 land=tropic bg=flat fields=0 folk=9 folkc=#a83a2c,#c8503c,#f0e8d8
# ---- Asia, west
ae-signature: plain land=desert bg=dunes track=0 hero=skyline;w:70;h:22;n:22;dz:-90;pal:glass,white +tower@16,-118;kind:stack;h:52;w:9;c:#a8bcc4 riders=camel/4 trees=none scrub=sage nscrub=12 fog=1.5 folk=0 birds=0
am-signature: hill up=5 r=18 hero=khor;s:1.35 bg=volcano vh=88 vx=-26 snowline=44 land=dry trees=cypress,apple nt=14 crop=vines/6/-12/-22/-6/2 fields=0 folk=3
yerevan-skyline: hill up=9 r=34 town=1 sty=tuff hero=domed;r:2.2;w:11;c:#d89a80;cap:#a8705c bg=volcano vh=92 vx=-14 snowline=42 land=dry trees=cypress,lime nt=18 fields=0
az-signature: bay prom=1 beach=4 sty=bath,haus land=dry bg=hills head=0 +flames@16,-68;s:1.25;y:9 trees=palm,cypress nt=10 boats=dinghy*2 folk=12 lit=1.4 up=9 hero=boulder;s:.01
baku-skyline: hill up=16 r=34 town=1 sty=bath,mud,haus hero=flames;s:1.35 +maiden@mid;s:1.1 land=dry bg=flat trees=cypress,palm nt=10 fields=0 lit=1.4 ty=20
bh-signature: isle up=4 r=20 steep=3 hero=castle;c:#d8b684;tx:2;r:8;h:4;keep:5;n:4 norows=1 land=desert bg=sea trees=palm nt=12 boats=dhow*3 shal=#7fc8b8 sand=#e8cf9c rocky=0
cy-signature: bay norows=1 land=dry bg=hills beach=11 head=12 rock=#ece4d0 rock2=#cfc4a8 +stack@water;h:5;r:2.4;moss:0;dx:3;dz:-6 +stack@20,-28;h:8;r:3 +stack@28,-44;h:5 trees=cypress,umbrella nt=14 deep=#0f6f94 shal=#6fd0c4 folk=4 boats=dinghy*2 hero=temple;ruin:.8;s:.8
ge-signature: hill up=18 r=26 hero=khor;s:1.4 bg=alps bgs=1.2 snowline=30 land=alp trees=pine nt=14 beasts=sheep*7,cow*3 fields=0 folk=4 flowers=80
tbilisi-skyline: river w=7 bend=5 sty=pastel,balcon up=20 storeys=3 +khor@hill;s:1.2 +bridge@hero;l:20;n:3 bg=hills trees=lime,cypress nt=20 boats=ferry*1 ty=6
il-signature: lake land=desert bg=mesa lw=80 deep=#2f8a94 shal=#a8dcd4 sand=#f4f0e6 hero=salt;s:1.2 +salt@water;y:0 +salt@8,-2;y:0;s:.8 +salt@1,2;y:0;s:.6 trees=palm nt=5 folk=2 rock=#d8a884 rock2=#b08464 birds=0
tel-aviv-skyline: bay prom=1 beach=15 norows=1 land=dry hero=skyline;n:26;w:64;h:20;dx:-16;dz:14;y:1.6;pal:white,glass boats=dinghy*4 trees=palm nt=12 folk=18 +parasol@beach +parasol@-7,5;v:1 +parasol@-4,-9;v:2 bg=flat head=0
jerusalem-skyline: hill up=11 r=32 crag=.6 town=1 sty=coral,bath hero=dome;s:1.3 +wallseg@-14,-20;c:#e0cba0;s:1.2 +wallseg@-9,-20;c:#e0cba0;s:1.2 +wallseg@-4,-20;c:#e0cba0;s:1.2 +wallseg@1,-20;c:#e0cba0;s:1.2 +wallseg@6,-20;c:#e0cba0;s:1.2 +wallseg@11,-20;c:#e0cba0;s:1.2 land=dry trees=cypress,olive nt=26 bg=hills fields=0 rock=#d8c49c rock2=#b8a27c
iq-signature: lake land=tropic bg=flat lw=90 farz=-90 reeds=90 hero=mudhif;s:1.2 boats=sampan*4 trees=palm nt=10 fog=1.7 beasts=cow*3 bfx=15 bfz=15 folk=3 woods=.1 ty=4
baghdad-skyline: bank farz=-24 sty=mud,bath hero=mosque;cap:#dca838;mcap:#dca838;c:#e4d4b0;onion:.2;s:1.15;tile:#3f8a9a boats=sampan*2,ferry*1 land=dry trees=palm bg=flat deep=#5f6b50 shal=#a89f70 +bridge@-34,-6;l:40;n:6;ry:1.1
ir-signature: axis pw=5 hero=shah;s:1.3 avenue=lime land=dry bg=peaks bgs=.3 traffic= folk=13 paving=1 pave=#dcc8a0 +fountain@mid
tehran-skyline: hill up=5 r=40 hero=needle;kind:pod;h:34;s:1;dz:-6 +skyline@-6,-60;n:40;w:120;h:11;pal:stone,white bg=alps bgs=1.1 snowline=30 land=dry trees=pine,lime nt=30 fields=0 folk=4
jo-signature: canyon dry=1 w=2.6 rock=#d08a64 rock2=#a85a42 land=red sand=#d8a07c up=30 +petra@hero;s:1.7;dz:18;dx:-3 beasts=camel*2 bfx=1 bfz=-9 folk=6 trees=none bg=mesa birds=0
amman-skyline: hill up=14 r=34 town=1 sty=cube,coral hero=temple;ruin:.7;open:1;s:1.3 land=dry trees=cypress,olive nt=14 bg=hills fields=0 birds=pigeon
kw-signature: bay prom=1 beach=6 norows=1 land=desert bg=flat +kuwait@15,-40;s:1.3;y:1 +skyline@-22,-58;n:14;w:36;h:20;y:1.4 trees=palm nt=12 boats=dhow*3 folk=9 head=0 shal=#7fd0c4 hero=boulder;s:.01 ty=8
kuwait-city-skyline: =kw-signature
lb-signature: hill up=8 r=24 land=alp hero=cedar;s:1.7;dz:12;dx:-4 +cedar@-14,-18;s:1.1;v:1 +cedar@18,-34;s:1.2;v:2 bg=alps snowline=22 trees=pine nt=6 fields=0 folk=2 stones=16
beirut-skyline: coast top=9 norows=1 land=dry +seaarch@16,-24;h:9.5;w:5;ry:.3 +stack@25,-30;h:9 hero=skyline;n:12;w:26;h:14;d:6;dx:-12;dz:-14;pal:white,stone trees=palm,umbrella rock=#d8c8a8 rock2=#b8a484 boats=rowboat*3 folk=6 bg=sea deep=#0f5f84
om-signature: quay up=5 crag=1 sty=cube hero=fort;s:1.15;dz:6;up:9 bg=fells bgs=1.2 rock=#8a6f5a rock2=#5f4c40 land=desert trees=palm woods=0 moor=dhow*4 boats=dhow*1 nt=8
muscat-skyline: =om-signature
ps-signature: terrace land=dry bg=hills town=1 sty=bath hero=mosque;min:1;r:1.8;cap:#6f9a80;c:#ddc9a0;s:.8 trees=olive,cypress nt=70 step=1.3 folk=4 beasts=goat*6 bfx=2 bfz=-4 path=#c4a880
qa-signature: bay prom=1 beach=3 norows=1 land=desert hero=skyline;n:26;w:58;h:28;dx:-12;dz:8;y:1.2;pal:glass,white;kinds:slab,egg,twist,taper2,round,crown moor=dhow*6 boats=dhow*2 trees=palm nt=16 head=0 bg=flat folk=10 lit=1.4 ty=8
doha-skyline: quay up=1 norows=1 land=desert hero=skyline;n:28;w:60;h:28;d:10;pal:glass,neon;kinds:slab,egg,twist,taper2,round moor=dhow*6 boats=dhow*2 trees=palm bg=flat lit=1.5
sa-signature: plain land=desert bg=mesa hero=elephantrock;s:1.3 riders=camel/6 trees=acacia nt=5 rock=sand folk=2 stones=10 scrub=sage nscrub=16 track=1 birds=kite
jeddah-skyline: bay land=desert prom=1 norows=1 beach=2 bg=flat head=0 +mosque@14,-22;c:#f8f6ee;cap:#c8dce0;s:1.05;min:1;y:.7;mh:11 +jet@34,-60;s:1.4 +skyline@-20,-60;n:12;w:30;h:14;y:1.4 trees=palm nt=12 folk=10 lit=1.4 shal=#6fd0c8 hero=boulder;s:.01 ty=6
riyadh-skyline: plain land=desert bg=flat hero=kingdom;s:1.35;dz:-34 +skyline@-14,-76;n:26;w:90;h:14;pal:stone,white,glass +skyline@44,-76;n:12;w:50;h:18 trees=palm nt=26 track=1 paved=1 fog=1.8 folk=4 traffic=car*3 ty=10
abu-dhabi-skyline: axis pw=5 hero=mosque;c:#fbfaf4;cap:#f8f6f0;mcap:#dcb04a;tile:#f0ead8;s:1.45;mh:12;min:4 avenue=palm land=desert trees=palm bg=flat paving=1 pave=#f0ece0 folk=8
dubai-skyline: bay land=desert norows=1 beach=16 bg=flat head=0 +tower@20,-46;kind:sail;h:21;w:6;c:#8fb0c4;y:.5 +tower@4,-96;kind:stack;h:60;w:10;c:#a8bcc4;y:1.4 +skyline@-10,-90;n:20;w:50;h:26;y:1.4 boats=dhow*1,dinghy*1 beasts=camel*3 bfx=-8 bfz=0 trees=palm nt=12 folk=8 ty=9 hero=boulder;s:.01 shal=#7fd8cc
dubai-ae-burj: axis pw=7 hero=tower;kind:stack;h:52;w:9;c:#a8bcc4;dz:-16 +jet@0,-6;s:.5 +jet@3.4,-3;s:.35 +jet@-3.4,-3;s:.35 +skyline@-28,-54;n:14;w:36;h:22 +skyline@30,-54;n:14;w:36;h:22 avenue=palm land=desert bg=flat ty=17 cam.fov=44 lit=1.5 paving=1 pave=#e4dccb
sy-signature: plain land=desert bg=hills hero=palmyra;s:1.25 trees=palm nt=8 folk=2 beasts=camel*3 stones=16 track=1 birds=crow
damascus-skyline: hill up=5 r=36 town=1 sty=bath,mud hero=mosque;square:1;c:#ddc9a0;cap:#7f9aa0;s:1.4 land=dry bg=fells bgs=.6 trees=cypress,lime nt=20 fields=0 birds=pigeon
tr-signature: canyon dry=1 w=6 rock=#e4c49c rock2=#c89a74 land=dry sand=#e0c49c up=12 bg=mesa bgs=.6 +fairychim@hero;s:1.2 +fairychim@left;s:1;v:1 +fairychim@right;s:1.1;v:2 balloons=-10/11/-30|7/16/-46|19/12/-40|-24/18/-66|1/24/-80|32/20/-76|-3/9/-60|14/27/-96 folk=3 trees=none
istanbul-skyline: bank farz=-26 up=12 sty=pastel,haus storeys=3 hero=mosque;c:#d8ccb4;cap:#8a969c;mcap:#8a969c;s:1.5;min:4;mh:14;r:3.4;dz:-14 +galata@-26,-44;s:1.2;y:9 boats=ferry*2,fishing*1 birds=gull bg=hills trees=cypress ty=9
ye-signature: hill up=9 r=36 town=1 sty=qamar hero=mosque;min:2;c:#f0e4cc;cap:#f0e4cc;s:.9 land=desert bg=fells bgs=.8 rock=#a88464 rock2=#7a5c48 trees=acacia nt=4 fields=0 storeys=5
# ---- The United States: Texas
hill-country-bluebonnets: vale bg=hills hero=ranch;s:1.05 crop=lavender/13/-12/-14/12/1.25 cropc=#4f66c4 trees=oak nt=22 +fence@fore;l:6 beasts=longhorn*4 bfx=14 bfz=-10 flower=#e8503c,#4f66c4 fields=0 folk=0 birds=crow
bluebonnets: =hill-country-bluebonnets
west-texas-sunset: plain land=desert bg=mesa hero=windpump;h:9;tank:1 trees=joshua nt=8 scrub=sage nscrub=40 beasts=longhorn*4 folk=0 birds=crow +fence@left;l:8
windmill-sky: plain land=prairie bg=flat hero=windpump;h:10;tank:1 beasts=cow*6 trees=oak nt=6 +fence@fore;l:6 folk=0 fog=.7
longhorn: plain land=prairie bg=hills hero=oakbig;s:1 beasts=longhorn*7 bfx=3 bfz=-3 bs=1.4 trees=oak nt=10 +fence@left;l:8 folk=0
lone-star: plain land=dry bg=mesa hero=ranchgate;s:1.3;dz:8 trees=oak nt=9 beasts=longhorn*5 riders=horse/2 folk=0 scrub=sage nscrub=24
gulf-coast-sunrise: bay norows=1 bg=flat head=0 beach=14 sea=.6 +shrimper@13,-14;s:1.2 +pier@pier;l:22;hall:0 trees=palm nt=5 birds=pelican folk=4 +house@left;sty:stilt;dx:-2 +house@-19,-14;sty:stilt;ry:1.5;v:1 +derrickrig@50,-90;y:0;s:1 hero=boulder;s:.01
fort-worth-stockyards-scene: street w=4 bend=0 sty=west,main storeys=2 hero=stockgate;s:1.3;dz:22 riders=horse/3 folkc=#8a5f42,#3d4f66,#b5533c beasts= +watertower@-16,-46;s:1.2 path=#b08a60 land=dry bg=flat traffic= drove=longhorn/6 cx=-1
fort-worth-stockyards: =fort-worth-stockyards-scene
dallas-skyline: river soft=1 w=8 bend=5 norows=1 top=.8 land=prairie hero=boulder;s:.01 +skyline@10,-76;n:24;w:52;h:26;pal:glass,white,stone +reunion@-12,-62;s:1.3 +cablestay@0,-46;l:46;h:17;y:4;one:1 trees=oak,alder nt=24 birds=goose bg=flat lit=1.3 ty=8 fields=0
dallas-reunion-ball: =dallas-skyline
houston-liftoff-scene: lake bg=flat land=prairie lw=70 farz=-46 hero=boulder;s:.01 +rocket@6,-54;s:1.5 +smoke@6,-54;s:1.6 trees=palm,oak nt=14 reeds=24 birds=pelican folk=9 ty=9
houston-liftoff: =houston-liftoff-scene
austin-capitol-walk: axis pool=0 steps=1 up=2 hero=domed;c:#d8a48c;cap:#d8a48c;r:3.2;w:18;h:5;tall:1.2;statue:1;s:1.1 avenue=oak trees=oak nt=22 flowers=60 bg=flat folk=12 ty=8 +lamppost@left
austin-capitol: =austin-capitol-walk
alamo-morning: square paving=1 norows=1 lawn=1 hero=alamo;s:1.35 +wallseg@-11,-24;c:#d8c49c;s:.9 +wallseg@15,-24;c:#d8c49c;s:.9 trees=oak nt=16 land=dry bg=flat folk=10 pave=#d8c4a0 +skyline@36,-90;n:8;w:30;h:15;pal:stone
san-antonio-alamo: =alamo-morning
el-paso-star-scene: hill up=6 r=44 land=desert bg=fells bgs=1 rock=#8a6f5c rock2=#5f4c42 hero=star;s:1.3;dz:-36;y:24 +skyline@-6,-60;n:26;w:80;h:7;pal:stone,white scrub=sage nscrub=30 trees=none +saguaro@left +saguaro@fore;v:1 lit=1.6 folk=2 fields=0
el-paso-franklin-star: =el-paso-star-scene
independence-day: =alamo-morning
san-jacinto: axis pw=5 hero=needle;kind:obelisk;h:26;c:#e4d8bc;s:1 +star@0,-30;y:25;s:.3 avenue=oak land=prairie bg=flat folk=8 ty=10
juneteenth: quay up=2 sty=lady,clap,main hero=palace;w:9;c:#f0e4cc;h:4 moor=dinghy*3 boats=steamer*1 trees=palm,oak land=prairie bg=flat folk=18 birds=pelican
# ---- US midwest
il-skyline: bank farz=-26 soft=1 norows=1 hero=tower;kind:set;h:36;w:6;c:#4a5258;mast:1 +tower@-12,-38;h:30;w:4.4;kind:taper;c:#5a6068 +skyline@6,-46;n:34;w:84;h:19;pal:stone,glass,white boats=dinghy*5 trees=lime bg=flat lit=1.3 ty=10
chicago-l-train: street w=3 bend=0 storeys=5 sty=brown,main,office hero=tower;kind:set;h:34;w:6;c:#5a5f66 +viaductl@0,-10;s:1 rail=train/5.9/-10/1/3 traffic=taxi*3,car*2 bg=flat folk=12 lit=1.3
in-dunes: bay norows=1 bg=dunes beach=20 up=9 sand=#ecd6a4 trees=pine,oak nt=24 head=6 +skyline@66,-190;n:14;w:40;h:16;y:0 folk=5 +fence@fore;l:5 scrub=sage scrubc=#a8a860 nscrub=30 boats=dinghy*2
indianapolis-monument: square sw=17 sty=main,brown,office storeys=5 hero=soldiers;s:1.25 +fountain@mid;r:2 traffic=taxi*2,bus*1 bg=flat hw=9 folk=14 lit=1.3
ia-farmland: vale land=prairie bg=downs hero=barn;s:1.3 +silo@11,-39;n:2;s:1.1 +house@-2,-42;sty:clap +turbine@-24,-60;h:18 +turbine@-6,-90;h:20;v:1 +turbine@26,-80;h:20;v:2 +turbine@44,-110;h:20 crop=cropstub/6/-24/-22/-6/1.6 beasts=cow*7 bfx=12 bfz=-8 fields=1 trees=oak nt=12 folk=1
ks-wheat: plain land=prairie bg=flat hero=silo;n:4;elev:1;s:1.4 crop=wheat/13/-20/-22/22/1.1 trees=lime nt=6 folk=0 birds=crow fog=.7 woods=.15 +windpump@left;h:7
mi-mackinac-bridge: bank farz=-110 near=12 soft=1 norows=1 +suspension@16,-46;l:96;h:26;y:7;c:#e8e8e0;stone:#e4e0d0;ry:.42 trees=pine,birch nt=22 hero=lighthouse;h:5;cot:0;dx:-24;dz:92;y:.8;s:.8 boats=ferry*1,dinghy*1 bg=flat ty=6
detroit-ren-cen: bank farz=-24 norows=1 hero=rencen;s:1.3 +skyline@-26,-40;n:14;w:36;h:18;pal:stone,brick,glass +skyline@32,-42;n:10;w:32;h:14;pal:stone,glass boats=ship*1 trees=lime bg=flat ty=8
mn-loon: lake bg=hills hero=cabinlake;s:1 trees=pine,birch,pine nt=60 boats=loon*3,canoe*1 +jettywood@jetty fog=2 folk=1 woods=.9 reeds=14 farz=-54
minneapolis-spoonbridge: pond hero=spoon;s:1.4;dz:-4;dx:12 lw=30 farz=-30 +skyline@-14,-74;n:22;w:70;h:24;pal:glass,white trees=lime,pine nt=20 folk=9 boats=duck*5 ty=5
mo-riverboat: bank farz=-24 norows=1 hero=needle;kind:arch;h:26;s:1;ry:.25 +riverboat@-4,-9;s:1.1 +skyline@-28,-44;n:12;w:36;h:12;pal:stone,brick +skyline@36,-44;n:10;w:32;h:12;pal:stone,glass trees=lime,oak nt=20 bg=flat ty=9 deep=#5f6048 shal=#948c64
st-louis-gateway-arch: axis pw=6 hero=needle;kind:arch;h:27;s:1.1;dz:-4 +domed@0,-66;r:2.6;w:14;c:#e4dcc8;cap:#6fa08f avenue=lime trees=lime,oak nt=30 bg=flat ty=11 folk=9
kansas-city-fountain-tower: axis pw=5 hero=needle;kind:column;h:20;c:#dcc8a0 +fountain@mid;r:2.4 +fountain@0,-14;r:1.6 +skyline@-26,-62;n:12;w:36;h:18;pal:stone,brick +skyline@28,-62;n:12;w:36;h:18;pal:stone,glass avenue=lime bg=flat ty=8
ne-chimney-rock: plain land=prairie bg=mesa bgs=.5 hero=chimneyrock;h:17;s:1.05;dz:-14 wagons=5 beasts=horse*3 trees=none scrub=sage nscrub=30 folk=4 fog=.8
omaha-desert-dome: plain bg=flat hero=geodome;s:1.4 beasts=giraffe*3 bfx=-7 bfz=-5 trees=acacia,oak nt=14 folk=8 paved=1 +skyline@-40,-110;n:8;w:30;h:14
nd-pumpjack: plain land=prairie bg=downs hero=pumpjack;s:1.6;dz:8 +pumpjack@-9,-16;s:1.3;v:1 +pumpjack@17,-34;s:1.3;v:2 +silo@back;s:1 trees=none beasts=cow*4 folk=0 crop=wheat/-18/-32/-22/22/1.6
oh-wright-flyer: plain land=prairie bg=flat hero=barn;s:1.1;dz:-8 flyer=1 trees=oak,lime nt=14 crop=wheat/2/-16/-22/-6/1.3 folk=6 +fence@fore;l:6 fields=1
cleveland-rock-hall: bank farz=-22 norows=1 paving=1 hero=pyramid;glass:1;h:9;c:#c8d4d8 +tower@13,-30;h:10;w:3;c:#f0eee8;st:0 +skyline@-28,-44;n:14;w:40;h:20;pal:stone,brick,glass +tower@-22,-42;h:28;w:4.4;kind:set;c:#c4b49a boats=dinghy*3,ship*1 bg=flat ty=6
cincinnati-flying-pig: bank farz=-34 near=11 norows=1 +suspension@4,-13;l:60;h:15;y:6;stone:#b89a78;c:#5f8ab0;ry:.12 hero=skyline;n:24;w:70;h:22;pal:stone,brick,glass boats=riverboat*1 bg=hills trees=lime ty=8 lit=1.3
sd-rushmore: vale bg=fells land=alp hero=needles;h:15;s:1.4 +needles@-14,-40;h:11;s:1.2;v:1 +needles@24,-52;h:15;s:1.3;v:2 trees=pine nt=60 fields=0 folk=3 rock=#a89a8c rock2=#7a6e64 beasts=goat*4
wi-door-lighthouse: coast top=5 hero=lighthouse;h:6;c:#e8d8b0;cap:#b5463a trees=pine,birch bg=sea boats=dinghy*2,ship*1 rock=#c4bca8 rock2=#9a9282 folk=2 sea=.4 lift=.4
milwaukee-art-museum: bank farz=-22 norows=1 paving=1 hero=wings;s:1.3 +skyline@-28,-44;n:12;w:36;h:13;pal:stone,glass +skyline@34,-46;n:10;w:32;h:17;pal:glass,white boats=dinghy*5 bg=flat ty=6
# ---- US mountain
az-grand-canyon: edge land=red rock=red bg=mesa bgs=1.5 trees=pine,joshua nt=6 stones=6 folk=4 birds=kite top=20 woods=0 fog=1.5 hero=bench rock2=#9a4a34 scrub=sage nscrub=20 rk=1 cam.y=22.5
phoenix-sun-saguaro: plain land=desert bg=fells bgs=.55 rock=#b0603f rock2=#7f4430 hero=saguaro;s:2;dz:14;dx:-3 trees=saguaro nt=26 scrub=pricklypear nscrub=14 +sage@fore +skyline@30,-110;n:12;w:46;h:9 folk=2 birds=0 fog=.9 woods=0
co-maroon-bells: lake bg=alps bgs=1.05 rock=#8f5f54 rock2=#6b4440 snowline=46 trees=pine,birch nt=50 hero=log lw=40 farz=-48 folk=3 flowers=60 beasts=deer*2 bfx=16 bfz=15 woods=.7
denver-mile-high: vale bg=alps bgs=.8 land=prairie snowline=26 hero=skyline;n:26;w:60;h:19;dz:-22;pal:glass,stone,brick +domed@-9,-40;r:1.8;w:9;cap:#e0b048;c:#c8c4b8 trees=oak,pine nt=30 fields=0 folk=6
id-sawtooth-lake: lake bg=alps bgs=1.1 rock=#8a8a8c rock2=#5f6064 snowline=36 trees=pine nt=60 hero=tentcamp;s:1.2 folk=2 lw=46 farz=-54 boats=canoe*1 stones=14 woods=.7 pools=-13/-12/4
mt-big-sky: plain land=prairie bg=alps bgs=.65 snowline=30 hero=barn;s:1.2;c:#8a5f42 riders=horse/3 beasts=cow*9 trees=birch,pine nt=10 +fence@fore;l:7 folk=0 fog=.7 +fence@left;l:9
nv-pyramid-lake: lake land=desert bg=fells bgs=.8 rock=#b89a84 rock2=#8a705f deep=#1f5f7a shal=#7fb8b0 hero=tufa;s:1.4 +pyramid@20,-34;h:9;c:#b8a48c trees=none birds=pelican scrub=sage nscrub=24 folk=1 lw=80
las-vegas-neon-strip: street w=5 bend=2 storeys=3 norows=1 hero=needle;kind:saucer;h:28 +vegas@-13,-6;s:1.2;ry:.9 +vegas@14,-10;s:1.2;ry:-.9;v:1 +vegas@-13,-26;s:1.3;ry:.8;v:2 +vegas@17,-30;s:1.3;ry:-.8;v:3 +needle@14,-46;kind:eiffel;h:17 traffic=taxi*4,car*4 land=desert bg=fells bgs=.6 trees=palm nt=10 lit=2 folk=16
nm-white-sands: plain land=desert track=0 bg=dunes bgs=1.1 white=1 hero=yucca;s:1.2 trees=none scrub=sage scrubc=#9aa878 nscrub=16 folk=2 birds=0 fog=.9
ok-storm-wheat: plain land=prairie bg=flat hero=barn;s:1.2 +windpump@11,-32;h:8 crop=wheat/13/-18/-22/22/1.1 wx=storm trees=lime nt=5 folk=0 birds=0 +silo@-8,-33;n:1
oklahoma-city-skyline-wheel: river soft=1 w=8 bend=2 norows=1 top=.8 +wheel@14,-22;r:7;y:1.6 +skyline@-2,-80;n:22;w:60;h:16 +tower@4,-76;h:36;w:5;kind:slab;c:#7f9fb0 +skydance@-4,-50;s:1.3;y:2 land=prairie trees=lime nt=16 boats=canoe*3 bg=flat lit=1.4 ty=7 fields=0
ut-bryce-hoodoos: canyon dry=1 w=5 land=red rock=#e08a5c rock2=#c05f3c sand=#e0a478 up=17 +hoodoo@hero;h:13;n:7;s:1.2 +hoodoo@left;h:8;n:6 +hoodoo@right;h:9;n:6 +hoodoo@-6,-24;h:11;n:6 +hoodoo@11,-28;h:12;n:7 trees=pine nt=14 folk=2 bg=mesa
salt-lake-city-temple-wasatch: axis pw=4 hero=slctemple;s:1.3 avenue=lime trees=lime,pine nt=20 bg=alps bgs=.95 snowline=24 folk=9 flowers=80 paving=1 pave=#d8d2c4 +skyline@28,-66;n:10;w:32;h:14
wy-old-faithful: plain land=alp bg=fells hero=geyser;s:1.7 trees=pine nt=50 beasts=bison*6 folk=9 track=1 paved=0 sand=#e0d8c4 woods=.7 trackto=-16
# ---- US north-east
ny-statue: isle up=2.4 r=13 steep=3 norows=1 hero=liberty;s:1.3 ix=5 trees=lime,oak nt=16 wood=.6 bg=flat boats=ferry*1,dinghy*2 +skyline@-46,-150;n:26;w:70;h:44;y:0;pal:glass,stone ty=9 rocky=1
new-york-skyline: bank farz=-70 near=11 soft=0 norows=1 +suspension@-6,-22;l:78;h:20;y:8;stone:#b8946c;c:#7a7268;ry:.36 hero=skyline;n:44;w:120;h:40;d:18;pal:stone,glass,brick;kinds:slab,set,set,taper2,crown;dz:-8 +tower@24,-84;h:52;w:7;kind:taper;c:#8fb0c4 boats=ferry*1,dinghy*1 bg=flat lit=1.4 ty=9 trees=none +rail@-6,11.6;l:12 +rail@7,11.6;l:12
new-york-us-skyline: hill up=3 r=50 norows=1 bg=flat hero=empire;s:1.25;dz:-10 +skyline@-26,-62;n:28;w:60;h:28;d:16;pal:stone,brick,glass;kinds:slab,set,set,crown +skyline@38,-62;n:28;w:60;h:28;d:16;pal:stone,glass,brick;kinds:slab,set,crown trees=oak,lime nt=44 fields=0 folk=9 +bench@fore lit=1.4 ty=11
buffalo-deco-tower: square sw=17 sty=main,brown,bath storeys=5 hero=buffhall;s:1.3 +needle@mid;kind:column;h:7;c:#e8e2d2 traffic=bus*1,taxi*2 bg=flat hw=10 folk=12
pa-liberty-bell: axis pool=0 steps=1 hero=indehall;s:1.35 avenue=oak trees=oak,lime nt=24 bg=flat folk=12 +lamppost@left +lamppost@right flowers=30 +carriage@mid;ry:.2
philadelphia-city-hall: street w=4.4 bend=0 norows=1 hero=townhall;c:#d8d0bc;w:20;h:6.4;tower:17;top:dome;troof:#8a969c;roof:#6b7480;tx:0;st:1 +flagrow@left;dx:1.4 +flagrow@right;dx:-1.4 trees=lime nt=60 traffic=bus*1,taxi*3 bg=flat ty=9 cam.fov=38 +skyline@-26,-60;n:9;w:26;h:24 +skyline@28,-60;n:9;w:26;h:26
pittsburgh-incline: river w=11 bend=2 norows=1 top=1.2 +steelarch@hero;l:30;h:10;y:4.4;c:#e8b83c;dz:-2;dx:0 +steelarch@hero;l:30;h:10;y:4.4;c:#e8b83c;dz:-20;dx:0;v:1 +skyline@18,-72;n:24;w:46;h:26;pal:glass,stone,brick +incline@-20,-26;s:1.2 boats=riverboat*1 up=16 trees=oak,lime nt=20 bg=hills ty=8
ma-old-north: street w=1.9 bend=4 sty=redbrick,brown,clap hero=church;tower:steeple;c:#a8604a;tx:1;cap:#f4efe2;s:1.1 lampgap=5 folk=9 traffic=carriage*1 bg=flat trees=lime nt=8
boston-charles: bank farz=-24 sty=brown,redbrick storeys=5 hero=domed;r:2.4;w:10;cap:#e0b048;c:#b8604a;dz:-4 +tower@-16,-42;h:26;w:5;kind:slab;c:#8fb0c4 +tower@22,-46;h:23;w:4.4;kind:crown;c:#b8b4a4 boats=dinghy*7,canoe*1 trees=oak,lime nt=20 bg=flat ty=7
ct-charter-oak: vale bg=hills hero=oakbig;s:1.5;dz:14;dx:-6 +church@16,-42;tower:steeple;c:#f6f2e8;tx:0;ry:-.3 town=1 sty=clap gap=1.6 +wall@left;l:8 trees=oak,lime nt=34 fields=0 folk=5
ri-anchor: bank farz=-26 soft=1 norows=1 up=5 hero=palace;w:15;c:#e8dcc0;roof:#a85a40;dz:-6 boats=dinghy*8 trees=oak,lime nt=20 bg=flat +house@-22,-33;sty:clap +house@-27,-34;sty:clap;v:1 +house@28,-34;sty:clap;v:2 birds=gull
nh-old-man: lake bg=peaks bgs=.8 snowline=60 hero=log rock=#9a9690 rock2=#6f6c68 trees=pine,birch,oak nt=56 farz=-46 lw=46 folk=1 beasts=moose*1 bfx=13 bfz=8 woods=.9
vt-covered-bridge: river soft=1 w=4 bend=6 top=.9 norows=1 +covered@hero;s:1.15;y:.3 +church@16,-50;tower:steeple;c:#f6f2e8;tx:0;ry:-.4 +barn@-17,-36;ry:.5;s:.9 trees=oak,oak,birch,pine nt=60 bg=hills fields=1 stones=10 boats=duck*3 folk=2 woods=.85
me-moose: coast top=6 hero=lighthouse;h:6.6;band:#c0392f;s:1.1 rock=#8f8478 rock2=#5f5750 fog=1.7 trees=pine boats=fishing*2 bg=sea sea=.9 folk=1 woods=.7 +pots@fore beasts=moose*1 bfx=-11 bfz=-4
nj-palisades: bay prom=1 beach=13 norows=1 bg=flat head=0 +wheel@6,-44;r:8;y:1.6 +pier@pier;l:30 +stall@left;dx:4 +stall@-13,2;ry:1.5 +vegas@-20,-34;s:.9;ry:1.2 folk=20 lit=1.6 birds=gull hero=boulder;s:.01 ty=6
de-memorial-bridge: bank farz=-70 near=11 soft=1 norows=1 +suspension@0,-34;l:80;h:23;y:8;c:#7f9a8a;ry:.3 +suspension@7,-46;l:80;h:23;y:8;c:#7f9a8a;ry:.3;v:1 boats=ship*1,dinghy*1 bg=flat trees=lime,oak nt=14 ty=8
md-skipjack: bay norows=1 head=0 bg=flat beach=5 sand=#c8bc88 +dhow@11,-8;s:1.6;ry:.3 +lighthouse@26,-34;kind:1;h:4;cot:0;y:0;band:#c0392f boats=dinghy*2,fishing*2 reeds=40 trees=pine,oak nt=20 birds=goose folk=2 hero=boulder;s:.01 +pots@fore
baltimore-fort-mchenry: hill up=5 r=26 crag=.3 hero=starfort;s:1.3 trees=oak nt=10 bg=sea fields=0 folk=7 +cannon@fore +cannon@left tall=.16
washington-monument: axis pw=7 pool=1 hero=needle;kind:obelisk;h:30;c:#ece6d8;s:1 avenue=apple trees=apple nt=26 +domed@0,-96;r:3.6;w:18;c:#f4f0e6;cap:#f4f0e6;y:4 bg=flat folk=11 ty=11 land= season=
# ---- US pacific
ak-midnight-sun: lake bg=alps bgs=1.35 snowline=18 land=tundra trees=pine nt=40 hero=moosebig;s:1.2 birds=goose folk=0 lw=54 aurora=1 boats=canoe*1
anchorage-aurora-moose: lake bg=alps bgs=.9 snowline=20 land=tundra trees=pine,birch nt=40 hero=moosebig;s:1.35 +skyline@22,-70;n:14;w:40;h:7;pal:stone,glass aurora=1.3 folk=0 lw=60 farz=-60
ca-redwoods: wood trees=redwood nt=54 hero=log;s:1.6 fog=3 floor=.6 folk=2 beasts=deer*2 bfx=4 bfz=-9 rays=2.4 ferns=1 cam.t1=7 ty=6 bg=hills
los-angeles-palms-searchlights: hill up=3 r=50 land=dry hero=skyline;n:20;w:40;h:22;dz:-24;pal:glass,white,stone +skyline@-10,-64;n:30;w:110;h:4;pal:white,stone avenue2=1 trees=palm nt=40 bg=fells bgs=.8 searchlights=1 fields=0 lit=1.7 fog=1.4 folk=3 ty=9
san-francisco-bridge-fog: coast top=13 trees=cypress,pine land=dry hero=boulder;s:.01 +suspension@34,-60;l:110;h:27;y:11;c:#c04a30;ry:.95;y0:0 rock=#a88464 rock2=#7a6048 fogbank=1 boats=dinghy*2,ship*1 bg=hills folk=2 flower=#f4a02c,#f8c040 flowers=70 sea=.6
san-diego-sailboats-sea-lion: quay up=5 sty=cube,white,clap norows=1 land=dry hero=skyline;w:50;h:15;n:22;pal:glass,white;dz:4 moor=dinghy*8 boats=dinghy*4 trees=palm nt=10 birds=pelican bg=hills +sealion@fore;y:.85;dx:1.6
hi-volcano-night: coast top=11 rock=#3a3638 rock2=#262428 land=ash lava=1 trees=palm nt=5 bg=volcano vh=46 vx=-40 snowline=999 hero=boulder;s:.01 folk=3 sea=.9 woods=0 +steam@14,-30;y:0;s:1.6 birds=0
honolulu-diamond-head-surf: bay norows=1 land=tropic beach=13 sand=#f6e6c0 deep=#1080a0 shal=#7fe0d4 bg=flat head=0 crater=1 surfers=4 +skyline@-6,-70;n:16;w:36;h:15;y:1.4;pal:white,neon trees=palm nt=22 +parasol@beach +parasol@-7,4;v:1 +parasol@-5,-10;v:2 folk=9 boats=dinghy*2 hero=boulder;s:.01
or-crater-lake: lake bg=peaks bgs=.75 snowline=30 deep=#0a2f7a shal=#2f6fb0 lw=80 farz=-86 hero=log trees=pine nt=20 folk=1 rock=#8f8478 rock2=#5f5850 +coneisle@16,-46;s:1.4 stones=16
portland-or-bridges-roses: river w=10 bend=2 norows=1 top=1 +steelarch@hero;l:34;h:14;y:7;c:#7f9a9a;dz:-14 +truss@hero;l:34;n:3;y:4;c:#5f6a70;dz:6 +skyline@-16,-70;n:16;w:34;h:14;pal:brick,stone,glass flower=#d8405c,#f0a0b0,#f4e0e0 flowers=120 bg=volcano vh=56 vx=40 snowline=22 trees=pine,oak boats=ferry*1 ty=8
wa-rainier: lake bg=volcano vh=112 vx=8 snowline=26 trees=pine nt=60 hero=log flowers=110 flower=#7f6ad0,#e85a5a,#f4efe2 land=alp folk=2 lw=48 farz=-50 ty=9 woods=.8
seattle-needle-ferry: bank farz=-24 soft=1 norows=1 up=7 hero=needle;kind:saucer;h:24;dx:-8 +skyline@24,-40;n:24;w:44;h:22;pal:glass,stone boats=ferry*2,dinghy*1 trees=pine bg=volcano vh=70 vx=50 snowline=24 ty=9 birds=gull
# ---- US south-east
al-selma-bridge-dawn: river soft=1 w=11 bend=2 norows=1 top=1.6 +steelarch@hero;l:26;h:9;y:4.4;c:#c4c8c4;dz:-4;dx:0 +bridge@hero;l:50;n:8;h:3.4;c:#c4bca8;tx:0;dz:-4;dx:0 trees=oak,pine nt=46 bg=flat deep=#5f5f48 shal=#948c64 fog=1.7 boats=rowboat*1 fields=0 ty=6 folk=4 +house@15,-34;sty:main;ry:-.7 +house@16,-38;sty:main;v:1;ry:-.7
ar-ozark-mist: vale bg=hills bgs=1.8 fog=2.6 hero=house;sty:cabin;s:1.15 trees=oak,pine nt=60 beasts=deer*3 +fence@fore;l:6 fields=0 folk=1 woods=.85
fl-everglades-airboat: lake bg=flat land=tropic lw=90 farz=-80 reeds=140 +airboat@4,-3;s:1.3;ry:.4 trees=cypressbald,palm nt=26 birds=ibis hero=boulder;s:.01 deep=#3f5a48 shal=#7a8a5c folk=0 ty=3.8 +gator@fore;y:.1 boats=duck*3 sea=.04
miami-deco-neon: street w=5 bend=1 sty=deco land=tropic hero=deco;s:1.2;v:3 traffic=car*4 trees=palm nt=26 lit=2 bg=flat folk=16 lampgap=9 cx=1.5 +palm@left;dx:1.6 +palm@right;dx:-1.6 +palm@-3.6,-8;v:1 +palm@4.4,-14;v:2
orlando-eola-fountain: lake bg=flat land=tropic lw=44 farz=-40 +jet@2,-14;s:.8 +skyline@4,-56;n:18;w:60;h:15;pal:glass,white,neon hero=bandstand;s:1.1 boats=swanboat*3,swan*4 trees=palm,oak nt=22 folk=9 lit=1.4
tampa-skyway-bridge: bank farz=-120 soft=1 near=11 norows=1 land=tropic +cablestay@8,-36;l:110;h:34;y:10;c:#f0e8c8;ry:.35;a:1 boats=dinghy*3,ship*1 trees=palm nt=12 birds=pelican bg=flat ty=9 deep=#1a6a84
ga-granite-dome: lake bg=flat farz=-40 lw=46 hero=log +stonedome@14,-92;s:1.3 trees=pine,oak nt=50 boats=rowboat*1 woods=.8 ty=7 folk=2
atlanta-skyline-jets: vale bg=flat hero=skyline;n:28;w:60;h:28;dz:-22;pal:glass,stone,white +tower@4,-60;h:38;w:6;kind:crown;c:#b87a5c trees=oak,pine nt=60 fields=0 paved=1 traffic=car*4 lit=1.5 folk=2 ty=9
ky-bluegrass-farm: vale bg=downs hero=barn;s:1.25;c:#f4f0e6 +fence@fore;l:8 +fence@left;l:9 +fence@right;l:9 beasts=horse*9 bfx=8 bfz=-7 trees=oak,lime nt=24 fog=1.7 fields=0 folk=1
louisville-twin-spires: vale bg=flat hero=twinspires;s:1.4;dz:4;hry:0 riders=horse/8 +fence@left;l:9 trees=lime nt=10 folk=16 fields=0 flower=#d83a4c,#f0607a
la-bayou-camp: lake bg=flat land=tropic farz=-36 lw=40 hero=house;sty:stilt;s:1.1 trees=cypressbald nt=60 fog=2.2 boats=rowboat*1,canoe*1 deep=#2f3f30 shal=#5f6b48 +lily@water +lily@1,3 reeds=20 folk=0 woods=.95 birds=ibis lit=1.6 +airlamp@jetty
new-orleans-french-quarter: street w=2.3 bend=0 sty=gallery land=tropic hero=stlouis;s:1.25 lampgap=5 traffic=carriage*1 folk=18 trees=oak nt=6 bg=flat lit=1.5 folkc=#7a3b34,#c9a24f,#5b4a63,#3f7a70
ms-delta-cotton: plain land=prairie bg=flat hero=house;sty:clap;s:1.2 crop=cotton/13/-22/-22/22/1.25 trees=oak nt=10 folk=2 fog=1.4 +barn@17,-40;s:.9;c:#8a7a6a
nc-hatteras-lighthouse: bay norows=1 beach=17 head=0 bg=flat hero=boulder;s:.01 +spiral@-7,-26;s:1.2 trees=none scrub=sage scrubc=#a8b068 nscrub=50 +fence@fore;l:6 folk=3 sea=.8 birds=pelican up=2
charlotte-crown-skyline: vale bg=flat hero=tower;kind:crown;h:34;w:6;c:#c8b49c;dz:-16 +skyline@6,-62;n:26;w:60;h:19;pal:glass,stone,white trees=oak,lime nt=56 fields=0 paved=1 traffic=car*3 folk=5 lit=1.4 ty=9
sc-palmetto-crescent: lake bg=flat land=tropic reeds=130 lw=80 farz=-70 hero=jettywood;s:1.1 trees=palm nt=30 birds=ibis boats=rowboat*1 +church@24,-78;tower:steeple;c:#f6f2e8;tx:0;y:.8 folk=1 ty=4
tn-smoky-fog: vale bg=hills bgs=2.2 fog=3 hero=house;sty:cabin;s:1.2 trees=pine,oak nt=60 +fence@fore;l:6 beasts=deer*3 fields=0 folk=0 woods=.9 oHaze=1
nashville-music-city-skyline: bank farz=-26 norows=1 soft=1 hero=tower;kind:frame;h:26;w:7;c:#6f8c9c +skyline@4,-42;n:26;w:72;h:17;pal:glass,stone,brick +bridge@-26,-9;l:44;n:5;h:4;ry:1.0 boats=riverboat*1 trees=lime bg=hills lit=1.6 ty=8
memphis-beale-bridge: bank farz=-40 near=11 soft=1 norows=1 +mbridge@6,-18;s:1.15 hero=pyramid;glass:1;h:12;c:#a8b8c0;dx:-26 +skyline@30,-54;n:16;w:44;h:10;pal:stone,brick boats=riverboat*1 bg=flat lit=1.6 ty=7 trees=lime deep=#5f5f48 shal=#948c64
va-shenandoah-skyline: edge rock=grey bg=hills bgs=2 trees=oak,oak,birch nt=22 folk=2 stones=14 hero=bench woods=.9 fog=1.7 top=15 +fence@left;l:7
virginia-beach-pier-lighthouse: bay prom=1 beach=15 norows=1 bg=flat head=0 +pier@pier;l:36;hall:0 +lighthouse@34,-70;h:9;c:#b8a48c;cot:0;y:1.4 dolphins=4 +parasol@beach +parasol@-7,4;v:1 folk=14 sty=clap hero=boulder;s:.01 birds=pelican sea=.6
wv-new-river-gorge: river soft=1 gorge=1 w=6 bend=5 norows=1 top=1.4 +steelarch@0,-34;l:52;h:19;y:19;c:#8a5f48;under:1 trees=oak,oak,pine nt=60 boats=canoe*2 bg=hills bgs=1.4 ty=9 fields=0 woods=.95 stones=14
# ---- World cities
paris-fr-eiffel: axis pw=4 pool=0 steps=1 hero=needle;kind:eiffel;h:38;s:1;dz:-6 +parisrow@-26,-44;s:1 +parisrow@26,-44;s:1;v:1 avenue=lime trees=lime nt=30 bg=flat folk=14 ty=12 cam.fov=38 +bench@left +bench@right flowers=50
rome-it-colosseum: vale land=dry bg=hills bgs=.6 hero=colosseum;s:1.35;dz:4 +triumph@-13,-34;n:3;w:6;ry:.4 +templecols@left;s:1.1 trees=umbrella,cypress nt=18 paved=1 fields=0 folk=14 traffic=taxi*1 pave=#b8a88c
barcelona-es-sagrada: axis pw=5 hero=sagrada;s:1.45 avenue=lime trees=palm,umbrella land=dry bg=hills folk=14 ty=10 +parisrow@-27,-46;s:1 +parisrow@28,-46;s:1;v:1
berlin-de-brandenburg: axis pool=0 steps=1 paving=1 hero=brandenburg;s:1.35 +parisrow@-24,-36;s:1 +parisrow@24,-36;s:1;v:1 +needle@34,-120;kind:atakule;h:52 avenue=lime bg=flat folk=16 traffic=bike*2 ty=6
amsterdam-nl-canal-houses: canal w=4.4 bend=6 sty=canal storeys=4 +hump@hero;tx:1;c:#8f5a44;l:12;h:1.8;span:.6 moor=narrowboat*4,rowboat*3 boats=ferry*1,duck*3 bg=flat trees=lime nt=24 bankrow=lime bikes=9 +church@far;tower:steeple;c:#a8604a;tx:1;dz:10;y:.5
prague-cz-spires: river w=11 bend=2 sty=haus up=15 +charles@hero;dz:4;s:1.15 +cathedral@hill;c:#a89a80;wh:10;top:spire;cross:8;s:1.1;dx:-4;ry:-.5 boats=rowboat*3,swan*5,ferry*1 bg=hills trees=lime,oak ty=8
lisbon-pt-tram: street w=2 bend=6 rise=7 sty=med,pastel storeys=4 hero=church;tower:bell;c:#f4ead8;roof:#b9623e;tx:0 +oldtram@-1,-4;ry:1.35;s:1.05 traffic= land=dry bg=hills folk=12 lampgap=8
sydney-au-opera-house: bank farz=-90 near=12 soft=1 norows=1 hero=shells;s:2.3;dz:54;dx:-8;y:0 +steelarch@30,-46;l:44;h:15;y:6;c:#6b7480;stone:#c8b490;ry:-.35 +skyline@-34,-74;n:20;w:44;h:26;y:1 boats=ferry*1,dinghy*4 bg=flat trees=umbrella,palm ty=7 deep=#12587a
`);
}
