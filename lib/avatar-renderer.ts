import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import {
  AvatarConfig, skinTones, hairColors, shirtColors, trouserColors,
} from './custom-avatar'

const unitSphere = () => new THREE.SphereGeometry(1, 24, 20)
type Point = [number, number, number]

function material(color: string, roughness = .8) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness: 0 })
}

function model(config: AvatarConfig) {
  const person = new THREE.Group()
  const skin = material(skinTones[config.skin].color, .67)
  const hair = material(hairColors[config.hairColor].color, .73)
  const shirt = material(shirtColors[config.shirtColor].color, .89)
  const shirtShade = material(new THREE.Color(shirtColors[config.shirtColor].color).multiplyScalar(.76).getStyle(), .9)
  const pants = material(trouserColors[config.trouserColor].color, .88)
  const sole = material('#e4ded5', .88)
  const shoe = material('#f2eee7', .72)
  const shoeAccent = material('#6a8079', .78)
  const frames = material('#3d3b40', .42)
  const zip = material('#b6ae9c', .48)
  const body = [0.83, 1, 1.22, 1.14][config.body]
  const hip = [0.88, 1, 1.14, 1.29][config.body]
  const headWidth = [0.94, 1, 1.06, 1.00][config.body]
  const longSleeve = config.outfit !== 0

  const sphere = (pos: Point, scale: Point, mat: THREE.Material, rotation = 0) => {
    const mesh = new THREE.Mesh(unitSphere(), mat)
    mesh.position.set(...pos); mesh.scale.set(...scale); mesh.rotation.z = rotation
    person.add(mesh); return mesh
  }
  const box = (pos: Point, dimensions: Point, mat: THREE.Material, radius = .025) => {
    const mesh = new THREE.Mesh(new RoundedBoxGeometry(...dimensions, 3, radius), mat)
    mesh.position.set(...pos); person.add(mesh); return mesh
  }
  const capsule = (from: Point, to: Point, radius: number, mat: THREE.Material, depth = 1) => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to)
    const direction = b.clone().sub(a); const length = direction.length()
    const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(radius, Math.max(.001, length - 2 * radius), 5, 16), mat)
    mesh.position.copy(a.clone().add(b).multiplyScalar(.5))
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
    mesh.scale.z = depth; person.add(mesh); return mesh
  }
  const ring = (pos: Point, radius: number, thickness: number, mat: THREE.Material, rx = 0, sx = 1, sy = 1) => {
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, thickness, 8, 28), mat)
    mesh.position.set(...pos); mesh.rotation.x = rx; mesh.scale.set(sx, sy, 1)
    person.add(mesh); return mesh
  }

  // Smooth variable-radius loft along a curved 3D spine. Unlike separate
  // capsules this gives clothes and skin continuous surfaces through joints.
  const loft = (sections: [Point, number, number][], mat: THREE.Material) => {
    const shape = new THREE.CatmullRomCurve3(sections.map(([p])=>new THREE.Vector3(...p)), false, 'catmullrom', .40)
    const radii = new THREE.CatmullRomCurve3(sections.map(([,x,z],i)=>new THREE.Vector3(x,z,i)),false,'catmullrom',.4)
    const vertices:number[]=[], indices:number[]=[]
    const rows=56, sides=32
    for(let j=0;j<=rows;j++){
      const t=j/rows, center=shape.getPoint(t), direction=shape.getTangent(t)
      const horizontal=new THREE.Vector3().crossVectors(direction,new THREE.Vector3(0,0,1)).normalize()
      const depth=new THREE.Vector3().crossVectors(horizontal,direction).normalize()
      const r=radii.getPoint(t)
      for(let i=0;i<=sides;i++){
        const a=i/sides*Math.PI*2
        const q=center.clone().addScaledVector(horizontal,Math.cos(a)*Math.max(.001,r.x)).addScaledVector(depth,Math.sin(a)*Math.max(.001,r.y))
        vertices.push(...q.toArray())
      }
    }
    for(let j=0;j<rows;j++) for(let i=0;i<sides;i++){
      const a=j*(sides+1)+i,b=a+sides+1
      indices.push(a,b,a+1,a+1,b,b+1)
    }
    const geometry=new THREE.BufferGeometry()
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
    geometry.setIndex(indices);geometry.computeVertexNormals()
    // Outward winding on the curved spine.
    const mesh=new THREE.Mesh(geometry,mat);person.add(mesh);return mesh
  }

  // Soft volume at the hips, tapered casual trousers and moulded trainers.
  for (const side of [-1, 1]) {
    const x = side * .19 * hip
    const end = side * (.24 * hip + .055)
    const forward=side===1?.064:-.022
    loft([
      [[x,1.91,0],.015,.015], [[x,1.72,0],.23*hip,.27],
      [[side*.22*hip,1.45,.015],.202*hip,.212],
      [[side*.235*hip,.95,.04+forward],.183*hip,.187],
      [[end,.56,forward],.177*hip,.16], [[end,.29,forward],.151*hip,.135],
      [[end,.245,forward],.005,.005],
    ],pants)
    box([end,.096,.10+forward],[.48*hip**.38,.11,.65],sole,.052)
    box([end,.181,.13+forward],[.458*hip**.38,.185,.60],shoe,.089)
    sphere([end,.25,.02+forward],[.19*hip**.38,.10,.20],shoe)
    box([end,.185,-.148+forward],[.24*hip**.38,.08,.10],shoeAccent,.033)
    for(let i=0;i<3;i++) box([end,.31-i*.015,.048+i*.065+forward],[.17,.014,.024],sole,.007)
  }

  // Tailored torso profile, relaxed arms and understated clothes.
  const points = [[0,1.70],[.30*hip,1.70],[.44*hip,1.74],[.46*hip,1.86],[.40*body,2.10],[.47*body,2.40],[.51*body,2.66],[.44*body,2.79],[.27*body,2.86],[.16,2.87],[0,2.86]]
  const profile=new THREE.SplineCurve(points.map(([r,y])=>new THREE.Vector2(r,y))).getPoints(72)
  const torso = new THREE.Mesh(new THREE.LatheGeometry(profile, 48), shirt)
  torso.scale.z = .70; person.add(torso)
  capsule([0,2.78,0], [0,3.11,0], .163, skin)
  ring([0,2.865,0], .193, .027, shirtShade, Math.PI/2, 1,.76)
  for (const side of [-1,1]) {
    const shoulder:Point=[side*.37*body,2.72,0]
    const sleeve:Point=[side*(.52*body+.04),2.37,.025]
    const elbow:Point=[side*(.60*body+.035),2.16,side===1?.09:.03]
    const wrist:Point=[side*(.61*body+.015),1.82,side===1?.18:.085]
    const palm:Point=[wrist[0]-side*.012,1.70,wrist[2]+.018]
    if(longSleeve){
      loft([[shoulder,.025,.025],[[side*.45*body,2.65,0],.171,.158],[sleeve,.167,.155],[elbow,.145,.138],[[wrist[0],1.91,wrist[2]-.025],.123,.114],[wrist,.109,.101],[[wrist[0],1.79,wrist[2]],.008,.008]],shirt)
    }else{
      loft([[shoulder,.02,.02],[[side*.45*body,2.66,0],.174,.162],[sleeve,.159,.15],[[sleeve[0],2.32,sleeve[2]],.145,.135],[[sleeve[0],2.29,sleeve[2]],.003,.003]],shirt)
    }
    const first:Point=longSleeve?[wrist[0],1.89,wrist[2]-.014]:[sleeve[0],2.44,sleeve[2]]
    const sections:[Point,number,number][]=longSleeve?[[first,.082,.078]]:[[first,.112,.107],[elbow,.124,.113]]
    loft([...sections,[wrist,.085,.078],[palm,.106,.078],[[palm[0]-side*.025,1.61,palm[2]],.087,.064],[[palm[0]-side*.035,1.55,palm[2]],.008,.008]],skin)
    sphere([palm[0]-side*.074,1.70,palm[2]+.031],[.043,.071,.043],skin,-side*.26)
  }
  if (config.outfit === 1) {
    ring([0,1.79,0], .42*hip,.029,shirtShade,Math.PI/2,1,.63)
  } else if (config.outfit === 2) {
    // Hood rim, pouch and cuffs.
    sphere([0,2.73,-.21],[.30,.28,.187],shirtShade)
    sphere([0,2.70,-.265],[.27,.24,.14],shirt)
    box([0,1.97,.282],[.46*body,.22,.10],shirtShade,.08)
    for(const side of [-1,1]) capsule([side*.075,2.82,.20],[side*.11,2.49,.277],.010,sole)
  } else if (config.outfit === 3) {
    // Open jacket over a simple light shirt front.
    box([0,2.285,.29],[.31*body,.94,.048],sole,.014)
    for(const side of [-1,1]) {
      capsule([side*.18*body,2.78,.235],[side*.16*body,1.84,.285],.025,shirtShade)
      box([side*.31*body,2.2,.273],[.15,.05,.04],shirtShade,.012)
    }
    capsule([0,1.82,.32],[0,2.70,.32],.008,zip)
  }

  // Faceless collectable aesthetic shared with the catalogue.
  const cy = 3.40, hx = .393 * headWidth, hy = .472, hz = .347
  sphere([0,cy,0],[hx,hy,hz],skin)
  for(const side of [-1,1]) {
    sphere([side*(hx*.97),3.40,-.004],[.077,.138,.070],skin)
  }
  // A subtle nose keeps the silhouette human without inventing facial features.
  sphere([0,3.38,hz*.93],[.045,.062,.042],skin)
  // UV patches form hair and beard directly on the 3D head.
  const patch = (fn: (u: number, v: number) => Point, mat: THREE.Material, uSteps = 48, vSteps = 22) => {
    const vertices: number[] = [], indices: number[] = []
    for(let j=0;j<=vSteps;j++) for(let i=0;i<=uSteps;i++) vertices.push(...fn(i/uSteps,j/vSteps))
    for(let j=0;j<vSteps;j++) for(let i=0;i<uSteps;i++) {
      const a=j*(uSteps+1)+i, b=a+uSteps+1
      indices.push(a,b,a+1,a+1,b,b+1)
    }
    const geometry=new THREE.BufferGeometry()
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
    geometry.setIndex(indices); geometry.computeVertexNormals()
    const mesh=new THREE.Mesh(geometry,mat); person.add(mesh); return mesh
  }
  if (config.hair !== 0) {
    const length = [0,.024,.051,.045,.055,.055,.047][config.hair]
    // Hairline follows forehead, temples and nape rather than a floating hemisphere.
    const scalp = hair.clone(); scalp.side = THREE.DoubleSide
    patch((u,v)=>{
      const p=u*Math.PI*2, back=(1-Math.cos(p))/2
      const theta=(1.12+.91*back+.10*Math.abs(Math.sin(p))) * v
      const wave = 1 + .018*Math.sin(p*8)*Math.sin(theta)
      return [(hx+length)*Math.sin(theta)*Math.sin(p)*wave, cy+(hy+length)*Math.cos(theta), (hz+length)*Math.sin(theta)*Math.cos(p)*wave]
    },scalp)
    if(config.hair===1) {
      sphere([-.075,3.812,.035],[.29,.09,.24],hair,-.12)
    } else if(config.hair===2) {
      for(let j=0;j<4;j++){
        const strand=sphere([-.18+j*.10,3.79+j*.012,.09+j*.019],[.17,.097,.25],hair,-.33)
        strand.rotation.y=-.50
      }
      sphere([.16,3.73,.24],[.20,.085,.15],hair,.35)
    } else if(config.hair===3){
      for(let j=0;j<4;j++) for(let k=0;k<8;k++){
        const p=(k+j*.5)*Math.PI/4, theta=.25+j*.23
        sphere([(hx+.014)*Math.sin(theta)*Math.sin(p),cy+(hy+.017)*Math.cos(theta),(hz+.01)*Math.sin(theta)*Math.cos(p)],[.096,.079,.097],hair)
      }
    } else if(config.hair===4 || config.hair===5){
      const long = config.hair === 5
      sphere([0,long?3.22:3.40,-.20],[hx+.035,long?.57:.37,.24],hair)
      for(const side of [-1,1]){
        sphere([side*(hx*.78),long?3.22:3.49,-.035],[.135,long?.51:.245,.19],hair,side*.08)
        sphere([side*(hx*.85),3.65,.06],[.105,.205,.17],hair,side*.28)
        if(long) sphere([side*.30,2.98,-.06],[.14,.28,.15],hair,-side*.12)
      }
    } else if(config.hair===6) {
      sphere([0,3.88,-.20],[.235,.20,.22],hair)
      ring([0,3.79,-.19],.139,.022,shirtShade,Math.PI/2)
    }
  }
  if(config.beard===1 || config.beard===2 || config.beard===4){
    const beard = hair.clone(); beard.side=THREE.DoubleSide
    const span=config.beard===4?.46:1.16
    const thickness=config.beard===2?.032:.009
    patch((u,v)=>{
      const phi=(u-.5)*2*span
      const start=config.beard===2?1.66:config.beard===4?2.11:1.89
      const theta=start+(.94+ .12*Math.cos(phi)) * v
      return [(hx+thickness)*Math.sin(theta)*Math.sin(phi),cy+(hy+thickness)*Math.cos(theta)-.018,(hz+thickness)*Math.sin(theta)*Math.cos(phi)+.019]
    },beard,26,15)
  }
  if(config.beard===2 || config.beard===3 || config.beard===4){
    for(const side of [-1,1]) sphere([side*.065,3.28,.329],[.077,.029,.029],hair,side*.13)
  }
  if(config.glasses!==0){
    const radius=.125
    if(config.glasses===1){
      for(const side of [-1,1]) ring([side*.153,3.49,.309],radius,.016,frames,0,1,.89)
    } else {
      for(const side of [-1,1]){
        const group=new THREE.Mesh(new THREE.TorusGeometry(.12,.015,8,4),frames)
        group.position.set(side*.153,3.49,.309);group.rotation.z=Math.PI/4;group.scale.set(1.42,1.15,1);person.add(group)
      }
    }
    capsule([-.033,3.50,.328],[.033,3.50,.328],.014,frames)
    for(const side of [-1,1]) capsule([side*.279,3.50,.299],[side*(hx+.006),3.48,-.002],.015,frames)
  }

  return person
}

function disposeScene(scene: THREE.Scene) {
  const materials=new Set<THREE.Material>(), geometries=new Set<THREE.BufferGeometry>()
  scene.traverse(obj=>{
    if(obj instanceof THREE.Mesh){
      geometries.add(obj.geometry)
      for(const mat of Array.isArray(obj.material)?obj.material:[obj.material]) materials.add(mat)
    }
  })
  for(const geom of geometries) geom.dispose()
  for(const mat of materials) {
    if('map' in mat && mat.map instanceof THREE.Texture) mat.map.dispose()
    mat.dispose()
  }
}

// One renderer per open editor; rebuilding only when an option changes. No RAF loop.
export function createAvatarRenderer(canvas: HTMLCanvasElement) {
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
  renderer.setPixelRatio(1)
  renderer.outputColorSpace=THREE.SRGBColorSpace
  renderer.toneMapping=THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.24
  let scene: THREE.Scene | undefined
  function render(config: AvatarConfig, angle = -.16, size = 320) {
    if(scene) disposeScene(scene)
    scene=new THREE.Scene()
    renderer.setSize(size,size,false);renderer.setClearColor(0x000000,0)
    const camera=new THREE.OrthographicCamera(-2.28,2.28,2.28,-2.28,.1,30)
    camera.position.set(0,2.37,8);camera.lookAt(0,2.0,0)
    scene.add(new THREE.HemisphereLight('#fff4e7','#c2c1d1',2.25))
    const key=new THREE.DirectionalLight('#fff2de',2.8);key.position.set(-3.5,6,5);scene.add(key)
    const fill=new THREE.DirectionalLight('#e4efff',1.0);fill.position.set(4,3,4);scene.add(fill)
    const rim=new THREE.DirectionalLight('#fcf2dc',1.8);rim.position.set(1,4,-4);scene.add(rim)
    const figure=model(config);figure.rotation.y=angle;scene.add(figure)
    // A soft transparent contact shadow -- no page-colored background baked into the avatar.
    const shadow=document.createElement('canvas');shadow.width=64;shadow.height=64
    const ctx=shadow.getContext('2d')
    if(ctx) {
      const gradient=ctx.createRadialGradient(32,32,1,32,32,31)
      gradient.addColorStop(0,'rgba(39,33,31,.26)');gradient.addColorStop(1,'rgba(39,33,31,0)')
      ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64)
      const texture=new THREE.CanvasTexture(shadow)
      const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1.8,1.18),new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}))
      mesh.rotation.x=-Math.PI/2;mesh.position.y=.02;scene.add(mesh)
    }
    renderer.render(scene,camera)
  }
  function snapshot(config: AvatarConfig) {
    render(config,-.16,256)
    // WebP first; if the browser returns PNG, the same resolver supports it.
    return canvas.toDataURL('image/webp',.88)
  }
  function dispose(){ if(scene) disposeScene(scene); renderer.dispose() }
  return {render,snapshot,dispose}
}
