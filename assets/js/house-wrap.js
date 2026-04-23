// house-wrap.js — Section 4: Scroll-pinned 3D house wrapping

function initProduct3D() {
    const container = document.getElementById('three-container');
    if (!container) return;

    if (window.innerWidth <= 768) {
        const fb = document.getElementById('mobile-svg-fallback');
        if (fb) fb.classList.remove('hidden');
        return;
    }

    try {

    // SCENE
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0A0F1C);
    scene.fog = new THREE.FogExp2(0x0A0F1C, 0.012);

    const W = window.innerWidth, H = window.innerHeight;
    const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 500);
    camera.position.set(20, 8, 20);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // LIGHTING
    scene.add(new THREE.AmbientLight(0x8090b0, 0.4));

    const key = new THREE.DirectionalLight(0xdde4f0, 0.8);
    key.position.set(15, 20, 10);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -20; key.shadow.camera.right = 20;
    key.shadow.camera.top = 20; key.shadow.camera.bottom = -10;
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xa0b0d0, 0.25);
    fill.position.set(-12, 5, -8);
    scene.add(fill);

    const boxGlow = new THREE.PointLight(0xFF5B1F, 0, 15);
    boxGlow.position.set(7, 1.5, 7);
    scene.add(boxGlow);

    // GROUND
    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(80, 80),
        new THREE.MeshStandardMaterial({ color: 0x0D1220, roughness: 1 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // HOUSE
    const houseGroup = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0x1e2a42, roughness: 0.85, metalness: 0.05 });

    // Body
    const bodyGeo = new THREE.BoxGeometry(10, 6, 14);
    const body = new THREE.Mesh(bodyGeo, mat);
    body.position.y = 3; body.castShadow = true; body.receiveShadow = true;
    houseGroup.add(body);

    // Roof (4-sided pyramid — proven to work)
    const roofGeo = new THREE.ConeGeometry(9, 4, 4);
    const roof = new THREE.Mesh(roofGeo, mat);
    roof.position.y = 8; roof.rotation.y = Math.PI / 4; roof.castShadow = true;
    houseGroup.add(roof);

    // Chimney
    const chimGeo = new THREE.BoxGeometry(1.2, 3.5, 1.2);
    const chimney = new THREE.Mesh(chimGeo, mat);
    chimney.position.set(-2.5, 9, -4); chimney.castShadow = true;
    houseGroup.add(chimney);

    // Door
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x111828 });
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.15, 3.2, 2), darkMat);
    door.position.set(5.05, 1.6, 2);
    houseGroup.add(door);

    // Windows
    const winMat = new THREE.MeshStandardMaterial({ color: 0x0A0F1C, emissive: 0x1a2040, emissiveIntensity: 0.4 });
    const wg = new THREE.BoxGeometry(0.15, 1.8, 1.8);
    [-2, -5].forEach(z => {
        const w = new THREE.Mesh(wg, winMat);
        w.position.set(5.05, 3.8, z);
        houseGroup.add(w);
    });
    const swg = new THREE.BoxGeometry(1.8, 1.8, 0.15);
    [[-2, 7.05], [3, 7.05]].forEach(([x, z]) => {
        const w = new THREE.Mesh(swg, winMat);
        w.position.set(x, 3.8, z);
        houseGroup.add(w);
    });

    // PRODUCT BOX
    const productGroup = new THREE.Group();
    productGroup.position.set(7, 0, 7);

    const bxMat = new THREE.MeshStandardMaterial({ color: 0x9aa0b2, roughness: 0.65, metalness: 0.12 });
    const bxBase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1, 1.5), bxMat);
    bxBase.position.y = 0.5; bxBase.castShadow = true;
    productGroup.add(bxBase);

    const innerMat = new THREE.MeshStandardMaterial({ color: 0xFF5B1F, emissive: 0xFF5B1F, emissiveIntensity: 0 });
    const innerMesh = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 1.2), innerMat);
    innerMesh.position.y = 0.5;
    productGroup.add(innerMesh);

    const lidGeo = new THREE.BoxGeometry(1.5, 0.12, 1.5);
    lidGeo.translate(0, 0, -0.75);
    const lidMesh = new THREE.Mesh(lidGeo, bxMat);
    lidMesh.position.set(0, 1.06, 0.75); lidMesh.castShadow = true;
    productGroup.add(lidMesh);

    houseGroup.add(productGroup);
    scene.add(houseGroup);

    // MEMBRANE
    const membraneGroup = new THREE.Group();
    const mUni = {
        progress: { value: 0 },
        color: { value: new THREE.Color(0xFF5B1F) },
        origin: { value: new THREE.Vector3(7, 0.5, 7) },
        maxRadius: { value: 28 },
        time: { value: 0 }
    };
    const memMat = new THREE.ShaderMaterial({
        uniforms: mUni, transparent: true, side: THREE.DoubleSide, depthWrite: false,
        vertexShader: `
            varying vec3 vWP; varying vec3 vN;
            void main(){
                vec3 p = position + normal * 0.4;
                vec4 w = modelMatrix * vec4(p,1.0);
                vWP = w.xyz; vN = normalize(normalMatrix * normal);
                gl_Position = projectionMatrix * viewMatrix * w;
            }`,
        fragmentShader: `
            uniform float progress, maxRadius, time;
            uniform vec3 color, origin;
            varying vec3 vWP, vN;
            float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
            float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
                return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
                mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
            void main(){
                float d=distance(vWP,origin);
                float r=maxRadius*progress;
                float nv=n(vWP*1.2+time*.2)*.8;
                if(d-nv>r)discard;
                float edge=smoothstep(r,r-2.0,d-nv);
                vec3 vd=normalize(cameraPosition-vWP);
                float fr=pow(1.-max(dot(vd,vN),0.),2.5);
                vec3 c=mix(vec3(1.,.92,.75),color,edge);
                c=mix(c,vec3(.44,.81,.59),smoothstep(0.,r*.4,r-d)*step(.88,progress));
                float a=mix(.5,.88,1.-edge)+fr*.12;
                gl_FragColor=vec4(c,clamp(a,0.,.92));
            }`
    });

    const mB = new THREE.Mesh(bodyGeo, memMat); mB.position.y = 3; membraneGroup.add(mB);
    const mR = new THREE.Mesh(roofGeo, memMat); mR.position.y = 8; mR.rotation.y = Math.PI/4; membraneGroup.add(mR);
    const mC = new THREE.Mesh(chimGeo, memMat); mC.position.set(-2.5, 9, -4); membraneGroup.add(mC);
    houseGroup.add(membraneGroup);

    // STREAM PARTICLES
    const SC = 100;
    const sGeo = new THREE.BufferGeometry();
    const sP = new Float32Array(SC*3), sV = [], sL = new Float32Array(SC);
    function rS(i){ sP[i*3]=7+(Math.random()-.5)*.8; sP[i*3+1]=1.2+Math.random()*.4; sP[i*3+2]=7+(Math.random()-.5)*.8;
        sV[i]={x:(Math.random()-.5)*.18-.1,y:.06+Math.random()*.08,z:(Math.random()-.5)*.18-.1}; sL[i]=Math.random(); }
    for(let i=0;i<SC;i++) rS(i);
    sGeo.setAttribute('position', new THREE.BufferAttribute(sP, 3));
    const sM = new THREE.PointsMaterial({size:.14,color:0xFF8A3D,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
    scene.add(new THREE.Points(sGeo, sM));

    // EMBER PARTICLES
    const EC = 350;
    const eGeo = new THREE.BufferGeometry();
    const eP = new Float32Array(EC*3), eV = [];
    for(let i=0;i<EC;i++){
        eP[i*3]=25+Math.random()*30; eP[i*3+1]=Math.random()*14; eP[i*3+2]=(Math.random()-.5)*30;
        eV.push({x:-.15-Math.random()*.2, y:(Math.random()-.5)*.05, z:(Math.random()-.5)*.05});
    }
    eGeo.setAttribute('position', new THREE.BufferAttribute(eP, 3));
    const eM = new THREE.PointsMaterial({size:.22,color:0xFF6B2D,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
    scene.add(new THREE.Points(eGeo, eM));

    // RENDER LOOP
    const clock = new THREE.Clock();
    let dt = 0;
    const intv = 1/(navigator.hardwareConcurrency<4?30:60);

    function animate(){
        requestAnimationFrame(animate);
        dt += clock.getDelta();
        if(dt<intv) return;
        mUni.time.value = clock.getElapsedTime();

        if(sM.opacity>0){
            for(let i=0;i<SC;i++){sL[i]-=.012;sP[i*3]+=sV[i].x;sP[i*3+1]+=sV[i].y;sP[i*3+2]+=sV[i].z;if(sL[i]<=0)rS(i);}
            sGeo.attributes.position.needsUpdate=true;
        }
        if(eM.opacity>0){
            const ep=eGeo.attributes.position.array;
            for(let i=0;i<EC;i++){const x=i*3;ep[x]+=eV[i].x;ep[x+1]+=eV[i].y;ep[x+2]+=eV[i].z;
                if(ep[x]<-15){ep[x]=25+Math.random()*30;ep[x+1]=Math.random()*14;ep[x+2]=(Math.random()-.5)*30;}}
            eGeo.attributes.position.needsUpdate=true;
        }
        renderer.render(scene, camera);
        dt %= intv;
    }
    animate();

    // GSAP SCROLL — pin: true
    const s = { cx:20,cy:8,cz:20, lx:0,ly:3.5,lz:0, p:0,rot:0, eo:0,so:0,gi:0,ie:0 };

    function tick(){
        camera.position.set(s.cx,s.cy,s.cz);
        camera.lookAt(s.lx,s.ly,s.lz);
        mUni.progress.value = s.p;
        houseGroup.rotation.y = s.rot;
        eM.opacity=s.eo; sM.opacity=s.so;
        boxGlow.intensity=s.gi; innerMat.emissiveIntensity=s.ie;
        productGroup.getWorldPosition(mUni.origin.value);
        productGroup.getWorldPosition(boxGlow.position); boxGlow.position.y+=1.5;
        const lo=Math.min(s.p*8,1);
        lidMesh.rotation.x=-(1-Math.pow(1-lo,3))*Math.PI*.65;
    }

    const tl = gsap.timeline({
        scrollTrigger:{
            trigger:".section-product-3d",
            start:"top top",
            end:"+=5000",
            pin:true,
            scrub:2,
            anticipatePin:1,
            onUpdate:tick
        }
    });

    // 0-12: Bare house, orbit in
    tl.to(s,{cx:14,cy:5,cz:16,rot:-.08,duration:12,ease:"none"},0);
    tl.fromTo('.product-title-overlay',{opacity:0,y:30},{opacity:1,y:0,duration:5},2);
    tl.to('.product-title-overlay',{opacity:0,duration:3},10);

    // 12-18: Box opens
    tl.to(s,{p:.02,gi:5,ie:3,so:.9,duration:6,ease:"power2.in"},12);

    // 18-35: Roof
    tl.to(s,{p:.28,cx:12,cy:6,cz:13,rot:-.2,gi:3,duration:17,ease:"none"},18);
    tl.fromTo('.callout-1',{opacity:0,x:50},{opacity:1,x:0,duration:5},20);
    tl.to('.callout-1',{opacity:0,x:-30,duration:3},33);

    // 35-52: Walls
    tl.to(s,{p:.58,so:.4,cx:8,cy:5,cz:15,rot:-.38,gi:1.5,duration:17,ease:"none"},35);
    tl.fromTo('.callout-2',{opacity:0,x:50},{opacity:1,x:0,duration:5},37);
    tl.to('.callout-2',{opacity:0,x:-30,duration:3},50);

    // 52-65: Full wrap
    tl.to(s,{p:1,so:0,ie:.1,gi:.2,cx:10,cy:5,cz:17,rot:-.52,duration:13,ease:"none"},52);
    tl.fromTo('.callout-3',{opacity:0,x:50},{opacity:1,x:0,duration:5},54);
    tl.to('.callout-3',{opacity:0,x:-30,duration:3},63);

    // 65-88: EMBER STORM
    tl.to(s,{eo:1,cx:15,cy:7,cz:19,rot:-.65,duration:23,ease:"none"},65);
    tl.fromTo('.callout-4',{opacity:0,x:50},{opacity:1,x:0,duration:5},68);
    tl.to('.callout-4',{opacity:0,x:-30,duration:3},83);

    // 88-100: Pull back + final
    tl.to(s,{cx:20,cy:9,cz:22,rot:-.72,duration:12,ease:"none"},88);
    tl.fromTo('.product-final-overlay',{opacity:0,scale:.95},{opacity:1,scale:1,duration:8},90);

    // Resize
    window.addEventListener('resize',()=>{
        if(window.innerWidth>768){
            camera.aspect=window.innerWidth/window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth,window.innerHeight);
        }
    });
    tick();

    } catch(err) {
        console.error('house-wrap init failed:', err);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    setTimeout(() => {
        if (typeof gsap !== 'undefined' && typeof THREE !== 'undefined') {
            initProduct3D();
        }
    }, 300);
});
