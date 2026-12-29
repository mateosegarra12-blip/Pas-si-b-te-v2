import sys,os,math
src=open(os.path.join(os.path.dirname(__file__),'test_fusil.py')).read()
out,W,H,SPP=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])
sys.argv=['x','CYCLES',out,str(W),str(H),str(SPP)]
exec(src.split("S.render.filepath=out")[0])      # décor + lumière + réglages
import importlib,addon_utils; addon_utils.enable('bl_ext.user_default.mpfb',default_set=True)
P='bl_ext.user_default.mpfb.'
HS=importlib.import_module(P+'services.humanservice').HumanService
TS=importlib.import_module(P+'services.targetservice').TargetService
LS=importlib.import_module(P+'services.locationservice').LocationService
U=LS.get_user_data(); T=LS.get_mpfb_data('targets')
info=TS.get_default_macro_info_dict(); info.update(gender=1.0,age=.56,muscle=.72,weight=.5,height=.6,proportions=.7,cupsize=.1,firmness=.5)
info['race'].update(caucasian=1.0,african=0.0,asian=0.0)
h=HS.create_human(macro_detail_dict=info)
def tg(p,w):
    f=os.path.join(T,p+'.target.gz')
    if os.path.exists(f): TS.load_target(h,f,weight=w)
    else: print('MANQUE',p)
E_='expression/units/caucasian/'
for n,w in (('eyebrows-left-down',.5),('eyebrows-right-down',.5),('eye-left-slit',.25),('eye-right-slit',.25),('mouth-compression',.35)): tg(E_+n,w)
for n,w in (('head/head-square',.7),('chin/chin-width-incr',.7),('chin/chin-height-incr',.3),('neck/neck-scale-horiz-incr',.4),('nose/nose-hump-incr',.3),('cheek/l-cheek-bones-incr',.35),('cheek/r-cheek-bones-incr',.35)): tg(n,w)
rig=HS.add_builtin_rig(h,'game_engine')
HS.set_character_skin(U+'/skins/young_caucasian_male/young_caucasian_male.mhmat',h,skin_type='MAKESKIN')
def asset(p,t): 
    o=HS.add_mhclo_asset(os.path.join(U,p),h,asset_type=t,subdiv_levels=1); return o
eye=asset('eyes/high-poly/high-poly.mhclo','Eyes'); asset('eyebrows/'+os.environ.get('EB','eyebrow001')+'/'+os.environ.get('EB','eyebrow001')+'.mhclo','Eyebrows'); asset('eyelashes/eyelashes01/eyelashes01.mhclo','Eyelashes')
hair=asset('hair/short03/short03.mhclo','Hair'); suit=asset('clothes/male_casualsuit01/male_casualsuit01.mhclo','Clothes'); hat=asset('clothes/fedora01/fedora.mhclo','Clothes'); asset('clothes/shoes01/shoes01.mhclo','Clothes')
def tint(o,c,mul=2.2):
    m=o.material_slots[0].material; n=m.node_tree.nodes; l=m.node_tree.links
    b=next(x for x in n if x.type=='BSDF_PRINCIPLED'); s=b.inputs['Base Color'].links[0].from_socket
    bw=n.new('ShaderNodeRGBToBW'); l.new(s,bw.inputs[0]); r=n.new('ShaderNodeValToRGB'); l.new(bw.outputs[0],r.inputs[0])
    r.color_ramp.elements[0].color=(c[0]*.18,c[1]*.18,c[2]*.18,1); r.color_ramp.elements[1].color=(*c,1); r.color_ramp.elements[1].position=1/mul
    l.new(r.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.9
    if 'Specular IOR Level' in b.inputs: b.inputs['Specular IOR Level'].default_value=.2
tint(suit,(.36,.29,.15),7); tint(hat,(.33,.27,.15),2.4)
em=eye.material_slots[0].material; 
print('EYEMAT',em.name,[x.type for x in em.node_tree.nodes])
# chapeau de brousse : bord élargi, cheveux coupés sous le bord
wm=[hat.matrix_world@v.co for v in hat.data.vertices]
hb=hat.data.shape_keys
zs=sorted(p.z for p in wm); zmin,zmax=zs[0],zs[-1]; cx0=sum(p.x for p in wm)/len(wm); cy0=sum(p.y for p in wm)/len(wm)
rr=max(math.hypot(p.x-cx0,p.y-cy0) for p in wm)
for v,p in zip(hat.data.vertices,wm):
    d=math.hypot(p.x-cx0,p.y-cy0); q=max(0,(d-rr*.66)/(rr*.34)); k=1.05
    p2=Vector((cx0+(p.x-cx0)*k,cy0+(p.y-cy0)*k,p.z+.012)); v.co=hat.matrix_world.inverted()@p2
import bmesh
felt=mat('felt',(.16,.125,.065),(.30,.24,.13),45,.95,0,.35); hat.data.materials.clear(); hat.data.materials.append(felt)
band=mat('band',(.10,.075,.04),(.2,.155,.085),30,.9,0,.4)
rb=bmesh.new(); N=72; R=7; rows=[]
for j in range(R):
    q=j/(R-1); row=[]
    for i in range(N):
        a=2*math.pi*i/N; ax,ay=.088+.082*q,.108+.078*q
        side=max(0,math.cos(a)); z=zmin+.030-.012*q-.012*q*q*abs(math.sin(a))+.095*(q**1.3)*side**3
        row.append(rb.verts.new((cx0+ax*math.cos(a)*(1-.38*q*side**3),cy0+ay*math.sin(a),z)))
    rows.append(row)
for j in range(R-1):
    for i in range(N): rb.faces.new((rows[j][i],rows[j][(i+1)%N],rows[j+1][(i+1)%N],rows[j+1][i]))
me=bpy.data.meshes.new('bord'); rb.to_mesh(me); rb.free(); bo=bpy.data.objects.new('bord',me); S.collection.objects.link(bo); me.materials.append(felt)
for p in me.polygons: p.use_smooth=True
q=bo.modifiers.new('s','SOLIDIFY'); q.thickness=.005; bo.modifiers.new('ss','SUBSURF').render_levels=1
g=bo.vertex_groups.new(name='head'); g.add(range(len(me.vertices)),1,'REPLACE'); a=bo.modifiers.new('a','ARMATURE'); a.object=rig; bo.parent=rig
bm=bmesh.new(); bm.from_mesh(hair.data); lim=zmin+(zmax-zmin)*.20
bmesh.ops.delete(bm,geom=[v for v in bm.verts if (hair.matrix_world@v.co).z>lim or (hair.matrix_world@v.co).y<cy0-.035],context='VERTS'); bm.to_mesh(hair.data); bm.free()
sm=h.material_slots[0].material; n=sm.node_tree.nodes; l=sm.node_tree.links
print('PEAU',[(s.name,s.material.name if s.material else None,[x.bl_idname for x in s.material.node_tree.nodes]) for s in h.material_slots][:1])
for sl in h.material_slots:
    nt=sl.material.node_tree
    for b in [x for x in nt.nodes if x.type=='BSDF_PRINCIPLED']:
        i=b.inputs['Base Color']
        if i.is_linked:
            b.inputs['Roughness'].default_value=.5; b.inputs['Subsurface Weight'].default_value=.12; b.inputs['Subsurface Scale'].default_value=.01
            s0=i.links[0].from_socket; mx=nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1
            nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=14; nz.inputs['Detail'].default_value=8; rp=nt.nodes.new('ShaderNodeValToRGB')
            rp.color_ramp.elements[0].position=.36; rp.color_ramp.elements[0].color=(.50,.34,.22,1); rp.color_ramp.elements[1].position=.6; rp.color_ramp.elements[1].color=(.88,.70,.55,1)
            nt.links.new(nz.outputs[0],rp.inputs[0]); nt.links.new(s0,mx.inputs[1]); nt.links.new(rp.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],i)
# position : debout dans la tranchée, tourné vers la caméra
rig.location=(-.42,-.22,-1.42); rig.rotation_euler=(0,0,math.radians(28))
bpy.context.view_layer.update()
pb=rig.pose.bones
def rot(n,x=0,y=0,z=0): b=pb[n]; b.rotation_mode='XYZ'; b.rotation_euler=tuple(math.radians(a) for a in(x,y,z))
rot('neck_01',x=5); rot('head',x=5)
hd=(rig.matrix_world@pb['hand_l'].head+rig.matrix_world@pb['hand_r'].head)/2
f=(rig.matrix_world.to_3x3()@Vector((0,-1,0))).normalized(); sd=(rig.matrix_world.to_3x3()@Vector((1,0,0))).normalized()
c=(rig.matrix_world@pb['spine_03'].head)+f*.33+Vector((0,0,-.02))
def ik(side,s):
    e=bpy.data.objects.new('ik'+side,None); S.collection.objects.link(e); e.location=c+sd*s*.128-f*.075+Vector((0,0,.0))
    p=bpy.data.objects.new('po'+side,None); S.collection.objects.link(p); p.location=c+sd*s*.45-f*.55+Vector((0,0,-.8))
    k=pb['lowerarm_'+side].constraints.new('IK'); k.target=e; k.pole_target=p; k.chain_count=2; k.pole_angle=math.radians(float(os.environ.get('PA'+side,'-90')))
ik('l',1); ik('r',-1)
for sd_ in 'lr':
    for fi in ('index','middle','ring','pinky'):
        for k,a in ((1,28),(2,38),(3,25)): rot(f'{fi}_0{k}_{sd_}',x=a)
# boîte dans les mains
can(c.x,c.y,c.z-.085,.064,.16,tin,.8)
light('AREA',(.5,-2.2,.9),(-.35,-.3,.1),32,(1,.93,.82),1.0)
tgt=Vector((-.33,-.3,.08)); co.location=(.38,-1.85,.22); co.rotation_euler=(tgt-co.location).to_track_quat('-Z','Y').to_euler(); cam.lens=52
cam.dof.focus_distance=(co.location-tgt).length-.05; cam.dof.aperture_fstop=3.2

if os.environ.get('ANIM'):
    N=60; S.render.fps=24; S.frame_start=1; S.frame_end=N
    for n in ('eye-left-closure','eye-right-closure'): TS.load_target(h,os.path.join(T,E_+n+'.target.gz'),weight=0.0)
    ks=[k for k in h.data.shape_keys.key_blocks if 'closure' in k.name]; print('BLINK',[k.name for k in ks])
    for k in ks:
        for fr,v in ((1,.35),(14,.35),(18,0),(40,0),(43,1),(46,0)): k.value=v; k.keyframe_insert('value',frame=fr)
    def key(b,fr,x,y=0,z=0): rot(b,x,y,z); pb[b].keyframe_insert('rotation_euler',frame=fr)
    for b,k in (('neck_01',.5),('head',1)):
        for fr,x,y in ((1,30,-6),(12,31,-6),(26,4,4),(60,3,2)): key(b,fr,x*k,y*k)
    for fr,x in ((1,0),(30,-2.2),(60,0)): key('spine_03',fr,x)
    co.keyframe_insert('location',frame=1); co.location=co.location+(tgt-co.location)*.16; co.keyframe_insert('location',frame=N)
    S.render.image_settings.file_format='PNG'; S.render.filepath=out; t=time.time(); bpy.ops.render.render(animation=True); print('RENDER ANIM',round(time.time()-t,1))
else:
    S.render.filepath=out; t=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',round(time.time()-t,1))
