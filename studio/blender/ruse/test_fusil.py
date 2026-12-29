import bpy, sys, math, random, time
from mathutils import Vector
eng, out, W, H, SPP = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
def mat(name,c1,c2,scale=6,rough=.8,metal=0,bump=.4,stretch=(1,1,1)):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links
    b=next(x for x in n if x.type=='BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    tc=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=stretch
    t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=10; t.inputs['Roughness'].default_value=.65
    r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.35; r.color_ramp.elements[1].position=.68
    r.color_ramp.elements[0].color=(*c1,1); r.color_ramp.elements[1].color=(*c2,1)
    bu=n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=bump; bu.inputs['Distance'].default_value=.02
    l.new(tc.outputs['Object'],mp.inputs[0]); l.new(mp.outputs[0],t.inputs['Vector']); l.new(t.outputs[0],r.inputs[0]); l.new(r.outputs[0],b.inputs['Base Color'])
    l.new(t.outputs[0],bu.inputs['Height']); l.new(bu.outputs[0],b.inputs['Normal']); return m
earth=mat('earth',(.13,.07,.035),(.42,.26,.14),3,.95,0,.9)
sack=mat('sack',(.30,.22,.12),(.55,.43,.26),30,.95,0,.5)
wood=mat('wood',(.10,.035,.012),(.34,.14,.05),4,.42,0,.15,(1,9,9))
plank=mat('plank',(.13,.08,.045),(.38,.26,.15),4,.8,0,.5,(1,8,8))
steel=mat('steel',(.03,.03,.035),(.10,.10,.11),12,.32,.9,.05)
brass=mat('brass',(.55,.33,.08),(.8,.55,.2),5,.25,1,.03)
tin=mat('tin',(.30,.30,.29),(.62,.61,.57),7,.33,.95,.08)
tinr=mat('tinr',(.22,.09,.035),(.60,.55,.47),4,.45,.7,.15)
rope=mat('rope',(.45,.33,.17),(.75,.60,.38),60,.95,0,.6)
grass=mat('grass',(.10,.11,.03),(.35,.31,.10),2,.9,0,0)
wat=bpy.data.materials.new('w'); wat.use_nodes=True; b=next(x for x in wat.node_tree.nodes if x.type=='BSDF_PRINCIPLED')
b.inputs['Base Color'].default_value=(.45,.75,.9,1); b.inputs['Roughness'].default_value=.03; b.inputs['Transmission Weight'].default_value=.75; b.inputs['IOR'].default_value=1.33
def add(o,m,smooth=True,bev=0):
    o.data.materials.clear(); o.data.materials.append(m)
    if bev:
        q=o.modifiers.new('b','BEVEL'); q.width=bev; q.segments=3
    if smooth: 
        for p in o.data.polygons: p.use_smooth=True
    return o
def box(p,s,m,rot=(0,0,0),bev=.01):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p,rotation=rot); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); return add(o,m,False,bev)
def cyl(a,b,r,m,v=32,r2=None):
    a,b=Vector(a),Vector(b); d=b-a
    bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r,radius2=r if r2 is None else r2,depth=d.length,location=(a+b)/2,rotation=d.to_track_quat('Z','Y').to_euler()); o=bpy.context.object
    for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
    o.data.materials.append(m); return o
def curve(pts,r,m):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for q,p in zip(s.bezier_points,pts): q.co=p; q.handle_left_type=q.handle_right_type='AUTO'
    o=bpy.data.objects.new('c',c); S.collection.objects.link(o); c.materials.append(m); return o
def disp(o,st,sc,lv):
    q=o.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=lv
    t=bpy.data.textures.new('t','CLOUDS'); t.noise_scale=sc; t.noise_depth=4; d=o.modifiers.new('d','DISPLACE'); d.texture=t; d.strength=st; d.texture_coords='GLOBAL'
# sol du no man's land derrière le parapet (+Y) , tranchée devant (-Y)
bpy.ops.mesh.primitive_grid_add(x_subdivisions=120,y_subdivisions=120,size=30,location=(0,15.45,-.12)); o=add(bpy.context.object,earth); disp(o,.35,.9,1)
w=box((0,.55,-1.0),(8,.6,1.9),earth); disp(w,.16,.35,5)
# collines
for x,y,h in((-9,34,5),(3,40,7.5),(13,32,4.5),(-20,38,6)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=(x,y,-1),segments=64,ring_count=32); o=bpy.context.object; o.scale=(11,5,h); bpy.ops.object.transform_apply(scale=True); add(o,earth); disp(o,1.6,2.6,1)
# sacs de sable
def bag(x,y,z,rz=0,s=1):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=(random.uniform(-.06,.06),random.uniform(-.05,.05),rz)); o=bpy.context.object; o.scale=(.56*s,.30*s,.17*s); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); add(o,sack); q=o.modifiers.new('b','BEVEL'); q.width=.05; q.segments=2; disp(o,.05,.13,3)
for i in range(-4,5):
    bag(i*.52+random.uniform(-.02,.02),.42,.02,random.uniform(-.06,.06)); 
    if i not in(0,): bag(i*.52+.24,.47,.17,random.uniform(-.08,.08))
    if abs(i)>1: bag(i*.52,.5,.31,random.uniform(-.1,.1))
# fusil le long de Y (canon vers +Y)
gx=.02; z=.27
box((gx,-.42,z-.055),(.045,.36,.115),wood,(math.radians(8),0,0),.02)     # crosse
box((gx,-.18,z-.02),(.038,.18,.055),wood,(math.radians(14),0,0),.018)
box((gx,.32,z-.005),(.05,.95,.058),wood,bev=.02)                       # fût
cyl((gx,.1,z+.032),(gx,1.02,z+.032),.013,steel); cyl((gx,.80,z+.032),(gx,.83,z+.032),.021,brass); cyl((gx,.45,z+.02),(gx,.48,z+.02),.036,brass)
box((gx,-.02,z+.03),(.042,.26,.04),steel,bev=.012); box((gx,.02,z-.065),(.032,.11,.075),steel,bev=.006)
cyl((gx+.02,-.09,z+.035),(gx+.075,-.10,z+.012),.007,steel); bpy.ops.mesh.primitive_uv_sphere_add(radius=.016,location=(gx+.08,-.10,z+.008)); add(bpy.context.object,steel)
box((gx,.13,z+.062),(.018,.03,.035),steel,bev=.004); box((gx,.98,z+.055),(.008,.02,.03),steel,bev=.002)
curve([(gx,-.02,z-.05),(gx,-.05,z-.10),(gx,-.12,z-.10),(gx,-.15,z-.045)],.005,steel)
trig=(gx,-.085,z-.085); curve([(gx,-.075,z-.04),(gx,-.09,z-.06),trig],.005,steel)
# support planche + boîtes
box((gx-.03,-.12,z-.16),(.62,.10,.03),plank); 
for sx in(-.27,.21): box((gx+sx,-.10,-.45),(.05,.05,1.05),plank)
def can(x,y,zb,r,h,m,full):
    cyl((x,y,zb),(x,y,zb+h),r,m,48); o=bpy.context.object
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
    import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); top=max(bm.faces,key=lambda f:f.calc_center_median().z if len(f.verts)>4 else -9); bmesh.ops.delete(bm,geom=[top],context='FACES_ONLY'); bm.to_mesh(o.data); bm.free()
    q=o.modifiers.new('s','SOLIDIFY'); q.thickness=.004
    for k in(0,.33,.66,1):
        bpy.ops.mesh.primitive_torus_add(location=(x,y,zb+h*k),major_radius=r,minor_radius=.0045,major_segments=48); add(bpy.context.object,m)
    cyl((x,y,zb+h*full-.004),(x,y,zb+h*full),r-.005,wat,48)
cx=gx+.17; cy=-.30
box((cx+.02,cy+.06,-.055),(.26,.30,.025),plank)
can(cx,cy,-.04,.085,.20,tin,.85)                 # boîte du haut, pleine
can(cx,cy,-.55,.085,.18,tinr,.35)                # boîte du bas, se remplit
for sx in(-1,1): curve([(cx+sx*.085,cy,-.37),(cx+sx*.05,cy-.0,-.29),(cx,cy,-.235)],.0035,rope)
curve([(cx,cy,-.235),(cx-.10,cy-.02,-.10),(gx+.03,-.20,.10),trig],.0045,rope)
# goutte(s)
for k,zz in enumerate((-.095,-.17,-.30,-.42)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.0105 if k else .008,location=(cx,cy-.0,zz)); o=bpy.context.object; o.scale=(1,1,1.5); add(o,wat)
# herbes + piquets + barbelés
for i in range(420):
    x=random.uniform(-6,6); y=random.uniform(3,14); h=random.uniform(.10,.32)
    curve([(x,y,-.05),(x+random.uniform(-.05,.05),y,h*.6),(x+random.uniform(-.15,.15),y,h)],.006,grass)
pr=None
for i in range(-3,4):
    x=i*1.25; y=3.4+random.uniform(-.2,.2); cyl((x,y,-.2),(x+random.uniform(-.1,.1),y,.75),.035,plank,10)
    if pr is not None:
        for zz in(.25,.45,.65): curve([(pr[0],pr[1],zz),((pr[0]+x)/2,y,zz-.08),(x,y,zz)],.006,steel)
    pr=(x,y)
# lumière : fin d'après-midi clair
wd=bpy.data.worlds.new('w'); S.world=wd; wd.use_nodes=True; n=wd.node_tree.nodes; l=wd.node_tree.links
tc=n.new('ShaderNodeTexCoord'); sp=n.new('ShaderNodeSeparateXYZ'); r=n.new('ShaderNodeValToRGB'); l.new(tc.outputs['Generated'],sp.inputs[0]); l.new(sp.outputs['Z'],r.inputs[0])
e=r.color_ramp.elements; e[0].position=0; e[0].color=(1,.62,.33,1); e[1].position=.55; e[1].color=(.12,.32,.50,1); q=e.new(.16); q.color=(.62,.68,.66,1)
l.new(r.outputs[0],n['Background'].inputs[0]) if 'Background' in n else None; n['Background'].inputs[1].default_value=.85
def light(t,p,to,en,c,sz):
    d=bpy.data.lights.new('l',t); d.energy=en; d.color=c; 
    if t=='SUN': d.angle=sz
    else: d.size=sz
    o=bpy.data.objects.new('l',d); S.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(to)-Vector(p)).to_track_quat('-Z','Y').to_euler()
light('SUN',(-4,-3,4.2),(0,.3,0),4.2,(1,.80,.56),.03); light('AREA',(1.6,-1.8,.7),(.1,-.2,-.1),22,(.55,.80,1),1.2)
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); S.collection.objects.link(co); S.camera=co
co.location=(.82,-1.62,.34); tgt=Vector((.07,.05,-.17)); co.rotation_euler=(tgt-co.location).to_track_quat('-Z','Y').to_euler(); cam.lens=33; cam.sensor_fit='VERTICAL'; cam.sensor_height=36
cam.dof.use_dof=True; cam.dof.focus_distance=1.45; cam.dof.aperture_fstop=5
S.render.resolution_x=W; S.render.resolution_y=H; S.view_settings.view_transform='AgX'
try: S.view_settings.look='AgX - Medium High Contrast'
except Exception as ex: print(ex)
S.view_settings.exposure=.45
if eng=='CYCLES':
    import addon_utils; addon_utils.enable('cycles'); S.render.engine='CYCLES'; S.cycles.samples=SPP; S.cycles.use_denoising=True; S.cycles.max_bounces=5; S.render.use_persistent_data=True
else: S.render.engine='BLENDER_EEVEE'; S.eevee.taa_render_samples=SPP
S.render.filepath=out
for k in range(1):
    t=time.time(); bpy.ops.render.render(write_still=True); print('RENDER',eng,k,round(time.time()-t,1),flush=True)
