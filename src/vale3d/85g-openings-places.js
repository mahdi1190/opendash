/* ============================================================
   THE PLACES. One line for each view in the library: how you stand there, what is truly there, what lives there. A line reads
     id: layout key=value hero=model;option:value +model@slot;option:value
   Layouts and their slots are in 85e, models in 85c and 85d, house styles in OP.STY. Values: 3   a,b   1/2/3 (a list)   a/b|c/d (lists).
   Season, weather, light and people come from the real day, so one line serves the whole year.
   A place with no line of its own is worked out by OP.guess (85h) from its county, its town, its country and where it lies.
   ============================================================ */
{
const T = `
# ---- Sheffield and the Peak
south-yorkshire-sheffield-centre-1: square lawn=1 sty=grit,stucco,office hero=townhall;c:#c2a878;tower:9;w:14;top:spire;sh:3.4 +fountain@mid;r:2.4 +bench@left +bench@right +oldtram@-40,-40 nt=8 hw=9 traffic=bus*1,taxi*1 bg=hills
south-yorkshire-sheffield-centre-2: axis pool=0 steps=1 hero=glasshouse;w:7;d:16;h:5;s:1.25;turn:0 avenue=lime sty=office +tower@-19,-34;kind:slab;h:13;w:5;c:#b8a88c;st:8 +tower@20,-36;h:11;w:6;c:#8f9ca4 +fountain@mid;r:1.5 +bench@left +bench@right bg=hills cam.tilt=3
south-yorkshire-sheffield-centre-3: square paving=1 sty=office,stucco,brick hero=palace;c:#d0b684;w:20;h:3.6;roof:#5f6b76;st:12 hw=12 +fountain@mid;r:3 +fountain@right;r:1.6 traffic=tram*1,taxi*2 bg=hills up=0 nt=10
south-yorkshire-sheffield-centre-4: hill up=12 r=34 hero=parkhill;s:1 +tram@-7,-13;c:#3f6fa8;c2:#e8e4d8;ry:-.5 sty=brick town=0 trees=lime,birch nt=34 fields=0 bg=hills beasts= flowers=20 folk=7
south-yorkshire-sheffield-kelham-1: river w=6 bend=5 soft=0 sty=mill,warehouse,redbrick +bridge@hero;l:20;n:3;h:2.4;c:#b09a76 +chimney@left;h:13 +chimney@far;h:15 boats=duck*5 trees=alder,birch nt=20 reeds=14 bg=hills set=2.6
south-yorkshire-sheffield-kelham-2: canal sty=mill,warehouse +hump@hero;tx:1;c:#9a5c46 +chimney@right;h:14 +crane@left;c:#3f5a4a;s:.7 boats=duck*4 trees=birch,alder nt=14 bg=hills folk=6
south-yorkshire-sheffield-kelham-3: street w=2.6 bend=4 sty=redbrick,brick,warehouse hero=mill;w:12;chim:1 +pubsign@left +bench@fore traffic=taxi*1,bike*2 bg=hills lampgap=6
south-yorkshire-sheffield-kelham-4: street w=2.2 bend=0 sty=warehouse,mill,redbrick end=-20 hero=greenlane;s:1.15 +cart@left traffic=bike*1 bg=hills cx=-.2
south-yorkshire-sheffield-parks-1: axis pool=0 steps=1 hz=-22 hero=palmhouse;w:6;wing:8.5;d:5;h:3;s:1.2 avenue=lime trees=lime,oak,pine nt=30 +fountain@mid;r:1.7 +bench@left +bench@right flowers=80 bg=hills folk=9 cam.tilt=3.2
south-yorkshire-sheffield-parks-2: river soft=1 w=3 bend=5 top=.7 norows=1 trees=alder,lime,oak nt=60 +steppers@water +hump@hero;c:#a08a66;l:8;d:1.6 boats=duck*7 flowers=50 fields=0 bg=hills folk=7 beasts=
south-yorkshire-sheffield-parks-3: pond hero=bandstand;s:1.15 +palace@17,-46;w:14;c:#d8c49c;ry:-.3 trees=lime,oak,birch nt=30 boats=duck*6,swan*2 +bench@fore bg=hills flowers=50
south-yorkshire-sheffield-parks-4: vale land=heath hero=tollhouse;s:1.15 +signpost@fore +wall@-7,3;l:9 +wall@9,1;l:8;ry:.3 +house@16,-30;sty:grit +house@-19,-34;sty:grit;v:2 trees=hawthorn,pine nt=8 beasts=sheep*11 bg=moor traffic=bike*2 folk=2
peak-stanage-edge-1: edge fog=.45 top=13 land=heath trees=birch nt=5 woods=.35 stones=12 +boulder@hero;s:1.6 +millstone@fore +millstone@-3.4,8;s:.8 bg=moor beasts=sheep*5 bfx=-14 bfz=-12 folk=6 birds=crow
# ---- Manchester
greater-manchester-castlefield-basin: canal w=6.5 bend=6 sty=warehouse,mill +hump@-4,-20;l:10;ry:.7;c:#8f5a44;tx:1 +viaduct@12,-46;h:9;l:70;n:9 rail=train/9.1/-46/1/4 moor=narrowboat*6 boats=duck*4 +skyline@26,-90;n:9;w:30;h:34;pal:glass nt=8 bg=flat cam.y0=1
greater-manchester-castlefield-viaducts: canal w=4 bend=3 sty=warehouse +viaduct@0,-14;h:7.6;l:60;n:7 +truss@4,-34;l:64;n:5;y:10;c:#5f6b70 rail=tram/7.7/-14/-1/3 moor=narrowboat*4 boats=swan*2,duck*3 nt=6 bg=flat ty=5
greater-manchester-castlefield-warehouses: canal w=5 bend=2 sty=warehouse,mill +warehousearch@hero;dz:-14;dx:-1;s:1.2 moor=narrowboat*5 +crane@left;s:.8 nt=6 bg=flat boats=duck*4
greater-manchester-castlefield-fort: square lawn=1 norows=1 hero=gatehouse;c:#b88a6a;tx:3;s:1.15 +wallseg@-6,-25;c:#b88a6a +wallseg@11,-25;c:#b88a6a +wallseg@-10.3,-25;c:#b88a6a +viaduct@0,-42;l:80;n:10;h:8 rail=tram/8.1/-42/1/3 +tower@26,-70;h:40;w:6;kind:slab;c:#7f9fb0 nt=16 trees=lime,birch bg=flat
greater-manchester-manchester-centre-1: square paving=0 sty=warehouse,georg,stucco hero=townhall;c:#c4b08a;w:17;h:5.4;tower:10.5;sh:4.4 hw=11 +statue@mid;h:2;s:.9 +bench@left traffic=tram*1 nt=6 bg=flat
greater-manchester-manchester-centre-2: square paving=1 sty=stucco,office,georg hero=rotunda;s:1.1 hw=9 +tram@-3,-8;c:#e8c02f;c2:#4a4e52;ry:.1 +needle@right;kind:column;h:5;c:#e8e0cc traffic=tram*1 nt=8 bg=flat
greater-manchester-manchester-centre-3: street w=3.2 bend=3 storeys=4 sty=warehouse,bath,georg hero=tower;h:44;w:7;d:3;c:#8fb0bc;kind:frame +palace@left;w:9;h:4;c:#d8bc8c;dx:-3;st:12 traffic=taxi*2,bus*1 bg=flat
greater-manchester-manchester-centre-4: street w=3 bend=-2 storeys=4 sty=warehouse,bath,redbrick hero=tower;h:46;w:8;d:3.4;c:#7f9fb0;kind:frame +ryland@left;dx:-2.6 traffic=bus*1,taxi*2 bg=flat
greater-manchester-manchester-centre-market: square sty=warehouse,georg,stucco hero=townhall;c:#c4b08a;w:17;h:5.4;tower:10.5;sh:4.4 hw=11 +chalets@left +chalets@right +chalets@mid;dz:-5 +chalets@fore;dx:-3 +xmastree@mid;dx:2;s:1.3 season=winter folk=26 nt=0 bg=flat pools=-8/4/4|9/1/4|-3/-10/4
greater-manchester-salford-quays-lowry: bank near=13 farz=-22 paving=1 norows=1 hero=lowry;s:1.5 +footbridge@-15,-6;ry:1.2;l:32 +skyline@30,-44;n:9;w:30;h:15;pal:glass,white boats=rowboat*1,swan*2 nt=6 bg=flat birds=gull hd=6
greater-manchester-mediacity-piazza: square paving=1 norows=1 hero=skyline;n:7;w:24;d:4;h:16;pal:glass,white +skyline@-24,-20;n:5;w:14;d:5;h:15;pal:glass;ry:.7 +tram@7,-9;c:#e8c02f;c2:#4a4e52 lawn=1 nt=14 trees=birch,lime bg=flat traffic=tram*1
greater-manchester-stevenson-square: square sty=warehouse,redbrick,brick hero=mill;w:13;h:6 hw=9 +stall@left +stall@fore +bench@mid nt=8 trees=birch traffic=bus*1,bike*2 bg=flat
greater-manchester-ancoats-canal: canal w=3.2 bend=3 sty=mill,mill,warehouse +hump@hero;c:#9a5c46;tx:1 +chimney@left;h:17;dx:-2 +chimney@far;h:16 moor=narrowboat*3 boats=duck*4 nt=5 bg=flat
manchester-castlefield-1: =greater-manchester-castlefield-basin
# ---- London and the south east
london-westminster: bank farz=-20 norows=1 hw=14 hero=parliament;dx:3 +bigben@19.5,-27.6 +bridge@28,-9;l:42;n:7;h:2.6;c:#5f8a74;tx:0;ry:1.15;lamps:1 +wheel@-34,-46;r:9 traffic=bus*3,taxi*2 boats=ferry*1 nt=8 bg=flat +rail@-5,13;l:12 +rail@8,13;l:12 folk=9 lamps=1
london-stpauls: river w=8 bend=2 sty=bath,office,brick +footbridge@hero;l:24;dz:4 +domed@far;r:5.4;w:20;h:7;towers:1;c:#d8d0bc;dz:18;y:0 boats=ferry*1,rowboat*1 bg=flat traffic= nt=6 ty=6
london-towerbridge: bank farz=-34 cy=3 norows=1 +towerbridge@2,-12 +castle@-24,-42;c:#d8ccb0;keep:6;s:.8 +skyline@26,-52;n:18;w:52;h:24;kinds:slab,taper2,egg,wedge,round;pal:glass boats=ferry*1 nt=8 bg=flat +rail@-6,13;l:12 folk=8 ty=6
london-street: street w=2.6 bend=4 sty=stucco,georg storeys=4 hero=church;tower:steeple;c:#e6dcc4;tx:0 +phonebox@left +phonebox@right traffic=bus*2,taxi*2 bg=flat nt=6
canterbury-mercery-lane-1: street w=1.5 bend=2 end=-26 sty=timber,timber,flint hero=canterbury;s:1.05;dz:-6 lampgap=9 folk=15 bg=flat hx=0 cam.fov=38 ty=6
kent-oast: vale town=0 hero=oast;s:1.2 trees=apple,oak nt=30 beasts=sheep*7 bg=downs +fence@fore;l:6 fields=1
kent-dover: coast rock=#f4f1e6 rock2=#dcd8ca top=13 hero=castle;s:.8;dx:-10;dz:-10 +lighthouse@far;h:5;cot:0 boats=ferry*2 beasts=sheep*4 trees=none lift=1 birds=gull
sussex-seven: coast rock=#f6f3ea rock2=#e2ded0 top=12 run=.5 hero=cottagepair;s:1;dx:-6 bg=downs trees=none boats=dinghy*2 beasts=sheep*6 flowers=60
sussex-brighton: bay prom=1 beach=6 sand=#c9a87c sty=stucco storeys=5 +pier@pier;l:36;s:1.1 +wheel@-22,-52;r:6 bg=downs head=8 boats=dinghy*3 folk=16 up=2
oxford: street w=2.4 bend=5 sty=bath,cots hero=domed;r:3.6;w:9;h:3.4;c:#dcc48e;cap:#6f7f84;plain:1 +cathedral@-14,-44;c:#d8c08c;west:1;top:spire;wh:9;len:7 traffic=bike*5 bg=downs
cambridge: river soft=1 w=4.6 top=.7 norows=1 bend=4 +bridge@hero;l:13;n:3;h:2;c:#dccba0;d:1.8 +kings@right;dz:-14;dx:2;ry:-1.1 boats=punt*4,duck*5 trees=lime,oak nt=30 flowers=60 bg=flat fields=0 hz=-20
windsor: bank soft=1 norows=1 top=1.2 up=13 hero=castle;r:8;keep:9;h:3.6;c:#c4b89c;s:1.05;dz:-16;flag:#b5463a boats=swan*6,rowboat*1 sty=brick trees=lime,oak nt=40 bg=downs fields=0
# ---- Hampshire
yateley-common-1: plain land=heath trees=birch,pine nt=26 scrub=sage scrubc=#c9a83c nscrub=26 track=1 woods=.7 bg=flat beasts=pony*3 folk=3 +signpost@fore cam.fov=33
yateley-common-2: pond land=heath trees=pine,birch nt=36 reeds=30 boats=duck*5 bg=flat hero=boulder;s:.01 +log@-10,-8;ry:.8 nscrub=18 scrub=sage scrubc=#c9a83c woods=.75 folk=2
yateley-common-3: wood trees=birch,birch,pine land=heath nt=110 folk=2 beasts=deer*2 hero=log bg=flat
yateley-common-4: vale land=heath trees=pine,birch,oak nt=22 scrub=sage scrubc=#a46a98 nscrub=40 riders=pony/2 woods=.7 bg=flat fields=0 hero=boulder;s:.01 +fence@-7,4;l:7 folk=3
wyndhams-pool-1: pond trees=oak,alder,birch nt=44 reeds=26 boats=duck*6 +jettywood@jetty hero=willow;s:1.2;on:-.4 bg=flat woods=.85 +lily@water +lily@2,2 +lily@9,-5 folk=2
wyndhams-pool-2: pond trees=alder,pine nt=50 reeds=40 boats=swan*2,duck*3 hero=log bg=flat woods=.9 farz=-26 lw=20 +lily@water +lily@-3,4 folk=1
wyndhams-pool-3: wood trees=oak,birch stream=1 nt=100 hero=footplank bg=flat folk=2 +log@left
wyndhams-pool-4: pond trees=oak,lime nt=40 reeds=18 boats=duck*8 +bench@fore hero=willowhut bg=flat woods=.85 ptx=26 folk=2
yateley-green-1: vale town=1 sty=brick,white,timber gap=1.6 hero=church;tower:shingle;c:#a8937a;tx:3;roof:#a85636;s:.95 trees=oak,lime nt=26 +bench@fore bg=flat folk=6 fields=0 traffic=car*1
yateley-green-2: pond trees=oak,lime,alder nt=26 boats=duck*9 +bench@fore hero=willow;s:1.2;on:-.4 bg=flat town=1 sty=brick,white farz=-26 lw=22 reeds=10 folk=5
yateley-green-3: plain track=1 trees=oak,lime nt=26 hero=cricket;s:1 +house@-20,-36;sty:brick +house@-15,-37;sty:white;v:1 +house@22,-38;sty:brick;v:3 bg=flat rough=.4 folk=5 flowers=40 tall=.14
yateley-green-4: street w=2.4 bend=6 sty=brick,white,timber gap=1 hero=church;tower:shingle;c:#a8937a;tx:3;roof:#a85636 traffic=car*2,bike*1 trees=oak nt=16 bg=flat folk=8
proof-yateley-green: =yateley-green-1
fleet-pond-1: lake bg=flat farz=-58 lw=46 trees=birch,pine,oak nt=44 reeds=34 boats=swan*3,duck*6 +jettywood@jetty hero=willow;s:1.2;on:-.4 +rowboat@-4,8;ry:.4 woods=.85 folk=4 +bench@fore ty=3.4
fleet-pond-2: lake bg=flat farz=-52 lw=40 trees=pine,birch nt=50 reeds=50 boats=duck*8 hero=canoe;dz:6;y:0 +heron@-2.2,8.3;s:1.5;y:-.15;ry:1.1 woods=.9 +log@fore ptx=22 folk=1 ty=3.2
fleet-pond-3: lake bg=flat farz=-64 lw=52 trees=alder,birch nt=40 reeds=24 boats=dinghy*3,swan*2 +jettywood@jetty hero=willowhut woods=.85 folk=5 sand=1 ty=3.6
fleet-pond-4: wood trees=birch,alder,oak stream=1 nt=100 hero=footplank land=heath bg=flat folk=3 birds=goose
fleet-pond-proof: =fleet-pond-1
fleet-pond-prebaked: =fleet-pond-1
fleet-canal-1: river soft=1 w=3.4 bend=5 top=.6 norows=1 +hump@hero;c:#a0634c;tx:1;l:9 trees=oak,alder,birch nt=60 boats=duck*5 moor=narrowboat*1 reeds=18 bg=flat fields=0 folk=4 +lily@water
fleet-canal-2: river soft=1 w=3.6 bend=8 top=.6 norows=1 trees=oak,lime nt=75 boats=narrowboat*1,duck*5 reeds=26 bg=flat fields=0 folk=3 woods=.9
fleet-canal-3: river soft=1 w=3.2 bend=3 top=.7 norows=1 +lockgate@hero;s:1 +house@left;sty:white;dx:-1 trees=oak,birch nt=46 boats=duck*3 moor=narrowboat*2 bg=flat fields=0 folk=4
fleet-canal-4: river soft=1 w=3.8 bend=10 top=.5 norows=1 +canoe@water trees=alder,birch,pine nt=70 reeds=40 boats=canoe*1,duck*4 +lily@water bg=flat fields=0 folk=2 woods=.9
hampshire-winchester: street w=2 bend=4 sty=georg,brick,flint hero=cathedral;west:0;c:#d6cbb0;len:15;h:5.6 bg=downs trees=lime nt=16
# ---- Norfolk and the east
norfolk-reepham-market: square sw=12 sty=georg,brick,flint hero=church;tower:square;c:#a8a496;tx:3;s:1.05 hw=5 +stall@left +stall@fore +signpost@mid traffic=car*1 nt=8 bg=flat
norfolk-reepham-churchyard: hill up=2 r=26 hero=twochurch;s:1.05 graves=1 trees=oak,lime nt=22 fields=0 bg=flat folk=3 birds=crow +wall@-9,2;l:8
norfolk-reepham-station: vale hero=station;s:1.1 trees=lime,birch nt=18 +signpost@fore bg=flat traffic=bike*4 folk=4 fields=1 track=1
norfolk-reepham-whitwell: vale hero=station;s:1 +steamtrain@-2,-24;ry:.08;s:.95 +rails@0,-24;ry:.08 trees=oak,birch nt=20 bg=flat folk=8 fields=1 hx=6 +cart@left
norfolk-broads: lake bg=flat farz=-50 lw=60 hero=windmill;sail:3 reeds=60 boats=dinghy*4,swan*2 trees=alder nt=14 woods=.3 ty=4 birds=goose
norwich-elm-hill-1: street w=1.8 bend=7 rise=3 sty=timber,flint,pastel hero=church;tower:square;c:#a8a496;tx:3 trees=lime nt=6 folk=9 bg=flat lampgap=6
fens: plain bg=flat hx=-2 hero=ely;s:1.5;dz:-4;ry:.95 track=1 trees=none crop=cropstub/6/-20/-22/-6/3 birds=goose land=prairie rough=.5 beasts=horse*2 woods=.12
suffolk-lavenham: street w=2.4 bend=6 sty=timber,timber,pastel hero=church;tower:square;c:#b0a894;tx:3 bg=flat traffic=car*1
essex-harbour: quay up=2 sty=clap,white,brick hero=lighthouse;h:6 moor=dinghy*4,fishing*2 boats=dinghy*2 bg=flat trees=lime
lincoln: hill up=14 town=1 sty=redbrick,brick,grit hero=cathedral;c:#dcc692;cross:12;wh:10.5;top:crenel;len:13;s:1.05;hry:.5 trees=lime nt=16 bg=flat fields=0 folk=7
# ---- North
whitby-harbour-1: quay up=17 sty=redbrick,white,pastel,brick hero=abbey;s:1.15;turn:.7;dx:4 moor=fishing*6,rowboat*2 boats=fishing*1,dinghy*1 +lighthouse@pier;h:4.4;cot:0;y:0 +pots@fore bg=moor trees=none woods=.2 folk=14
york-shambles-1: street w=1.25 bend=4 end=-30 sty=timber,timber,brick hero=cathedral;c:#e2d6b8;cross:12;wh:12;s:1.05;dz:-10 lampgap=8 folk=16 bg=flat cam.fov=39 ty=6
york-walls: hill up=5 hero=cathedral;c:#e2d6b8;cross:11;wh:12 town=1 sty=redbrick,georg +gatehouse@mid;c:#d8ccb0;s:.9 +wallseg@-13.4,-20 +wallseg@-4.6,-20 +wallseg@-.4,-20 flower=#f4d43c,#f8e070 flowers=90 bg=flat fields=0
malham-cove-1: vale bg=moor land=alp hero=cove;s:1.05;dz:-14 trees=hawthorn,lime nt=9 woods=.25 beasts=sheep*9 +wall@-8,2;l:10 +wall@8,-3;l:9;ry:.4 folk=4 rock=#d8d2c0 rock2=#b8b2a0 fields=0
yorkshire-dales: vale bg=moor town=1 sty=grit gap=2.4 hero=church;tower:square;c:#a89a80 beck=1 +hump@beck;l:9.2;h:1.9 +barnstone@left +wall@8,2;l:9;ry:.3 beasts=sheep*11 trees=lime,hawthorn nt=14 fields=1
yorkshire-ribblehead: plain land=heath bg=moor hero=viaduct;h:9;l:70;n:12;c:#8f877a;tx:2;dz:-10 rail=steamtrain/10.6/-37/1/3.4 beasts=sheep*12 trees=none folk=3 woods=.05
hebden: street w=2.1 bend=6 rise=9 sty=grit hero=mill;c:#a08c68;w:9 bg=moor trees=birch nt=18 storeys=4 folk=8
saltaire: street w=2.6 bend=0 sty=grit hero=mill;c:#c4a878;w:16;h:7;dome:1 bg=moor nt=8
durham: river soft=1 w=7 bend=9 top=.8 norows=1 up=16 +cathedral@16,-46;c:#c9b48c;cross:11;round:1;wh:9.5;ry:-.9;len:12 +castle@28,-52;s:.6;c:#c4b08a +bridge@hero;l:26;n:3;h:3.4;c:#b8a47e;dz:-14 trees=oak,lime nt=70 boats=rowboat*2,swan*2 fields=0 bg=flat folk=4
newcastle-quayside: river w=11 bend=2 sty=stucco,redbrick,office storeys=4 +steelarch@hero;l:30;h:15;y:7;c:#4f7a5c;stone:#cbb890;dz:-10;dx:0 +steelarch@far;l:44;h:15;y:3;c:#f0f0ec;dz:24 +truss@far;y:9;l:60;n:3 boats=ferry*1 bg=flat ty=8 up=4
northumberland-bamburgh: coast top=2.4 rock=#8a8478 hero=castle;r:9;n:8;keep:9;c:#b08a6c;s:1.1;y:3.4;dx:-8 bg=sea trees=none lift=.3 sandy=1 flowers=0 beasts= birds=gull boats=fishing*1 folk=4 sea=.6
hadrian: edge land=alp rock=grit bg=moor trees=hawthorn nt=4 +wallseg@-3,2;ry:1.4 +wallseg@-2.2,-2;ry:1.35 +wallseg@-1,-6;ry:1.3 +wallseg@.4,-10;ry:1.2 +wallseg@2.2,-14;ry:1.1 +watch@hero;dx:3;dz:-14;ry:1.1;s:.9 beasts=sheep*7 folk=4
cumbria-lake: lake bg=fells hero=boathouse;s:1.15;dz:5.5;dx:1;y:.1 +jettywood@jetty boats=rowboat*2,dinghy*2,steamer*1 trees=oak,birch,pine nt=26 rock=#8a8c84 flower=#f4d43c,#f8e070 folk=5 beasts=sheep*4 bfx=16 bfz=15
cumbria-village: vale bg=fells town=1 sty=grit,white gap=2 hero=church;tower:square;c:#8f8a80;roof:#5f6b72 beck=1 +hump@beck;l:9.2;h:1.9 +wall@8,3;l:9 beasts=sheep*9 trees=oak,birch nt=16
liverpool-pier-head-1: bank farz=-22 paving=1 norows=1 hero=liverbuilding;s:1;dx:-13 +palace@6,-31;w:11;h:7;c:#e2d8c0 +domed@20,-31;r:2.6;w:10;h:6;c:#e6dcc4;plain:1 +skyline@44,-44;n:7;w:26;h:17;pal:glass,white +cathedral@-44,-70;c:#a8644c;west:0;cross:16;len:12;ry:1.2 boats=ferry*1,dinghy*1 traffic=bus*2 bg=flat nt=0 lamps=1 ty=6 birds=gull
blackpool: bay prom=1 beach=16 sty=redbrick,pastel storeys=4 +needle@-19,-50;kind:eiffel;h:23;c:#8a4a40 +pier@pier;l:30;s:1 +wheel@8,-58;r:5 beasts=pony*4 bfx=-2 bfz=-4 traffic=tram*1 head=2 bg=flat folk=18
lancashire-mill: vale bg=moor town=1 sty=redbrick,grit gap=.4 hero=mill;w:14;h:6.4;dome:1 +chimney@far;h:15 +chimney@right;h:13;dz:-26 trees=lime nt=8 fields=0
cheshire-chester: street w=2.4 bend=3 sty=timber,timber,redbrick storeys=3 hero=eastgate;s:1.1 bg=flat folk=16
isle-of-man: quay up=8 sty=pastel,white hero=castle;c:#a8957a moor=fishing*4,dinghy*3 boats=steamer*1 bg=fells
# ---- Midlands
derby-chatsworth: river soft=1 w=6 bend=2 norows=1 top=.8 +palace@15,-40;w:22;h:5.6;c:#dcc48c;ry:-.25 +bridge@hero;l:20;n:3;h:2.6;c:#d8c498 trees=oak,lime nt=34 beasts=sheep*6,deer*5 bfx=-13 bfz=0 up=5 bg=moor fields=0 boats=swan*2,duck*4 folk=3
derby-bakewell: river soft=1 w=5.5 bend=4 top=.8 +bridge@hero;l:19;n:5;h:2;c:#a8946c +church@16,-46;tower:spire;c:#a8946c;ry:-.4;th:6 norows=1 +house@11,-22;sty:grit;ry:-.4 +house@14,-26;sty:grit;v:1;ry:-.4 +house@-13,-26;sty:grit;v:2;ry:.5 +house@17,-31;sty:grit;v:3;ry:-.4 boats=duck*8,swan*2 trees=lime,alder nt=34 bg=moor fields=1
derby-mamtor: vale land=alp bg=moor bgs=1.3 town=1 sty=grit gap=2 hero=church;tower:square;c:#a89a7c +castle@far;s:.5;y:12;dx:14 beasts=sheep*12 +wall@-8,3;l:9 +wall@9,0;l:9;ry:.35 trees=hawthorn,lime nt=12
west-midlands-gas-street-basin-1: canal w=6.4 bend=3 sty=redbrick,warehouse,white +hump@hero;c:#8f5a44;tx:1;l:14;h:2.4;span:.5 moor=narrowboat*7 boats=duck*4 +tower@22,-84;h:26;w:6;c:#b8b4a8;st:8 +tower@-4,-92;h:20;w:7;c:#7f9fb0 bg=flat nt=6
warwick-stratford: river soft=1 w=6 bend=3 norows=1 top=.7 +bridge@far;l:34;n:9;h:2.4;c:#c4a884;dz:34 +church@15,-34;tower:spire;c:#c8b48c;ry:-.6;s:1.1 +house@-14,-14;sty:timber;ry:.9 +house@-15,-18;sty:timber;v:1;ry:.9 +house@-15.6,-22;sty:timber;v:2;ry:.9 boats=swan*7,rowboat*2,narrowboat*1 trees=lime,alder nt=30 bg=flat fields=0
warwick-castle: river soft=1 w=6 bend=5 norows=1 top=.9 +castle@15,-34;r:8;keep:7;h:4.4;c:#c9b490;ry:-.4;s:1.1 boats=swan*4,punt*1 trees=oak,lime nt=46 bg=flat fields=0 up=3
shropshire-ironbridge: river w=6 bend=6 soft=1 norows=1 top=1 up=14 +steelarch@hero;l:17;h:8.4;dk:6.4;y:0;c:#6a3f34;under:0;stone:#a89478 +church@22,-52;tower:square;c:#c4aa84;ry:-.5 trees=oak,alder nt=60 fields=0 bg=hills boats=canoe*2,duck*4 +house@16,-30;sty:redbrick;ry:-.6 +house@19,-33;sty:redbrick;v:2;ry:-.6 +house@-17,-28;sty:redbrick;v:1;ry:.6 ty=5
malvern: vale town=1 sty=redbrick,timber gap=1.6 hero=church;tower:square;c:#c4a88a bg=hills bgs=1.6 trees=apple,oak nt=26 beasts=sheep*7
stoke: street w=2.6 bend=5 sty=redbrick,brick hero=kiln;s:1.5 +kiln@-9,-40;s:1.3 +kiln@12,-44;s:1.4 +kiln@1,-52;s:1.6 bg=flat nt=8
nottingham: square sty=georg,redbrick,stucco hero=domed;r:2.8;w:15;h:4;c:#e6dcc4 +fountain@mid;r:2 traffic=tram*1 +stall@left hw=10 bg=flat nt=8
leicester-canal: river soft=1 w=4 +hump@hero;tx:1;c:#9a5c46 norows=1 moor=narrowboat*3 boats=swan*2 trees=lime,alder nt=40 bg=downs fields=1
northampton-village: vale town=1 sty=cots,thatch hero=church;tower:spire;c:#c49a5c;roof:#7a7264 bg=downs beasts=sheep*6 trees=oak,lime
bedford-windmill: hill up=6 hero=windmill;kind:post;h:6;c:#e8dcc4 trees=oak,hawthorn nt=16 beasts=sheep*7 bg=downs folk=3
# ---- South west
bath: street w=3 bend=8 rise=3 sty=bath storeys=4 hero=cathedral;c:#e0c48c;cross:9;west:0;len:11 traffic=carriage*1,taxi*1 bg=hills trees=lime nt=16 lampgap=6
somerset-roman-baths: axis pw=4.6 pool=1 deep=#2f7a5c shal=#6fb08a hero=cathedral;c:#e0c48c;cross:10;wh:8;len:10;s:1.05 colonnade=1 avenue=none trees=none steam=1 folk=12 bg=hills nt=0 grass=0 paving=1
cornwall-st-michaels-mount: isle up=13 r=15 steep=1.9 rocky=1 norows=1 hero=castle;r:4.4;keep:6;c:#a89a84;s:1 bg=sea wood=.45 trees=pine,oak nt=30 boats=fishing*1,dinghy*2 +house@-4,-22.4;sty:white +house@-1.6,-21.4;sty:white;v:1 +house@1,-20.6;sty:white;v:2 +house@4,-20.4;sty:white;v:3 +causeway@0,-4 sand=#d8c49a rock=#8f8a80
cornwall-engine-house: coast hero=enginehouse;s:1.15 +enginehouse@far;s:.9 top=10 trees=none land=heath rock=#7a7068 rock2=#4f4a48 +stack@stack2;rock:black;h:7 flower=#d86ab0,#e8a0cc flowers=90 sea=1 folk=3
cornwall-atlantic-surf: bay head=8 green=.1 beach=16 norows=1 sea=1 bg=downs surfers=5 +surfhut@left trees=none birds=gull folk=9 woods=.1 +boards@fore
cornwall-harbour: quay up=14 sty=white,white,pastel,grit hero=church;tower:square;c:#a89c88 moor=fishing*5,rowboat*4 boats=dinghy*1 bg=downs trees=pine woods=.3 +pots@fore
devon-dartmoor-tor: plain land=heath bg=moor bgs=.7 up=5 hero=tor;s:1.35 stones=26 beasts=pony*6,sheep*5 trees=hawthorn nt=4 folk=3 woods=.08 rock=grit
devon-smeatons-tower: coast top=8 hero=lighthouse;h:9;band:#c0392f;c:#f6f1e4;cot:0;s:1.1 trees=none town=1 sty=stucco boats=dinghy*4,ferry*1 rock=#a89c8c rock2=#7a7068 bg=sea folk=12 tall=.12 +bench@fore flowers=16 +buoy@water
devon-dartmoor-pony: plain land=heath bg=moor up=3 hero=tor;s:.8;dx:5;dz:-8 beasts=pony*7 bfx=-1 bfz=0 trees=hawthorn nt=5 stones=16 folk=1 woods=.1
devon-thatch: vale town=1 sty=thatch gap=1 hero=church;tower:square;c:#b87a5c;tx:3 bg=hills beasts=cow*7 trees=apple,oak nt=26 path=#b06a48
dorset-durdle-door: bay head=0 beach=12 norows=1 hero=boulder;s:.01 +seaarch@22,-34;h:9;w:8;ry:-.35 +stack@38,-52;h:5 up=15 rock=#ece4d0 rock2=#cfc4aa sand=#e2c48c bg=downs trees=none boats=canoe*2 folk=8 woods=.05 deep=#1a6a80 shal=#6fc4b8
dorset-corfe-castle: hill up=16 r=24 hero=castleruin;s:1.05 town=0 +house@mid;sty:cots +house@-12.4,-21;sty:cots;v:1;ry:.4 +house@-6,-20;sty:cots;v:2;ry:.2 +church@-16,-28;c:#b8a888;ry:.5 bg=downs beasts=sheep*8 trees=oak nt=16 +steamtrain@16,-20;s:.6;ry:.2
dorset-sailing: coast top=9 hero=lighthouse;h:7;band:#c0392f boats=dinghy*9 trees=none rock=#e2d8c0 rock2=#b8ac94 bg=sea sea=.8
somerset-glastonbury-tor: hill up=20 r=26 ix=8 hero=tortower;s:1.05 trees=apple,oak nt=22 bg=flat beasts=sheep*9 fields=0 folk=7 fog=1.3 stripes=0 green=.34
somerset-cheddar-gorge: canyon dry=1 w=3.6 rock=#b8b0a0 rock2=#8a8478 land=alp bg=moor trees=hawthorn,birch nt=30 beasts=goat*5 bfx=0 bfz=-4 folk=4 traffic= up=26 path=#8a8684
bristol-clifton-bridge: river soft=1 w=9 bend=3 norows=1 top=2 up=0 gorge=1 +suspension@0,-30;l:50;h:22;y:14;c:#8a8478;stone:#a88468 trees=oak,lime nt=44 boats=tallship*1 fields=0 bg=hills ty=8 balloons=-10/17/-50|14/20/-70
bristol-balloon-fiesta: vale bg=hills hero=palace;w:13;c:#c4a884;roof:#5f6b76 trees=oak,lime nt=20 balloons=-14/8/-24|-5/14/-40|8/10/-34|17/17/-52|-22/19/-60|27/12/-58|2/22/-72|-32/11/-74|13/26/-90 folk=14 +balloon@-9,-6;y:1.5 +balloon@11,-9;y:1.5;v:2
bristol-ss-great-britain: quay up=9 sty=pastel,redbrick hero=church;tower:spire;c:#b8a888 +greatship@4,-9;ry:.1 moor=dinghy*3 boats=ferry*1 bg=hills
bristol-harbourside-houses: quay up=20 sty=pastel storeys=3 hero=church;tower:spire;c:#b8a888 +crane@right;c:#5f6b74 moor=narrowboat*3,dinghy*4 boats=ferry*1,rowboat*1 bg=hills balloons=16/22/-70 trees=lime
gloucestershire-cotswold-village: river soft=1 w=2.6 bend=5 top=.5 norows=1 +hump@hero;c:#d8bc84;l:6.4;d:1.4;h:1.4;dz:4 +house@-9,-14;sty:cots;ry:.7 +house@-9.6,-17.6;sty:cots;v:1;ry:.75 +house@-10,-21;sty:cots;v:2;ry:.8 +house@-10,-25;sty:cots;v:3;ry:.8 +house@13,-17;sty:cots;v:4;ry:-.6 +house@13.4,-21;sty:cots;v:5;ry:-.6 +church@7,-46;c:#d8bc84;ry:-.3 boats=duck*7 trees=lime,oak nt=30 bg=downs flowers=60 fields=0 folk=5
cotswold-green-1: vale town=1 sty=cots gap=1 hero=church;c:#d8bc84;tower:square +bench@fore +wall@9,2;l:7;cols:#d8bc84/#c9ad78 bg=downs trees=lime,oak nt=20 beasts=sheep*5 flowers=60
gloucestershire-gloucester-cathedral: square lawn=1 sty=georg,redbrick,bath hero=cathedral;c:#dcc692;cross:13;west:0;len:14;h:6;hry:.35 hx=5 hw=9 +bench@left trees=lime nt=12 bg=hills folk=9
gloucestershire-cheese-rolling: hill up=22 r=24 hero=maypole;s:1.2 town=0 trees=oak nt=30 bg=hills folk=20 fields=0 +cheese@mid green=.34
gloucestershire-cheltenham-races: vale bg=hills hero=grandstand;s:1.1;hry:0 riders=horse/7 +fence@left;l:7 trees=lime nt=14 folk=18 fields=0
wiltshire-stonehenge: plain bg=downs track=0 hero=stonehenge;s:1.75;dz:2 trees=none beasts=sheep*7 birds=crow folk=2 ty=5.4 woods=.12 tall=.24 cy=1.9 flowers=26 cam.fov=31
wiltshire-white-horse: vale bg=downs scarp=1 chalk=1 hero=house;sty:thatch;n:1;dx:-14;dz:8 beasts=sheep*9 trees=oak,hawthorn nt=16 fields=1 flower=#e04838,#f4d050 folk=3
wiltshire-salisbury-spire: river soft=1 w=4.4 bend=5 norows=1 top=.6 +cathedral@11,-46;c:#d8ccaa;west:0;cross:10;ctop:spire;len:15;h:5;ry:-.7;s:1.05 boats=swan*2,duck*5 trees=lime,alder,oak nt=34 beasts=cow*6 bfx=-12 bfz=0 bg=downs fields=0 folk=3 ty=8 reeds=16
wiltshire-caen-hill-locks: plain bg=downs track=0 rough=.3 flight=1 hero=locks;s:1;dz:22.6;dx:-1.6;y:1.4;ry:0 trees=oak,lime nt=22 folk=6 fields=1 ty=8 woods=.3 cam.fov=34
# ---- Wales
pembrokeshire-tenby-harbour-1: quay up=9 sty=pastel storeys=3 hero=church;tower:spire;c:#b0a690 moor=fishing*4,dinghy*4 boats=dinghy*2 bg=sea bgs=0 sand=#e8cf98 +fort@pier;y:0 trees=none birds=gull folk=12
wales-snowdonia: lake bg=fells bgs=1.7 hero=slatehut;s:1.1 rock=#6f7478 rock2=#4a4f54 trees=birch,pine nt=18 beasts=sheep*6 bfx=16 bfz=15 boats=rowboat*1 snowline=60
wales-conwy: bank farz=-24 norows=1 hero=castle;r:8.5;n:8;h:5;keep:7;c:#8f8a80;s:1.1;dz:-4 +suspension@-22,-20;l:26;h:9;y:3;stone:#8f8a80;c:#5a5e60;ry:.2 bg=fells moor=fishing*5 boats=dinghy*2 up=3 trees=oak
cardiff-bay: bank farz=-22 paving=1 norows=1 hero=pierhead;s:1.15 +domed@-16,-34;plain:1;r:3;w:12;c:#a8743c;cap:#b8823c +wheel@24,-34;r:5 +skyline@36,-54;n:8;w:26;h:11 boats=ferry*1,dinghy*2 bg=hills traffic=bus*1
wales-castle: hill up=15 r=24 crag=.5 hero=castle;c:#a89a80 bg=hills trees=oak nt=26 beasts=sheep*11 town=0
wales-valleys: vale bg=moor bgs=1.4 town=1 sty=grit gap=0 hero=chapelw;s:1.1 +pithead@far;dx:12;dz:14;s:1.1 trees=lime,birch nt=10 beasts=sheep*7 fields=0
wales-llandudno: bay prom=1 beach=9 sty=stucco,pastel storeys=4 +pier@pier;l:34 head=20 bg=fells folk=14 boats=dinghy*3 rock=#c4beb0
wales-portmeirion: quay up=15 sty=pastel,med hero=church;tower:onion;c:#eab8a4;cap:#6fa08f;roof:#a85636 +domed@right;r:1.8;w:5;h:2.4;plain:1;c:#f0dca8;cap:#5fa08c;dz:-14 bg=fells trees=cypress,pine,oak moor=dinghy*2 boats=dinghy*2
# ---- Scotland
edinburgh: hill up=15 r=30 crag=.9 ix=5 iz=-48 hero=edinburgh;s:1.12 rock=#6f6a62 rock2=#48453f trees=lime,oak nt=34 +fountain@mid;r:2;c:#5f8a80 +bench@fore flowers=60 bg=hills fields=0 folk=9 +scott@-24,-40;s:1.1
edinburgh-street: street w=2.3 bend=5 rise=5 storeys=5 sty=grit,georg hero=church;tower:spire;c:#8f8674;th:7;sh:6 bg=hills folk=16 lampgap=6
glasgow: river w=9 bend=2 sty=redbrick,office,grit storeys=4 +steelarch@hero;l:26;h:10;y:3;c:#e6e8e4;dz:-4 +armadillo@far;dz:26;dx:-9;s:1.3 +crane@right;s:1.8;c:#d8a83c;dz:-14 boats=ferry*1 bg=hills ty=5
highland-loch: lake bg=fells bgs=1.9 lw=54 farz=-80 hero=castle;r:4.6;h:3;keep:6;c:#8a8072;s:1.05 +bridge@-26,-9;l:14;n:3;h:1.6;c:#8a8072;ry:.6 trees=pine,birch nt=22 land=heath boats=rowboat*1 beasts=cow*4 bfx=16 bfz=15 rock=#6f6c68 folk=2 snowline=52
highland-glen: vale bg=peaks bgs=.55 land=heath hero=house;sty:white;n:1;s:1.05 trees=pine nt=8 beasts=deer*7 stones=18 folk=2 rock=#6a6864 rock2=#48484a snowline=48 woods=.2 fields=0
glenfinnan: vale bg=fells bgs=1.4 land=heath hero=viaduct;l:80;n:13;h:9;c:#b0aca0;tx:0;dz:-8 rail=steamtrain/12.4/-46/1/3.6 trees=pine,birch nt=20 beasts=deer*3 folk=4 fields=0
skye: coast land=alp top=11 hero=stormneedle;s:1;dx:-13;dz:-14 +stack@stack;rock:black;h:8 +falls@left;h:.1 rock=#4f4a48 rock2=#38363a trees=none beasts=sheep*7 bg=fells bgs=.8 lift=1 sea=.9 folk=3
orkney: plain bg=sea land=alp hero=stonering;s:1.1 track=0 trees=none beasts=sheep*7 birds=gull woods=0 tall=.24 aurora=.7
shetland: quay up=6 sty=grit,white hero=lighthouse;h:7 moor=fishing*5 bg=moor trees=none woods=0 aurora=.9 beasts=pony*4 land=alp
fife: quay up=9 sty=white,pastel,grit hero=church;c:#b8a484 moor=fishing*6,rowboat*3 bg=hills trees=none +pots@fore
stirling: hill up=17 r=26 crag=.8 hero=castle;r:7;keep:7;c:#b8a68a;roof:#5f6b76 bg=fells trees=oak nt=22 beasts=cow*5 +needle@far;kind:column;h:9;c:#a89a80;dy:0
aberdeen: street w=3 bend=2 storeys=4 sty=grit,georg wallc=#a8a8a4 hero=church;tower:spire;c:#a8a8a4 bg=flat traffic=bus*2 birds=gull
borders: river soft=1 w=6 norows=1 bend=6 up=4 +abbey@16,-34;c:#b88468;ry:-.5;s:1.7;dx:0 trees=oak,lime nt=40 beasts=sheep*7 bfx=-13 bfz=0 bg=hills boats=swan*2
# ---- Northern Ireland, Ireland
antrim-causeway: bay head=13 beach=7 norows=1 land=alp hero=boulder;s:.01 +causewaycols@14,-6;s:1.25;y:-.1 +causewaycols@22,-22;s:1.7;y:-.2;v:1 sand=#7a746a bg=downs rock=#4a4744 rock2=#38363a trees=none sea=1 folk=5 beasts=sheep*4
belfast: bank farz=-20 paving=1 norows=1 hero=titanic;s:1.2 +goliath@-24,-44;s:1.1 +goliath@30,-60;s:1.2 +domed@-8,-56;r:2.6 boats=ferry*1 bg=hills sty=redbrick traffic=bus*1
down-mournes: lake bg=fells hero=house;sty:thatch;s:1 beasts=sheep*9 bfx=16 bfz=15 trees=hawthorn nt=8 rowan=1 boats=rowboat*2 stones=10
fermanagh: lake bg=hills hero=roundtower;s:.85 trees=oak,alder nt=34 reeds=26 boats=rowboat*2,swan*3
derry: hill up=8 town=1 sty=redbrick,georg hero=church;tower:spire;c:#8f8a80 +wallseg@-8,-16 +wallseg@-3.8,-16 +wallseg@.4,-16 +wallseg@4.6,-16 bg=hills fields=0
dublin: river w=8 bend=1 sty=redbrick,georg,pastel storeys=4 +hump@hero;l:19;h:3.2;d:2.2;c:#f0f0ea;tx:0;span:.8;dz:6 +domed@far;r:3;w:13;h:4;dz:34;dx:14;ry:-.5 bg=hills boats=swan*3 traffic=bus*1
ireland-west: coast top=16 land=tropic hero=roundtower;s:.8 trees=none rock=#6a655c rock2=#3f3d3a sea=1 run=.6 bg=sea beasts=cow*5
`;
const TABLE = OP.TABLE = {}; OP.addPlaces = (txt) => { for (const l of txt.split('\n')) { if (!l || l[0] === '#') continue; const i = l.indexOf(': '); TABLE[l.slice(0, i)] = l.slice(i + 2); } }; OP.addPlaces(T);
/** A recipe in one line -> an object the film understands. */
const val = (v) => (v.includes('|') ? v.split('|').map(q => q.split('/').map(val)) : v.includes('/') ? v.split('/').map(val) : v !== '' && !isNaN(v) ? +v : v === 'true' ? true : v);
OP.read = (str) => { const r = { put: [] }; for (const t of str.trim().split(/\s+/)) { if (!r.L) { r.L = t; continue; } const plus = t[0] === '+', eq = t.indexOf('='); if (plus || t.startsWith('hero=')) { const [a, ...o] = t.slice(plus ? 1 : 5).split(';'), [m, sl] = a.split('@'), op = {}; for (const q of o) { const i = q.indexOf(':'), k = q.slice(0, i), v = q.slice(i + 1); op[k] = k === 'cs' || k === 'cols' ? v.split('/') : k === 'kinds' || k === 'pal' ? v : val(v); } r.put.push([m, sl ? (/^-?[\d.]+,/.test(sl) ? sl.split(',').map(Number) : sl) : 'hero', op]); if (!plus && op.hry != null) { r.hry = op.hry; delete op.hry; } } else { const k = t.slice(0, eq), v = t.slice(eq + 1); if (k.startsWith('cam.')) (r.cam || (r.cam = {}))[k.slice(4)] = val(v); else r[k] = k === 'sty' || k === 'trees' || k === 'boats' || k === 'moor' || k === 'traffic' || k === 'beasts' || k === 'flower' ? v : val(v); } } return r; };
OP.base = (ref) => String(ref || '').split('/').pop().replace(/-w3$/, '').replace(/-(spring|summer|autumn|winter|dusk)$/, '').replace(/^(hampshire|kent|uk)-(?=yateley|wyndhams|fleet|proof|canterbury)/, '');
OP.line = (ref) => { let l = TABLE[OP.base(ref)] || TABLE[String(ref || '').split('/').pop()]; for (let i = 0; l && l[0] === '=' && i < 4; i++) l = TABLE[l.slice(1).trim()]; return l; };
OP.recipe = (spec) => { const l = spec.recipe || OP.line(spec.ref) || (OP.guess && OP.guess(spec)) || TABLE['cotswold-green-1'], r = OP.read(l); r.ref = spec.ref || spec.label || l.slice(0, 40); const ev = OP.EVENTS[spec.event]; if (ev) Object.assign(r, ev.set); if ((r.wx || spec.weather) === 'storm') r.lightning = 1; return r; };
}
