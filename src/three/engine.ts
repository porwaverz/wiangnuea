import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  GraphicsQuality,
  HeldItemVisual,
  HouseClaimInfo,
  OriginId,
  RemoteAvatarAction,
  RemoteAvatarState,
  VehicleId,
  WardrobeSelection,
  WeatherType,
  ZoneId,
} from '../game/types';
import { TRAIN_STATIONS, VEHICLES, ZONES } from '../game/worldData';
import { computeGhostAlert, getTimePhase, selectBestInteractableTarget } from '../game/rules';
import { buildAirportRunwayAndPlane, buildHomestayVerandaStage, buildRideableBicycleMesh } from './interiorBuildings';
import {
  animateChubbyRig,
  animateCrouchRig,
  animateDanceRig,
  animateJumpRig,
  animatePickFlowerRig,
  animateSeatedRig,
  animateStumbleRig,
  animateSwimmingRig,
  buildChubbyCharacter,
  buildPetDog,
  buildSpeakingRingMesh,
  ChubbyRig,
  disposeObject3D,
  DogRig,
  updateRigHeldItem,
} from './characterBuilder';
import { createThaiSignTexture } from './interiorBuildings';
import { createProceduralTextures, ProceduralTextureSet } from './textures';
import { lannaAudio } from '../audio/lannaSynth';
import { southernVoice } from '../audio/southernVoice';
import { getProcessedSignatureSync, loadProcessedSignature } from '../utils/signature';
import { buildVehicleRig, VehicleRig } from './vehicleBuilder';
import {
  buildTitleCoverDiorama,
  buildZoneWorld,
  BuiltZoneWorld,
  InteractableTarget,
} from './zoneBuilders';

export interface ProjectedLabel {
  id: string;
  text: string;
  subText?: string;
  x: number;
  y: number;
  kind: 'npc' | 'stall' | 'peer' | 'ghost' | 'interact' | 'dog' | 'player' | 'house';
  chatMsg?: string;
}

export interface EngineCallbacks {
  onNearbyTargetChange: (target: InteractableTarget | null) => void;
  onTriggerInteract: (target: InteractableTarget) => void;
  onGhostAlert: (alert: number, caught: boolean, warningTh: string | null) => void;
  onLabelsUpdate: (labels: ProjectedLabel[]) => void;
  onPlayerMoveSync: (x: number, y: number, z: number, rotY: number) => void;
  onSwimChange: (isSwimming: boolean) => void;
  onSitChange?: (sitting: boolean) => void;
}

const _vec3 = new THREE.Vector3();
const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();
const _skyCol = new THREE.Color();
const _sunsetCol = new THREE.Color();
const _nightCol = new THREE.Color();
const _rainTint = new THREE.Color();
const _mistTint = new THREE.Color(0xe2e8f0);

export class LannaThreeEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private textures: ProceduralTextureSet;

  private sunLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private celestialGroup: THREE.Group;
  private sunDisc: THREE.Group;
  private moonDisc: THREE.Group;
  private starPoints: THREE.Points;
  private rainPoints: THREE.Points;
  private splashPoints: THREE.Points;
  private swimSplashPoints: THREE.Points;
  private questArrowGroup: THREE.Group;
  private questBeaconGroup: THREE.Group;
  private interactHighlightGroup: THREE.Group;
  private stickyNearbyTarget: InteractableTarget | null = null;
  private questGuideTarget: { x: number; z: number } | null = null;
  private fairRide: { kind: 'ferris' | 'carousel'; elapsed: number; duration: number; companionName: string } | null = null;
  private trainCabinGroup: THREE.Group | null = null;
  private trainSceneryGroup: THREE.Group | null = null;
  private trainRideActive = false;
  private trainRideElapsed = 0;
  private trainRideDuration = 4.6;
  private trainRideOnArrive: (() => void) | null = null;

  private world: BuiltZoneWorld | null = null;
  private playerRig: ChubbyRig;
  private dogRig: DogRig;
  private vehicleRig: VehicleRig | null = null;
  private activeVehicleId: VehicleId | null = null;
  private mountedVehicle = false;
  private engineStarted = false;
  private headlightsOn = true;
  private isSwimming = false;
  private isSitting = false;
  private seatPos = new THREE.Vector3();
  private seatRotY = 0;
  private creatorStageGroup: THREE.Group | null = null;
  private creatorFoliage: THREE.Object3D[] = [];
  private creatorPlane: THREE.Group | null = null;
  private creatorBeacons: THREE.Mesh[] = [];
  private skyPlane: THREE.Group;
  private skyPlaneBeacons: THREE.Mesh[] = [];
  private houseClaims: Record<string, HouseClaimInfo> = {};
  private foundLostCamera = false;
  private caveHerbCollected = false;
  private driveControls = { forward: false, back: false, left: false, right: false };

  // v10 Action & Physics State
  private isDancing = false;
  private isCrouchingToggle = false;
  private jumpHeight = 0;
  private jumpVelY = 0;
  private pickFlowerAnim = 0;
  private stumbleAnim = 0;
  private lastCamManualMs = 0;
  private localSpeaking = false;
  private localSpeakingRing: THREE.Group;
  private swimRippleGroup: THREE.Group;
  private swimRippleOuter: THREE.Mesh;
  private swimRippleInner: THREE.Mesh;

  private peerRigs = new Map<
    string,
    {
      rig: ChubbyRig;
      dog: DogRig;
      dogPos: THREE.Vector3;
      targetPos: THREE.Vector3;
      targetRotY: number;
      name: string;
      dogName?: string;
      chatMsg?: string;
      action?: RemoteAvatarAction;
      isSpeaking?: boolean;
      speakingRing: THREE.Group;
    }
  >();

  private mode: 'title' | 'creator' | 'playing' = 'title';
  private creatorYaw = 0.28;
  private playerName = 'อ้ายอุ่น';
  private dogName = 'เจ้าปุยฝ้าย';
  private dogNearGhost = false;
  private dogNearInteract = false;
  private currentZone: ZoneId = 'village';
  private currentOrigin: OriginId = 'china';
  private placedTrophies: string[] = [];
  private weather: WeatherType = 'clear';
  private gameMinutes = 16 * 60 + 45;
  private incenseLit = false;

  // Player kinematics
  private playerPos = new THREE.Vector3(0, 0, 12);
  private playerRotY = Math.PI;
  private walkDist = 0;
  private dogPos = new THREE.Vector3(1.5, 0, 13);
  private dogRotY = Math.PI;
  private lastFloorY = 0;

  // Camera orbit (360° yaw + ultra-wide pitch!)
  private camYaw = 0;
  private camPitch = 0.42; // 0.12 (low ground) .. 1.48 (bird's-eye top-down!)
  private camDist = 11.5;
  private camLookTarget = new THREE.Vector3(0, 1.5, 12);
  private camCurrentPos = new THREE.Vector3(0, 6, 23);

  // Inputs
  private keys = new Set<string>();
  private joystickVec = new THREE.Vector2(0, 0);
  private activeCamPointerId: number | null = null;
  private pointerDown = false;
  private downX = 0;
  private downY = 0;
  private lastX = 0;
  private lastY = 0;
  private pinchDist = 0;

  private lastTickMs = performance.now();
  private elapsedTime = 0;
  private frameId = 0;
  private destroyed = false;
  private hudSyncTimer = 0;
  private mpSyncTimer = 0;
  private ridingBicycle = false;
  private bicycleMesh: THREE.Group | null = null;
  private ghostSyncTimer = 0;
  private lightningTimer = 5.5;
  private lightningFlash = 0;
  private graphicsQuality: GraphicsQuality = 'high';
  private cullTimer = 0;
  private cullableObjects: Array<{ obj: THREE.Object3D; x: number; z: number; baseVisible: boolean }> = [];
  private uncleChaiActor: { rig: ChubbyRig; targetZ: number; active: boolean } | null = null;
  private callbacks: EngineCallbacks;

  constructor(
    container: HTMLElement,
    initialWardrobe: WardrobeSelection,
    initialHeld: HeldItemVisual,
    callbacks: EngineCallbacks,
  ) {
    this.container = container;
    this.callbacks = callbacks;

    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.86;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf97316);
    this.scene.fog = new THREE.FogExp2(0xf97316, 0.01);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(
      55,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.15,
      260,
    );

    this.textures = createProceduralTextures(this.renderer.capabilities.getMaxAnisotropy());
    void loadProcessedSignature();

    // Rich balanced outdoor lighting (crisp natural day, dark atmospheric night lit by lamps)
    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x3f6240, 0.48);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff7e6, 1.05);
    this.sunLight.position.set(28, 36, 22);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    const d = 32;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);

    // 3D Celestial Rig: Visible Sun (day), Moon (night), and Twinkling Starfield!
    this.celestialGroup = new THREE.Group();
    this.sunDisc = new THREE.Group();
    const sunCore = new THREE.Mesh(
      new THREE.SphereGeometry(5.8, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, fog: false }),
    );
    const sunHalo = new THREE.Mesh(
      new THREE.SphereGeometry(9.6, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.32, fog: false, depthWrite: false }),
    );
    this.sunDisc.add(sunCore, sunHalo);

    this.moonDisc = new THREE.Group();
    const moonCore = new THREE.Mesh(
      new THREE.SphereGeometry(4.8, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc, fog: false }),
    );
    const moonHalo = new THREE.Mesh(
      new THREE.SphereGeometry(8.2, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.28, fog: false, depthWrite: false }),
    );
    this.moonDisc.add(moonCore, moonHalo);

    const starCount = this.isSoftwareGl ? 140 : 340;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44 + 0.06;
      const r = 148 + Math.random() * 18;
      starPos[i * 3] = Math.cos(theta) * Math.cos(phi) * r;
      starPos[i * 3 + 1] = Math.sin(phi) * r;
      starPos[i * 3 + 2] = Math.sin(theta) * Math.cos(phi) * r;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.starPoints = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xfefce8, size: 1.45, transparent: true, opacity: 0, fog: false, depthWrite: false }),
    );
    this.celestialGroup.add(this.sunDisc, this.moonDisc, this.starPoints);
    this.scene.add(this.celestialGroup);

    // Persistent lightweight 3D Lanna sky airplane (visible in live title cover & gameplay sky!)
    const skyAirport = buildAirportRunwayAndPlane();
    this.skyPlane = skyAirport.plane;
    this.skyPlane.scale.setScalar(1.35);
    // Keep only the aircraft's own wingtip beacons
    this.skyPlaneBeacons = skyAirport.beacons.filter((b) => b.parent === this.skyPlane);
    this.skyPlane.parent?.remove(this.skyPlane);
    this.skyPlane.visible = true;
    this.scene.add(this.skyPlane);
    // Dispose unused tarmac strip from the probe group
    disposeObject3D(skyAirport.group);

    // Rain particle pool
    const rainCount = this.isSoftwareGl ? 220 : 650;
    const rainGeo = new THREE.BufferGeometry();
    const rainPos = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPos[i * 3] = (Math.random() - 0.5) * 60;
      rainPos[i * 3 + 1] = Math.random() * 25;
      rainPos[i * 3 + 2] = (Math.random() - 0.5) * 60;
    }
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    this.rainPoints = new THREE.Points(
      rainGeo,
      new THREE.PointsMaterial({ color: 0xe0f2fe, size: 0.22, transparent: true, opacity: 0.75 }),
    );
    this.rainPoints.visible = false;
    this.scene.add(this.rainPoints);

    // Animated concentric water ripple rings around player when swimming
    this.swimRippleGroup = new THREE.Group();
    const rippleMatOuter = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const rippleMatInner = new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.swimRippleOuter = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.84, 24), rippleMatOuter);
    this.swimRippleOuter.rotation.x = -Math.PI / 2;
    this.swimRippleInner = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.48, 24), rippleMatInner);
    this.swimRippleInner.rotation.x = -Math.PI / 2;
    this.swimRippleGroup.add(this.swimRippleOuter, this.swimRippleInner);
    this.swimRippleGroup.visible = false;
    this.scene.add(this.swimRippleGroup);

    // Rain splash droplets bouncing near ground
    const splashCount = this.isSoftwareGl ? 70 : 180;
    const splashGeo = new THREE.BufferGeometry();
    const splashPos = new Float32Array(splashCount * 3);
    for (let i = 0; i < splashCount; i++) {
      splashPos[i * 3] = (Math.random() - 0.5) * 32;
      splashPos[i * 3 + 1] = Math.random() * 0.6;
      splashPos[i * 3 + 2] = (Math.random() - 0.5) * 32;
    }
    splashGeo.setAttribute('position', new THREE.BufferAttribute(splashPos, 3));
    this.splashPoints = new THREE.Points(
      splashGeo,
      new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.2, transparent: true, opacity: 0.75 }),
    );
    this.splashPoints.visible = false;
    this.scene.add(this.splashPoints);

    // Swimming cold-water splash particle pool around player
    const swimCount = 32;
    const swimGeo = new THREE.BufferGeometry();
    const swimPos = new Float32Array(swimCount * 3);
    for (let i = 0; i < swimCount; i++) {
      swimPos[i * 3] = (Math.random() - 0.5) * 1.4;
      swimPos[i * 3 + 1] = Math.random() * 0.45;
      swimPos[i * 3 + 2] = (Math.random() - 0.5) * 1.4;
    }
    swimGeo.setAttribute('position', new THREE.BufferAttribute(swimPos, 3));
    this.swimSplashPoints = new THREE.Points(
      swimGeo,
      new THREE.PointsMaterial({ color: 0xe0f2fe, size: 0.22, transparent: true, opacity: 0.85 }),
    );
    this.swimSplashPoints.visible = false;
    this.scene.add(this.swimSplashPoints);

    // 3D Toggleable Quest Waypoint Arrow (floating near Hero) & Golden Beacon Pillar (at Objective)
    this.questArrowGroup = new THREE.Group();
    const arrowCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.45, 8),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
    );
    arrowCone.rotation.x = Math.PI / 2;
    arrowCone.position.z = 0.28;
    const arrowShaft = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.08, 0.34),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b }),
    );
    this.questArrowGroup.add(arrowCone, arrowShaft);
    this.questArrowGroup.visible = false;
    this.scene.add(this.questArrowGroup);

    this.questBeaconGroup = new THREE.Group();
    const beaconRing = new THREE.Mesh(
      new THREE.RingGeometry(0.65, 0.95, 24),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.8 }),
    );
    beaconRing.rotation.x = -Math.PI / 2;
    beaconRing.position.y = 0.1;
    const beaconBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.55, 11, 14, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }),
    );
    beaconBeam.position.y = 5.6;
    const beaconDiamond = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshBasicMaterial({ color: 0xfef08a }),
    );
    beaconDiamond.position.y = 3.2;
    this.questBeaconGroup.add(beaconRing, beaconBeam, beaconDiamond);
    this.questBeaconGroup.visible = false;
    this.scene.add(this.questBeaconGroup);

    // Persistent Yellow Highlight Frame for active nearby interactable (keeps prompt & focus crystal clear!)
    this.interactHighlightGroup = new THREE.Group();
    const hlRing = new THREE.Mesh(
      new THREE.RingGeometry(0.95, 1.24, 28),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide, transparent: true, opacity: 0.92, depthWrite: false }),
    );
    hlRing.rotation.x = -Math.PI / 2;
    hlRing.position.y = 0.08;
    const hlOuter = new THREE.Mesh(
      new THREE.RingGeometry(1.38, 1.5, 4),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide, transparent: true, opacity: 0.78, depthWrite: false }),
    );
    hlOuter.rotation.x = -Math.PI / 2;
    hlOuter.rotation.z = Math.PI / 4;
    hlOuter.position.y = 0.1;
    const hlDiamond = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 }),
    );
    hlDiamond.position.y = 2.65;
    this.interactHighlightGroup.add(hlRing, hlOuter, hlDiamond);
    this.interactHighlightGroup.visible = false;
    this.scene.add(this.interactHighlightGroup);

    // Hero + Loyal Pet Dog + WebRTC Speaking Wave Ring
    this.playerRig = buildChubbyCharacter(initialWardrobe, initialHeld, this.textures.contactShadow);
    this.localSpeakingRing = buildSpeakingRingMesh();
    this.playerRig.root.add(this.localSpeakingRing);
    this.dogRig = buildPetDog(this.textures.contactShadow);
    this.scene.add(this.playerRig.root, this.dogRig.root);

    // Boot into Title Cover Diorama
    this.loadTitleStage();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.tick();
  }

  public loadTitleStage() {
    this.mode = 'title';
    this.clearWorld();
    this.world = buildTitleCoverDiorama(this.currentOrigin, this.textures, this.isSoftwareGl);
    this.scene.add(this.world.root);
    this.playerRig.root.position.set(5.4, 0, 5.4);
    this.playerRig.root.rotation.y = -0.25;
    this.dogRig.root.position.set(7.1, 0, 5.8);
    this.dogRig.root.rotation.y = -0.35;
    this.questArrowGroup.visible = false;
    this.questBeaconGroup.visible = false;
    this.skyPlane.visible = true;
    this.applyAtmosphere(17 * 60 + 25, 'clear'); // Crisp pastel sunset live cover!
  }

  public loadCreatorStage() {
    this.mode = 'creator';
    this.isSitting = false;
    this.isDancing = false;
    this.callbacks.onSitChange?.(false);
    this.clearWorld();
    const veranda = buildHomestayVerandaStage(this.textures);
    const airport = buildAirportRunwayAndPlane();
    veranda.group.add(airport.group);
    this.creatorStageGroup = veranda.group;
    this.creatorFoliage = veranda.foliage;
    this.creatorPlane = airport.plane;
    this.creatorBeacons = airport.beacons;
    this.skyPlane.visible = false;
    this.scene.add(this.creatorStageGroup);

    // Position Hero + Loyal Pet Dog right on the warm wooden Homestay veranda morning deck
    this.playerRig.root.position.set(0.0, 0.0, 0.45);
    this.playerRig.root.rotation.y = 0.22;
    this.dogRig.root.position.set(1.38, 0.0, 0.72);
    this.dogRig.root.rotation.y = -0.18;
    this.creatorYaw = 0.22;
    this.questArrowGroup.visible = false;
    this.questBeaconGroup.visible = false;
    this.applyAtmosphere(8 * 60 + 20, 'clear'); // Crisp morning check-in glow!
  }

  public triggerJump() {
    if (this.mode !== 'playing' || this.mountedVehicle || this.isSitting || this.fairRide) return;
    if (this.jumpHeight <= 0.05) {
      this.jumpVelY = 7.4;
      this.isDancing = false;
    }
  }

  public toggleCrouch(): boolean {
    this.isCrouchingToggle = !this.isCrouchingToggle;
    if (this.isCrouchingToggle) this.isDancing = false;
    return this.isCrouchingToggle;
  }

  public toggleDance(): boolean {
    if (this.mountedVehicle || this.isSitting || this.fairRide) return false;
    this.isDancing = !this.isDancing;
    if (this.isDancing) this.isCrouchingToggle = false;
    return this.isDancing;
  }

  public triggerPickFlowerAnim() {
    this.pickFlowerAnim = 0.55;
    this.isDancing = false;
  }

  public setLocalSpeaking(speaking: boolean) {
    this.localSpeaking = speaking;
    this.localSpeakingRing.visible = speaking;
  }

  public getPlayerAction(): RemoteAvatarAction {
    if (this.mountedVehicle) return 'drive';
    if (this.isSitting) return 'sit';
    if (this.isDancing) return 'dance';
    if (this.jumpHeight > 0.1) return 'jump';
    if (this.isCrouchingToggle || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')) return 'crouch';
    const moving =
      this.keys.has('KeyW') ||
      this.keys.has('KeyA') ||
      this.keys.has('KeyS') ||
      this.keys.has('KeyD') ||
      this.keys.has('ArrowUp') ||
      this.keys.has('ArrowDown') ||
      this.keys.has('ArrowLeft') ||
      this.keys.has('ArrowRight') ||
      Math.hypot(this.joystickVec.x, this.joystickVec.y) > 0.08;
    return moving ? 'walk' : 'idle';
  }

  /** Safely exit vehicle placing player beside the car door with zero stuck collision */
  public exitVehicleSafely() {
    if (!this.mountedVehicle) return;
    const doorOffsetX = Math.cos(this.playerRotY) * 1.65;
    const doorOffsetZ = -Math.sin(this.playerRotY) * 1.65;
    const [safeX, safeZ] = this.resolveCollisions(
      this.playerPos.x + doorOffsetX,
      this.playerPos.z + doorOffsetZ,
      0.52,
    );
    this.playerPos.x = safeX;
    this.playerPos.z = safeZ;
    this.playerPos.y = this.sampleWalkableHeight(safeX, safeZ);
    this.mountedVehicle = false;
    this.engineStarted = false;
    this.driveControls = { forward: false, back: false, left: false, right: false };
    lannaAudio.setEngineRunning(false, false, this.activeVehicleId);
    if (this.vehicleRig) {
      this.vehicleRig.root.visible = false;
      this.syncVehicleLights();
    }
  }

  public resetWorldState() {
    this.isDancing = false;
    this.isCrouchingToggle = false;
    this.isSitting = false;
    this.mountedVehicle = false;
    this.engineStarted = false;
    this.ridingBicycle = false;
    this.jumpHeight = 0;
    this.jumpVelY = 0;
    this.pickFlowerAnim = 0;
    this.stumbleAnim = 0;
    this.fairRide = null;
    this.driveControls = { forward: false, back: false, left: false, right: false };
    if (this.bicycleMesh) this.bicycleMesh.visible = false;
    if (this.vehicleRig) this.vehicleRig.root.visible = false;
    lannaAudio.setEngineRunning(false, false, this.activeVehicleId);
  }

  public setPlayerName(name: string) {
    this.playerName = name.trim() || 'อ้ายอุ่น';
  }

  public setDogName(name: string) {
    this.dogName = name.trim() || 'เจ้าปุยฝ้าย';
  }

  public setVehicleState(activeVehicleId: VehicleId | null, mounted: boolean, headlightsOn: boolean, engineStarted = this.engineStarted) {
    this.headlightsOn = headlightsOn;
    if (activeVehicleId !== this.activeVehicleId) {
      this.activeVehicleId = activeVehicleId;
      if (this.vehicleRig) {
        const shared = new Set<THREE.Texture>(Object.values(this.textures));
        this.scene.remove(this.vehicleRig.root);
        disposeObject3D(this.vehicleRig.root, shared);
        this.vehicleRig = null;
      }
      if (activeVehicleId) {
        this.vehicleRig = buildVehicleRig(activeVehicleId, this.isSoftwareGl);
        this.scene.add(this.vehicleRig.root);
      }
    }
    this.mountedVehicle = Boolean(mounted && this.vehicleRig);
    this.engineStarted = this.mountedVehicle ? Boolean(engineStarted) : false;
    if (!this.mountedVehicle) {
      lannaAudio.setEngineRunning(false, false, this.activeVehicleId);
    }
    if (this.vehicleRig) {
      this.vehicleRig.root.visible = this.mode === 'playing' && this.mountedVehicle;
      this.syncVehicleLights();
    }
  }

  public setEngineStarted(started: boolean) {
    this.engineStarted = Boolean(started && this.mountedVehicle);
    lannaAudio.setEngineRunning(this.mode === 'playing' && this.engineStarted, false, this.activeVehicleId);
  }

  public setDriveControls(patch: Partial<{ forward: boolean; back: boolean; left: boolean; right: boolean }>) {
    this.driveControls = { ...this.driveControls, ...patch };
  }

  private syncVehicleLights() {
    if (!this.vehicleRig) return;
    const active = this.mountedVehicle && this.headlightsOn;
    if (this.vehicleRig.headlightLeft) this.vehicleRig.headlightLeft.intensity = active ? 4.2 : 0;
    if (this.vehicleRig.headlightRight) this.vehicleRig.headlightRight.intensity = active ? 2.4 : 0;
    this.vehicleRig.beamCones.forEach((c) => {
      c.visible = active;
    });
  }

  public toggleHouseDoor(): boolean {
    if (!this.world?.animatedProps.houseDoors) return true;
    const doors = this.world.animatedProps.houseDoors;
    doors.isOpen = !doors.isOpen;
    return doors.isOpen;
  }

  public setHouseClaims(claims: Record<string, HouseClaimInfo>) {
    this.houseClaims = claims;
    this.refreshClaimHouseSignboards();
  }

  private refreshClaimHouseSignboards() {
    if (!this.world) return;
    for (const entry of this.world.animatedProps.claimableHouses) {
      const claim = this.houseClaims[entry.houseId];
      const board = entry.group.getObjectByName('claimSignBoard') as THREE.Mesh | undefined;
      const mats = board?.material;
      if (!mats || !Array.isArray(mats)) continue;
      const title = claim ? `บ้านของ: ${claim.ownerName}` : `บ้าน${entry.floors === 2 ? ' ๒ ชั้น' : ' ๑ ชั้น'}ว่าง`;
      const sub = claim ? 'เจ้าของบ้านออนไลน์ • เวียงเหนือ' : 'กด [E] เพื่อจับจองเป็นเจ้าของบ้าน!';
      const newTex = createThaiSignTexture(title, sub, claim ? '#065f46' : '#78350f');
      [4, 5].forEach((idx) => {
        const mat = mats[idx] as THREE.MeshBasicMaterial | undefined;
        if (mat && mat.map) mat.map.dispose();
        if (mat) {
          mat.map = newTex;
          mat.needsUpdate = true;
        }
      });
    }
  }

  public setQuestCollectiblesState(foundLostCamera: boolean, caveHerbCollected: boolean) {
    this.foundLostCamera = foundLostCamera;
    this.caveHerbCollected = caveHerbCollected;
    if (this.world?.animatedProps.lostCameraMesh) {
      this.world.animatedProps.lostCameraMesh.visible = !foundLostCamera;
    }
    if (this.world?.animatedProps.caveHerbMesh) {
      this.world.animatedProps.caveHerbMesh.visible = !caveHerbCollected;
    }
  }

  public setDiscoveryState(foundHomestayItems: string[], mysteryCluesFound: string[]) {
    const hsSet = new Set(foundHomestayItems);
    const mtSet = new Set(mysteryCluesFound);
    const hsMap = this.world?.animatedProps.homestayLostMeshes;
    if (hsMap) {
      for (const [id, mesh] of Object.entries(hsMap)) {
        mesh.visible = !hsSet.has(id);
      }
    }
    const mtMap = this.world?.animatedProps.mysteryClueMeshes;
    if (mtMap) {
      for (const [id, mesh] of Object.entries(mtMap)) {
        mesh.visible = !mtSet.has(id);
      }
    }
  }

  public setQuestGuideTarget(target: { x: number; z: number } | null) {
    this.questGuideTarget = target;
    if (!target || this.mode !== 'playing') {
      this.questArrowGroup.visible = false;
      this.questBeaconGroup.visible = false;
      this.interactHighlightGroup.visible = false;
      this.stickyNearbyTarget = null;
    }
  }

  public enterZone(zoneId: ZoneId, origin: OriginId, placedTrophies: string[]) {
    this.mode = 'playing';
    this.currentZone = zoneId;
    this.currentOrigin = origin;
    this.placedTrophies = placedTrophies;
    this.clearWorld();

    this.world = buildZoneWorld(zoneId, origin, placedTrophies, this.textures, this.isSoftwareGl);
    this.scene.add(this.world.root);
    this.buildCullCache();
    this.refreshClaimHouseSignboards();
    this.setQuestCollectiblesState(this.foundLostCamera, this.caveHerbCollected);

    const cfg = ZONES[zoneId];
    const [sx, sz] = cfg.spawnPos;
    const sy = this.world.groundHeightAt(sx, sz);
    this.playerPos.set(sx, sy, sz);
    this.lastFloorY = sy;
    this.playerRotY = Math.PI;
    this.isSwimming = false;
    this.isSitting = false;
    this.callbacks.onSwimChange(false);
    this.callbacks.onSitChange?.(false);

    this.dogPos.set(sx + 1.6, sy, sz + 1.4);
    this.playerRig.root.position.copy(this.playerPos);
    this.dogRig.root.position.copy(this.dogPos);
    if (this.vehicleRig) {
      this.vehicleRig.root.visible = this.mountedVehicle;
      this.syncVehicleLights();
    }

    this.camYaw = 0;
    this.camPitch = 0.42;
    this.camDist = 11.5;
    this.camLookTarget.set(sx, sy + 1.4, sz);
    this.camCurrentPos.set(sx, sy + 5.5, sz + 11);

    this.hudSyncTimer = 0.2;
    this.cullTimer = 1.0;
    this.callbacks.onNearbyTargetChange(null);
    this.callbacks.onLabelsUpdate([]);

    this.applyAtmosphere(this.gameMinutes, this.weather);
  }

  public setGraphicsQuality(quality: GraphicsQuality) {
    this.graphicsQuality = quality;
    const isLow = quality === 'low';
    this.renderer.setPixelRatio(this.isSoftwareGl || isLow ? 1 : Math.min(window.devicePixelRatio, 2));
    const shadowsEnabled = !this.isSoftwareGl && !isLow;
    this.renderer.shadowMap.enabled = shadowsEnabled;
    this.sunLight.castShadow = shadowsEnabled;
    this.renderer.toneMappingExposure = 0.86;
    this.cullTimer = 1.0;
    if (this.world?.animatedProps.petals) {
      this.world.animatedProps.petals.visible = !isLow;
    }
    if (this.world?.animatedProps.emberPoints) {
      this.world.animatedProps.emberPoints.visible = !isLow;
    }
    if (this.world?.animatedProps.butterflies) {
      this.world.animatedProps.butterflies.forEach((b) => {
        b.group.visible = !isLow;
      });
    }
  }

  private buildCullCache() {
    this.cullableObjects = [];
    if (!this.world) return;
    const box = new THREE.Box3();
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    for (const child of this.world.root.children) {
      if (child.userData?.noCull) continue;
      if (child instanceof THREE.Light || child instanceof THREE.Points) continue;
      box.setFromObject(child);
      if (box.isEmpty()) continue;
      box.getSize(size);
      // Keep large terrain, sky domes, mountains, water planes, and road networks always visible
      if (Math.max(size.x, size.z) > 22) continue;
      box.getCenter(center);
      this.cullableObjects.push({
        obj: child,
        x: center.x,
        z: center.z,
        baseVisible: child.visible,
      });
    }
  }

  /** Spawns & animates ลุงชัย / เสี่ยชัย stepping outside his house door when knocked at night. */
  public summonUncleChaiOutside() {
    if (!this.world || this.currentZone !== 'village') return;
    if (!this.uncleChaiActor) {
      const rig = buildChubbyCharacter(
        {
          hairStyleId: 'hair_bob_cute',
          hairColor: '#374151',
          topId: 'top_lanna_silk',
          topColor: '#92400e',
          bottomId: 'bottom_chongkraben',
          bottomColor: '#1e293b',
          shoesAccId: 'acc_boots_silver',
          shoesAccColor: '#78350f',
          skinTone: '#d9a47a',
        },
        'none',
        this.textures.contactShadow,
      );
      const startY = this.world.groundHeightAt(36, 21.4);
      rig.root.position.set(36, startY, 21.4);
      this.scene.add(rig.root);
      this.uncleChaiActor = { rig, targetZ: 24.4, active: true };
    } else {
      this.uncleChaiActor.rig.root.visible = true;
      this.uncleChaiActor.rig.root.position.z = 21.4;
      this.uncleChaiActor.active = true;
    }
  }

  public sitOnSeat(x: number, y: number, z: number, rotY = 0) {
    this.isSitting = true;
    this.seatPos.set(x, y, z);
    this.seatRotY = rotY;
    this.playerPos.set(x, y, z);
    this.playerRotY = rotY;
    if (this.ridingBicycle) {
      this.ridingBicycle = false;
      if (this.bicycleMesh) this.bicycleMesh.visible = false;
    }
    this.callbacks.onSitChange?.(true);
  }

  public standUp() {
    if (!this.isSitting) return;
    this.isSitting = false;
    this.callbacks.onSitChange?.(false);
  }

  public startFairRide(kind: 'ferris' | 'carousel', companionName = 'เจ้าปุยฝ้าย', duration = 12) {
    this.isSitting = false;
    this.fairRide = { kind, elapsed: 0, duration, companionName };
  }

  public stopFairRide() {
    this.fairRide = null;
  }

  private clearWorld() {
    const shared = new Set<THREE.Texture>(Object.values(this.textures));
    this.cullableObjects = [];
    if (this.uncleChaiActor) {
      this.scene.remove(this.uncleChaiActor.rig.root);
      disposeObject3D(this.uncleChaiActor.rig.root, shared);
      this.uncleChaiActor = null;
    }
    if (this.world) {
      this.scene.remove(this.world.root);
      this.world.dispose();
      this.world = null;
    }
    if (this.creatorStageGroup) {
      this.scene.remove(this.creatorStageGroup);
      disposeObject3D(this.creatorStageGroup, shared);
      this.creatorStageGroup = null;
      this.creatorFoliage = [];
      this.creatorPlane = null;
      this.creatorBeacons = [];
    }
  }

  public setWardrobe(wardrobe: WardrobeSelection, held: HeldItemVisual) {
    const pos = this.playerRig.root.position.clone();
    const rot = this.playerRig.root.rotation.y;
    const shared = new Set<THREE.Texture>(Object.values(this.textures));
    this.scene.remove(this.playerRig.root);
    disposeObject3D(this.playerRig.root, shared);
    this.playerRig = buildChubbyCharacter(wardrobe, held, this.textures.contactShadow);
    this.localSpeakingRing = buildSpeakingRingMesh();
    this.localSpeakingRing.visible = this.localSpeaking;
    this.playerRig.root.add(this.localSpeakingRing);
    this.playerRig.root.position.copy(pos);
    this.playerRig.root.rotation.y = rot;
    this.scene.add(this.playerRig.root);
  }

  public setHeldVisual(held: HeldItemVisual) {
    updateRigHeldItem(this.playerRig, held);
  }

  public setAtmosphereState(gameMinutes: number, weather: WeatherType, incenseLit: boolean) {
    this.gameMinutes = gameMinutes;
    this.weather = weather;
    this.incenseLit = incenseLit;
    if (this.mode === 'playing') {
      this.applyAtmosphere(gameMinutes, weather);
    }
  }

  public refreshTrophies(origin: OriginId, placedTrophies: string[]) {
    this.currentOrigin = origin;
    this.placedTrophies = placedTrophies;
    if (this.mode === 'playing') {
      const savedPos = this.playerPos.clone();
      const savedRot = this.playerRotY;
      this.enterZone(this.currentZone, origin, placedTrophies);
      this.playerPos.copy(savedPos);
      this.playerRotY = savedRot;
      this.playerRig.root.position.copy(savedPos);
    }
  }

  public resetCamera() {
    this.camYaw = 0;
    this.camPitch = 0.42;
    this.camDist = 11.5;
  }

  public adjustZoom(delta: number) {
    this.camDist = THREE.MathUtils.clamp(this.camDist + delta, 4.5, 32);
  }

  public setJoystick(x: number, y: number) {
    this.joystickVec.set(x, y);
  }

  public syncRemotePeers(peers: RemoteAvatarState[]) {
    const activeIds = new Set<string>();
    for (const peer of peers) {
      if (peer.zone !== this.currentZone || this.mode !== 'playing') continue;
      activeIds.add(peer.id);
      let entry = this.peerRigs.get(peer.id);
      if (!entry) {
        const rig = buildChubbyCharacter(peer.wardrobe, peer.heldVisual, this.textures.contactShadow);
        rig.root.position.set(peer.x, peer.y, peer.z);
        const speakingRing = buildSpeakingRingMesh();
        speakingRing.visible = Boolean(peer.isSpeaking);
        rig.root.add(speakingRing);
        const dog = buildPetDog(this.textures.contactShadow);
        const dogPos = new THREE.Vector3(peer.x + 1.3, peer.y, peer.z + 1.1);
        dog.root.position.copy(dogPos);
        this.scene.add(rig.root, dog.root);
        entry = {
          rig,
          dog,
          dogPos,
          targetPos: new THREE.Vector3(peer.x, peer.y, peer.z),
          targetRotY: peer.rotY,
          name: peer.name,
          dogName: peer.dogName,
          chatMsg: peer.chatMsg,
          action: peer.action,
          isSpeaking: peer.isSpeaking,
          speakingRing,
        };
        this.peerRigs.set(peer.id, entry);
      } else {
        entry.targetPos.set(peer.x, peer.y, peer.z);
        entry.targetRotY = peer.rotY;
        entry.name = peer.name;
        entry.dogName = peer.dogName;
        entry.action = peer.action;
        entry.isSpeaking = peer.isSpeaking;
        entry.speakingRing.visible = Boolean(peer.isSpeaking);
        entry.chatMsg = peer.chatExpiry && peer.chatExpiry > Date.now() ? peer.chatMsg : undefined;
        updateRigHeldItem(entry.rig, peer.heldVisual);
      }
    }
    const shared = new Set<THREE.Texture>(Object.values(this.textures));
    for (const [id, entry] of this.peerRigs.entries()) {
      if (!activeIds.has(id)) {
        this.scene.remove(entry.rig.root, entry.dog.root);
        disposeObject3D(entry.rig.root, shared);
        disposeObject3D(entry.dog.root, shared);
        this.peerRigs.delete(id);
      }
    }
  }

  private applyAtmosphere(gameMinutes: number, weather: WeatherType) {
    const cfg = ZONES[this.currentZone];
    const tp = getTimePhase(gameMinutes);

    _skyCol.setHex(cfg.skyDayHex);
    _sunsetCol.setHex(cfg.skySunsetHex);
    _nightCol.setHex(cfg.skyNightHex);

    if (tp.sunsetBlend > 0) _skyCol.lerp(_sunsetCol, tp.sunsetBlend * 0.88);
    if (tp.nightBlend > 0) _skyCol.lerp(_nightCol, tp.nightBlend);

    if (weather === 'light_rain' || weather === 'heavy_rain') {
      _rainTint.setHex(weather === 'heavy_rain' ? 0x1e293b : 0x475569);
      _skyCol.lerp(_rainTint, tp.nightBlend > 0.5 ? 0.25 : 0.6);
    } else if (weather === 'misty') {
      _skyCol.lerp(_mistTint, tp.nightBlend > 0.5 ? 0.12 : 0.35);
    }

    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.copy(_skyCol);
    } else {
      this.scene.background = _skyCol.clone();
    }
    const fogMult =
      (weather === 'misty' ? 1.05 : weather === 'heavy_rain' ? 1.25 : 0.68) *
      (1 + tp.nightBlend * 0.22);
    if (this.scene.fog instanceof THREE.FogExp2) {
      this.scene.fog.color.copy(_skyCol);
      this.scene.fog.density = cfg.fogDensity * fogMult;
    } else {
      this.scene.fog = new THREE.FogExp2(_skyCol.getHex(), cfg.fogDensity * fogMult);
    }

    // Balanced natural day, rich golden sunset, and genuinely dark night lit vividly by lanterns/lamps
    const sunAngle = tp.sunElevation * Math.PI * 0.45;
    this.sunLight.position.set(Math.cos(sunAngle) * 32, Math.max(4, Math.sin(sunAngle) * 38), 22);
    this.sunLight.color.setHex(tp.sunsetBlend > 0.25 ? 0xfdba74 : tp.nightBlend > 0.55 ? 0x60a5fa : 0xfff7e6);
    const baseSun = weather === 'heavy_rain' ? 0.62 : tp.sunsetBlend > 0.35 ? 0.88 : 1.05;
    this.sunLight.intensity = THREE.MathUtils.lerp(baseSun, 0.14, tp.nightBlend);
    this.hemiLight.color.setHex(tp.sunsetBlend > 0.3 ? 0xfdba74 : tp.nightBlend > 0.55 ? 0x1e293b : 0xdbeafe);
    this.hemiLight.groundColor.setHex(tp.nightBlend > 0.45 ? 0x0f172a : tp.sunsetBlend > 0.25 ? 0x33412f : 0x365336);
    this.hemiLight.intensity = THREE.MathUtils.lerp(tp.sunsetBlend > 0.35 ? 0.36 : 0.48, 0.16, tp.nightBlend);
    this.scene.environmentIntensity = THREE.MathUtils.lerp(tp.sunsetBlend > 0.35 ? 0.32 : 0.42, 0.14, tp.nightBlend);

    // Position visible 3D Sun, Moon & Twinkling Stars in the sky dome
    const hourNorm = ((gameMinutes % 1440) + 1440) % 1440 / 60;
    const dayArc = THREE.MathUtils.clamp((hourNorm - 5.5) / 13.0, 0, 1) * Math.PI;
    this.sunDisc.visible = hourNorm >= 5.2 && hourNorm <= 19.0;
    this.sunDisc.position.set(
      Math.cos(dayArc) * 115,
      Math.max(8, Math.sin(dayArc) * 92),
      -96,
    );
    const nightHour = hourNorm >= 18 ? hourNorm - 18 : hourNorm + 6;
    const nightArc = THREE.MathUtils.clamp(nightHour / 12.0, 0, 1) * Math.PI;
    this.moonDisc.visible = hourNorm >= 17.5 || hourNorm <= 6.8;
    this.moonDisc.position.set(
      -Math.cos(nightArc) * 102,
      Math.max(18, Math.sin(nightArc) * 86),
      -92,
    );
    const starMat = this.starPoints.material as THREE.PointsMaterial;
    starMat.opacity = tp.nightBlend > 0.1 ? Math.min(1.0, tp.nightBlend * 1.25) : 0;
    this.starPoints.visible = starMat.opacity > 0.05;

    // Street Lamps & House Interior PointLights glow vividly against dark night skies (culled by distance)
    if (this.world?.animatedProps.houseLights) {
      const maxLightDistSq = (this.graphicsQuality === 'low' ? 36 : 58) ** 2;
      const lightStrength = Math.max(0.24, Math.max(tp.sunsetBlend * 1.65, tp.nightBlend * 2.85));
      for (const pl of this.world.animatedProps.houseLights) {
        const dx = pl.position.x - this.playerPos.x;
        const dz = pl.position.z - this.playerPos.z;
        const nearby = dx * dx + dz * dz <= maxLightDistSq;
        pl.visible = nearby;
        pl.intensity = nearby ? lightStrength : 0;
      }
    }

    const isRaining = weather === 'light_rain' || weather === 'heavy_rain';
    const indoors = this.isPointIndoors(this.playerPos.x, this.playerPos.z);
    this.rainPoints.visible = isRaining && !indoors && !this.trainRideActive;
    this.splashPoints.visible = isRaining && !indoors && !this.trainRideActive;

    if (this.world?.animatedProps.terrainMat) {
      this.world.animatedProps.terrainMat.roughness = isRaining ? 0.36 : 0.9;
      this.world.animatedProps.terrainMat.metalness = isRaining ? 0.16 : 0.0;
    }
    if (this.world?.animatedProps.fireflies) {
      const ffMat = this.world.animatedProps.fireflies.material as THREE.PointsMaterial;
      ffMat.opacity = tp.nightBlend > 0.25 || tp.sunsetBlend > 0.25 ? 0.94 : 0.2;
      this.world.animatedProps.fireflies.visible = !isRaining;
    }
    if (this.world?.animatedProps.barricadeGroup) {
      this.world.animatedProps.barricadeGroup.visible = weather === 'heavy_rain';
    }
    if (weather === 'heavy_rain' && this.lightningFlash > 0.01 && !indoors) {
      this.sunLight.intensity += this.lightningFlash * 3.2;
      this.sunLight.color.setHex(0xe0f2fe);
      this.hemiLight.intensity += this.lightningFlash * 1.2;
    }
  }

  private isPointIndoors(x: number, z: number): boolean {
    if (!this.world?.indoorRoofBounds) return false;
    for (const b of this.world.indoorRoofBounds) {
      if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) return true;
    }
    return false;
  }

  private resolveCollisions(x: number, z: number, radius = 0.55): [number, number] {
    let cx = THREE.MathUtils.clamp(x, -48, 48);
    let cz = THREE.MathUtils.clamp(z, -48, 48);
    if (!this.world?.colliders) return [cx, cz];
    for (let pass = 0; pass < 2; pass++) {
      for (const col of this.world.colliders) {
        const minX = col.x - col.rx - radius;
        const maxX = col.x + col.rx + radius;
        const minZ = col.z - col.rz - radius;
        const maxZ = col.z + col.rz + radius;
        if (cx > minX && cx < maxX && cz > minZ && cz < maxZ) {
          const pushL = cx - minX;
          const pushR = maxX - cx;
          const pushB = cz - minZ;
          const pushF = maxZ - cz;
          const m = Math.min(pushL, pushR, pushB, pushF);
          if (m === pushL) cx = minX;
          else if (m === pushR) cx = maxX;
          else if (m === pushB) cz = minZ;
          else cz = maxZ;
        }
      }
    }
    return [cx, cz];
  }

  /** Capture real WebGL screenshot formatted as a Lanna souvenir postcard PNG stamped with Wavedev.studio */
  public capturePhotoDataUrl(captionTh = 'ความทรงจำจากเวียงเหนือ'): string {
    return this.capturePhotoPackage(captionTh).dataUrl;
  }

  /** Capture real WebGL screenshot ensuring the creator signature is loaded before stamping */
  public async capturePhotoPackageAsync(captionTh = 'ความทรงจำจากเวียงเหนือ'): Promise<{ dataUrl: string; thumbUrl: string }> {
    await loadProcessedSignature();
    return this.capturePhotoPackage(captionTh);
  }

  public capturePhotoPackage(captionTh = 'ความทรงจำจากเวียงเหนือ'): { dataUrl: string; thumbUrl: string } {
    this.renderer.render(this.scene, this.camera);
    const glCanvas = this.renderer.domElement;
    const out = document.createElement('canvas');
    out.width = glCanvas.width;
    out.height = glCanvas.height;
    const ctx = out.getContext('2d');
    if (!ctx) {
      const raw = glCanvas.toDataURL('image/png');
      return { dataUrl: raw, thumbUrl: raw };
    }
    ctx.drawImage(glCanvas, 0, 0);

    // Subtle warm golden souvenir postcard border + bottom caption ribbon stamped "เวียงเหนือ • Wavedev.studio" + official creator signature
    const pad = Math.max(8, Math.floor(out.width * 0.012));
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.88)';
    ctx.lineWidth = Math.max(3, Math.floor(out.width * 0.005));
    ctx.strokeRect(pad, pad, out.width - pad * 2, out.height - pad * 2);

    const barH = Math.max(62, Math.floor(out.height * 0.125));
    const ribbonY = out.height - barH - pad;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.80)';
    ctx.fillRect(pad, ribbonY, out.width - pad * 2, barH);

    // Stamp creator's exact hand-drawn signature neatly in the bottom-right corner of the ribbon (always enabled!)
    const sig = getProcessedSignatureSync();
    let sigReserveRight = 0;
    if (sig && sig.lightCanvas) {
      const maxSigH = barH * 0.84;
      const maxSigW = out.width * 0.24;
      let sigW = maxSigH * sig.aspectRatio;
      let sigH = maxSigH;
      if (sigW > maxSigW) {
        sigW = maxSigW;
        sigH = sigW / sig.aspectRatio;
      }
      const sigX = out.width - pad - sigW - Math.max(12, out.width * 0.015);
      const sigY = ribbonY + (barH - sigH) / 2;
      ctx.save();
      ctx.globalAlpha = 0.88;
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = 4;
      ctx.drawImage(sig.lightCanvas, sigX, sigY, sigW, sigH);
      ctx.restore();
      sigReserveRight = sigW + Math.max(24, out.width * 0.03);
    }

    const zoneLabel = ZONES[this.currentZone]?.nameTh ?? 'เวียงเหนือ';
    const fullCaption = captionTh.includes(zoneLabel) ? captionTh : `${captionTh} • ${zoneLabel}`;
    const textLeft = pad + Math.max(16, Math.floor(out.width * 0.02));
    const textMaxW = Math.max(160, out.width - pad * 2 - textLeft - sigReserveRight);

    ctx.textAlign = sig ? 'left' : 'center';
    ctx.textBaseline = 'middle';
    const textX = sig ? textLeft : out.width / 2;

    ctx.fillStyle = '#fde68a';
    ctx.font = `bold ${Math.max(15, Math.floor(barH * 0.31))}px "Noto Sans Thai", "Sarabun", sans-serif`;
    ctx.fillText(`📸 ${fullCaption}`, textX, ribbonY + barH * 0.36, textMaxW);

    ctx.fillStyle = 'rgba(253, 230, 138, 0.86)';
    ctx.font = `600 ${Math.max(11, Math.floor(barH * 0.21))}px "Noto Sans Thai", sans-serif`;
    ctx.fillText('เวียงเหนือ • Wavedev.studio', textX, ribbonY + barH * 0.72, textMaxW);

    // Compact JPEG thumbnail for Passport stamp storage in localStorage
    const thumb = document.createElement('canvas');
    thumb.width = 240;
    thumb.height = 135;
    const tCtx = thumb.getContext('2d');
    if (tCtx) {
      tCtx.drawImage(out, 0, 0, 240, 135);
    }
    return {
      dataUrl: out.toDataURL('image/png'),
      thumbUrl: tCtx ? thumb.toDataURL('image/jpeg', 0.68) : '',
    };
  }

  /** Toggle riding a cute Homestay / Rental bicycle with pedaling & spinning-wheel animation */
  public setBicycleRiding(active: boolean, colorHex = '#0284c7') {
    this.ridingBicycle = active;
    if (active) {
      if (this.bicycleMesh) {
        this.scene.remove(this.bicycleMesh);
        this.bicycleMesh = null;
      }
      this.bicycleMesh = buildRideableBicycleMesh(colorHex);
      this.scene.add(this.bicycleMesh);
    } else if (this.bicycleMesh) {
      this.bicycleMesh.visible = false;
    }
  }

  /** Unobstructed panoramic scenic approach framing the destination station & Thai sign */
  public startTrainCabinRide(onArrive: () => void, targetZone: ZoneId = 'village') {
    this.endTrainCabinRide(false);
    this.trainRideActive = true;
    this.trainRideElapsed = 0;
    this.trainRideDuration = 4.2;
    this.trainRideOnArrive = onArrive;
    this.rainPoints.visible = false;
    this.splashPoints.visible = false;

    const stInfo = TRAIN_STATIONS[targetZone] ?? TRAIN_STATIONS.village;

    // Minimal low open railcar terrace at bottom edge so horizon & station stay 100% clear
    const railcar = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ map: this.textures.teakWood, color: 0x7c4728, roughness: 0.72 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.35, metalness: 0.65 });
    const rail = new THREE.Mesh(new THREE.BoxGeometry(14, 0.12, 0.18), brassMat);
    rail.position.set(0, -1.65, -2.6);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(14, 0.35, 0.6), woodMat);
    sill.position.set(0, -2.1, -2.7);
    railcar.add(rail, sill);
    railcar.position.set(0, 140, 0);

    // Wide unobstructed panoramic valley, golden track, rolling hills & destination station building
    const scenery = new THREE.Group();
    scenery.position.set(0, 138.0, -24);
    const meadow = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 68),
      new THREE.MeshStandardMaterial({ color: 0x4b9358, roughness: 0.92 }),
    );
    meadow.rotation.x = -Math.PI / 2;
    meadow.position.y = -1.6;
    scenery.add(meadow);

    // Winding iron railway track pointing directly toward destination station
    const ballast = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 62),
      new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.9 }),
    );
    ballast.rotation.x = -Math.PI / 2;
    ballast.position.set(0, -1.52, -2);
    const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.3 });
    [-0.75, 0.75].forEach((rx) => {
      const rBar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 62), railMat);
      rBar.position.set(rx, -1.46, -2);
      scenery.add(rBar);
    });
    scenery.add(ballast);

    const mtnMat = new THREE.MeshStandardMaterial({ color: 0x2f684e, roughness: 0.92 });
    const farMtnMat = new THREE.MeshStandardMaterial({ color: 0x3b7268, roughness: 0.95 });
    const pineMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.85 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });

    for (let i = 0; i < 12; i++) {
      const px = -55 + i * 10.2;
      const peak = new THREE.Mesh(new THREE.ConeGeometry(12, 13 + (i % 3) * 4, 6), i % 2 === 0 ? mtnMat : farMtnMat);
      peak.position.set(px, 4.4, -30 - (i % 2) * 8);
      scenery.add(peak);

      // Keep foreground side trees clear of the center sightline!
      if (Math.abs(px) > 10) {
        const tx = px * 0.65;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.8, 6), trunkMat);
        trunk.position.set(tx, -0.7, -8 + (i % 3) * 4);
        const foliage = new THREE.Mesh(new THREE.ConeGeometry(1.3, 3.4, 6), pineMat);
        foliage.position.set(tx, 1.4, -8 + (i % 3) * 4);
        scenery.add(trunk, foliage);
      }
    }

    // Destination station building + clear Thai name signboard straight ahead
    const destGroup = new THREE.Group();
    destGroup.position.set(0, -1.6, -18);
    const plat = new THREE.Mesh(
      new THREE.BoxGeometry(11.5, 0.45, 5.2),
      new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.8 }),
    );
    plat.position.y = 0.22;
    const hall = new THREE.Mesh(
      new THREE.BoxGeometry(8.4, 3.2, 3.8),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72 }),
    );
    hall.position.set(0, 2.0, -0.4);
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(6.4, 2.3, 4),
      new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.75 }),
    );
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.25, 1, 0.72);
    roof.position.set(0, 4.7, -0.4);

    const signTex = createThaiSignTexture(stInfo.stationNameTh, stInfo.shortNameTh, stInfo.lineColorHex);
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 1.55, 0.22),
      new THREE.MeshBasicMaterial({ map: signTex }),
    );
    signBoard.position.set(0, 3.65, 1.75);
    const glow = new THREE.PointLight(0xfde68a, 1.8, 16);
    glow.position.set(0, 3.4, 3.2);
    destGroup.add(plat, hall, roof, signBoard, glow);
    scenery.add(destGroup);

    this.trainCabinGroup = railcar;
    this.trainSceneryGroup = scenery;
    this.scene.add(railcar, scenery);
  }

  public skipTrainCabinRide() {
    if (this.trainRideActive) {
      this.endTrainCabinRide(true);
    }
  }

  private endTrainCabinRide(invokeCallback: boolean) {
    this.trainRideActive = false;
    const shared = new Set<THREE.Texture>(Object.values(this.textures));
    if (this.trainCabinGroup) {
      this.scene.remove(this.trainCabinGroup);
      disposeObject3D(this.trainCabinGroup, shared);
      this.trainCabinGroup = null;
    }
    if (this.trainSceneryGroup) {
      this.scene.remove(this.trainSceneryGroup);
      disposeObject3D(this.trainSceneryGroup, shared);
      this.trainSceneryGroup = null;
    }
    const cb = this.trainRideOnArrive;
    this.trainRideOnArrive = null;
    if (invokeCallback && cb) cb();
  }

  private bindEvents() {
    const dom = this.renderer.domElement;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      this.keys.add(e.code);
      if (this.mode === 'playing') {
        if (e.code === 'Equal' || e.code === 'NumpadAdd') {
          this.adjustZoom(-2.0);
        } else if (e.code === 'Minus' || e.code === 'NumpadSubtract') {
          this.adjustZoom(2.0);
        } else if (e.code === 'KeyC') {
          this.toggleCrouch();
        } else if (e.code === 'Space') {
          this.triggerJump();
        } else if (e.code === 'KeyG') {
          this.toggleDance();
        } else if (e.code === 'KeyR') {
          this.resetCamera();
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => this.keys.delete(e.code);
    const onBlur = () => {
      this.keys.clear();
      this.pointerDown = false;
      this.activeCamPointerId = null;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (this.mode !== 'playing' && this.mode !== 'creator') return;
      if (this.activeCamPointerId !== null) return;
      this.activeCamPointerId = e.pointerId;
      this.pointerDown = true;
      this.downX = e.clientX;
      this.downY = e.clientY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!this.pointerDown || e.pointerId !== this.activeCamPointerId) return;
      if (this.mode !== 'playing' && this.mode !== 'creator') return;
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      if (Math.hypot(e.clientX - this.downX, e.clientY - this.downY) > 4) {
        if (this.mode === 'creator') {
          this.creatorYaw += dx * 0.012;
        } else {
          this.camYaw -= dx * 0.0075;
          // Full ultra-wide pitch from ground-level (0.12) to top-down bird's-eye (1.48)
          this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.0065, 0.12, 1.48);
          this.lastCamManualMs = performance.now();
        }
      }
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId !== this.activeCamPointerId) return;
      this.pointerDown = false;
      this.activeCamPointerId = null;
    };

    const onWheel = (e: WheelEvent) => {
      if (this.mode !== 'playing') return;
      this.adjustZoom(e.deltaY * 0.01);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && this.mode === 'playing') {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY,
        );
        if (this.pinchDist > 0) {
          this.adjustZoom((this.pinchDist - d) * 0.035);
        }
        this.pinchDist = d;
      }
    };
    const onTouchEnd = () => {
      this.pinchDist = 0;
    };

    const onResize = () => {
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.renderer.render(this.scene, this.camera);
    };

    const onPointerCancel = (e: PointerEvent) => {
      if (e.pointerId === this.activeCamPointerId) {
        this.pointerDown = false;
        this.activeCamPointerId = null;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    window.addEventListener('resize', onResize);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    dom.addEventListener('wheel', onWheel, { passive: true });
    dom.addEventListener('touchmove', onTouchMove, { passive: true });
    dom.addEventListener('touchend', onTouchEnd);

    this.cleanupListeners = () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', onResize);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerCancel);
      dom.removeEventListener('wheel', onWheel);
      dom.removeEventListener('touchmove', onTouchMove);
      dom.removeEventListener('touchend', onTouchEnd);
    };
  }

  private cleanupListeners: () => void = () => {};

  private sampleWalkableHeight(x: number, z: number): number {
    if (!this.world) return 0;
    const base = this.world.groundHeightAt(x, z);

    // Bridge deck grounding so player & dog stand ON TOP of bridge planks, never underneath
    if (this.currentZone === 'village' && Math.abs(x) <= 2.6 && z >= 0.4 && z <= 7.6) {
      const deckTop = 0.59;
      if (z < 1.0) {
        const t = THREE.MathUtils.clamp((z - 0.4) / 0.6, 0, 1);
        return THREE.MathUtils.lerp(base, deckTop, t);
      }
      if (z > 7.0) {
        const t = THREE.MathUtils.clamp((7.6 - z) / 0.6, 0, 1);
        return THREE.MathUtils.lerp(base, deckTop, t);
      }
      return Math.max(base, deckTop);
    }
    if (this.currentZone === 'village' && Math.abs(x - 22) <= 6.1 && Math.abs(z + 6) <= 4.3) {
      return Math.max(base, this.world.groundHeightAt(22, -6) + 0.35);
    }
    if (this.currentZone === 'waterfall') {
      if (Math.abs(x) <= 3.7) {
        for (const bz of [10, 21]) {
          if (Math.abs(z - bz) <= 1.7) {
            return Math.max(base, this.world.groundHeightAt(0, bz) + 0.84);
          }
        }
      }
      // Walkable 5-tier stone stairs on west bank up to upper waterfall viewpoint (-12.5, -5.5..-17.5)
      if (Math.abs(x + 12.5) <= 3.1 && z <= -3.8 && z >= -19.2) {
        const ti = THREE.MathUtils.clamp((-5.5 - z) / 3.0, 0, 4);
        const stepTop = base + 0.62 + ti * 0.62;
        return Math.max(base, stepTop);
      }
    }
    if (this.currentZone === 'homestay' && x >= 1.2 && x <= 6.8 && z >= -3.7 && z <= -0.3) {
      return Math.max(base, this.world.groundHeightAt(4, -2) + 0.625);
    }

    // Train station raised boarding platform in EVERY zone
    const st = TRAIN_STATIONS[this.currentZone];
    if (st && Math.abs(x - st.platformX) <= 6.8 && Math.abs(z - st.platformZ) <= 2.3) {
      return Math.max(base, this.world.groundHeightAt(st.platformX, st.platformZ) + 0.42);
    }

    // Grand Temple walkable Naga Stairs & Raised Plinth (village [0,-34] & mountain [14,-26])
    const templeCenter: [number, number] | null =
      this.currentZone === 'village' ? [0, -34] : this.currentZone === 'mountain' ? [14, -26] : null;
    if (templeCenter) {
      const [tx, tz] = templeCenter;
      const tdx = x - tx;
      const tdz = z - tz;
      const templeBaseY = this.world.groundHeightAt(tx, tz);
      if (Math.abs(tdx) <= 3.0 && tdz >= 9.6 && tdz <= 15.2) {
        const t = THREE.MathUtils.clamp((15.2 - tdz) / 5.4, 0, 1);
        return Math.max(base, templeBaseY + t * 1.5);
      }
      if (Math.abs(tdx) <= 9.6 && Math.abs(tdz) <= 10.2) {
        return Math.max(base, templeBaseY + 1.5);
      }
    }

    // Furnished Enterable Single-Story Multiplayer Houses (flat deck, no stairs!)
    if (this.world.mpClaimPlots) {
      for (const plot of this.world.mpClaimPlots) {
        const pdx = x - plot.x;
        const pdz = z - plot.z;
        const pCos = Math.cos(-plot.rotY);
        const pSin = Math.sin(-plot.rotY);
        const plx = pdx * pCos - pdz * pSin;
        const plz = pdx * pSin + pdz * pCos;
        if (Math.abs(plx) <= 4.1 && Math.abs(plz) <= 3.6) {
          return Math.max(base, plot.baseY + 0.35);
        }
      }
    }

    const cfg = ZONES[this.currentZone];
    const [hx, hz] = cfg.housePos;
    const dx = x - hx;
    const dz = z - hz;
    const cos = Math.cos(-cfg.houseRotY);
    const sin = Math.sin(-cfg.houseRotY);
    const lx = dx * cos - dz * sin;
    const lz = dx * sin + dz * cos;

    // Spacious Single-Story Lanna House flat ground floor (no stairs!)
    if (Math.abs(lx) <= 5.1 && Math.abs(lz) <= 4.2) {
      return base + 0.35;
    }
    return base;
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.destroyed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.destroyed) return;
    const now = performance.now();
    const rawDt = (now - this.lastTickMs) / 1000;
    this.lastTickMs = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
    this.elapsedTime += dt;

    this.updateSimulation(dt, this.elapsedTime);
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private updateSimulation(dt: number, elapsed: number) {
    if (this.mode === 'creator') {
      // Close-up 360° rotatable Homestay veranda morning check-in stage for Hero + Pet Dog
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      const isLandscape = w >= h;
      this.playerRig.root.rotation.y = this.creatorYaw;
      this.dogRig.root.rotation.y = this.creatorYaw - 0.14;
      this.creatorFoliage.forEach((f, idx) => {
        f.rotation.z = Math.sin(elapsed * 1.4 + idx * 1.1) * 0.04;
      });
      // Animate looping Lanna passenger airplane & runway beacons clearly in open sky above veranda hill
      if (this.creatorPlane) {
        const cycle = (elapsed * 0.14 + 0.48) % 1;
        const px = -4 + cycle * 22;
        const climb = Math.sin(cycle * Math.PI) * 1.4;
        this.creatorPlane.scale.setScalar(1.05);
        this.creatorPlane.position.set(px, 4.9 + climb, -13);
        this.creatorPlane.rotation.set(0.08, 0, Math.cos(cycle * Math.PI) * 0.14);
      }
      this.creatorBeacons.forEach((b, idx) => {
        b.visible = Math.sin(elapsed * 5 + idx * 0.9) > -0.2;
      });
      if (isLandscape) {
        this.camera.position.set(-1.55, 1.85, 7.6);
        this.camera.lookAt(-1.45, 0.95, 0.45);
      } else {
        // Portrait mobile / iPad: pull back slightly so full head/hat + dog clear the top pill & bottom hint
        this.camera.position.set(0.55, 1.95, 9.6);
        this.camera.lookAt(0.55, -1.25, 0.45);
      }
      animateChubbyRig(this.playerRig, 0, 0, elapsed);
      this.dogRig.tail.rotation.z = Math.sin(elapsed * 10) * 0.4;
      this.dogRig.headGroup.rotation.z = Math.sin(elapsed * 2.1) * 0.1;
      return;
    }

    if (!this.world) return;

    // Animate persistent 3D sky airplane looping over Wiang Nuea (visible in title & gameplay!)
    this.skyPlane.visible = !this.trainRideActive;
    if (this.skyPlane.visible) {
      if (this.mode === 'title') {
        const cycle = (elapsed * 0.11 + 0.35) % 1;
        const px = -34 + cycle * 68;
        const py = 12.2 + Math.sin(cycle * Math.PI) * 3.2;
        this.skyPlane.position.set(px, py, -16);
        this.skyPlane.rotation.set(0.08, 0, Math.cos(cycle * Math.PI) * 0.12);
      } else {
        const a = elapsed * 0.12;
        const r = 44;
        const sx = Math.cos(a) * r;
        const sz = Math.sin(a) * r - 6;
        const sy = 21.5 + Math.sin(elapsed * 0.45) * 1.8;
        this.skyPlane.position.set(sx, sy, sz);
        this.skyPlane.rotation.set(0.18, -a - Math.PI / 2, 0.04);
      }
      const blinkOn = Math.sin(elapsed * 6.5) > -0.15;
      for (let i = 0; i < this.skyPlaneBeacons.length; i++) {
        this.skyPlaneBeacons[i].visible = blinkOn;
      }
    }

    // Animate world props (waterfalls, water UV, tungs, sky lanterns, carousel, ferris wheel, elephants)
    this.textures.waterfallFoam.offset.y -= dt * 1.15;
    for (const wf of this.world.animatedProps.waterfalls) {
      wf.scale.x = 1 + Math.sin(elapsed * 8 + wf.position.x) * 0.04;
    }
    for (const tung of this.world.animatedProps.tungs) {
      tung.mesh.rotation.z = Math.sin(elapsed * 1.7 + tung.phase) * 0.05;
    }
    for (const lan of this.world.animatedProps.lanterns) {
      if (lan.speed > 0) {
        lan.mesh.position.y = lan.baseY + ((elapsed * lan.speed + lan.phase) % 14);
        lan.mesh.position.x += Math.sin(elapsed + lan.phase) * 0.008;
      } else {
        lan.mesh.rotation.z = Math.sin(elapsed * 1.8 + lan.phase) * 0.08;
      }
    }
    if (this.world.animatedProps.carousel) {
      this.world.animatedProps.carousel.rotation.y += dt * 0.65;
    }
    if (this.world.animatedProps.ferrisWheel) {
      this.world.animatedProps.ferrisWheel.rotation.z += dt * 0.32;
    }
    this.world.animatedProps.elephants.forEach((el, i) => {
      el.rotation.y += Math.sin(elapsed * 0.7 + i) * 0.004;
    });
    const isLowFx = this.graphicsQuality === 'low';
    if (this.world.animatedProps.steamParticles) {
      this.world.animatedProps.steamParticles.visible = !isLowFx;
      if (!isLowFx) {
        const attr = this.world.animatedProps.steamParticles.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < attr.count; i++) {
          let sy = attr.getY(i) + dt * 0.9;
          if (sy > 5.5) sy = 0.6;
          attr.setY(i, sy);
        }
        attr.needsUpdate = true;
      }
    }

    if (this.world.animatedProps.fireflies && this.world.animatedProps.fireflies.visible && !isLowFx) {
      const ffAttr = this.world.animatedProps.fireflies.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < ffAttr.count; i++) {
        const fy = ffAttr.getY(i) + Math.sin(elapsed * 2.2 + i) * dt * 0.45;
        ffAttr.setY(i, fy);
      }
      ffAttr.needsUpdate = true;
    }

    if (this.world.animatedProps.emberPoints && !isLowFx) {
      const emAttr = this.world.animatedProps.emberPoints.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < emAttr.count; i++) {
        let ey = emAttr.getY(i) + dt * (0.65 + (i % 4) * 0.18);
        if (ey > 15) ey = 0.6;
        emAttr.setY(i, ey);
      }
      emAttr.needsUpdate = true;
    }

    // Butterflies, Drifting Petals, Roaming Village Dogs & Swinging House Doors
    if (this.world.animatedProps.butterflies && !isLowFx) {
      for (const b of this.world.animatedProps.butterflies) {
        const ph = elapsed * b.speed + b.phase;
        b.group.position.set(
          b.baseX + Math.sin(ph) * 2.2,
          b.baseY + Math.sin(ph * 1.9) * 0.45,
          b.baseZ + Math.cos(ph * 0.8) * 2.2,
        );
        b.group.rotation.y = Math.cos(ph) * 1.4;
        const flap = Math.sin(elapsed * 16 + b.phase) * 0.85;
        b.leftWing.rotation.y = flap;
        b.rightWing.rotation.y = -flap;
      }
    }
    if (this.world.animatedProps.petals && !isLowFx) {
      const pAttr = this.world.animatedProps.petals.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pAttr.count; i++) {
        let py = pAttr.getY(i) - dt * 1.25;
        if (py < 0.2) py = 14;
        pAttr.setY(i, py);
        pAttr.setX(i, pAttr.getX(i) + Math.sin(elapsed + i) * dt * 0.35);
      }
      pAttr.needsUpdate = true;
    }
    if (this.world.animatedProps.roamingDogs) {
      for (const rd of this.world.animatedProps.roamingDogs) {
        const ang = elapsed * 0.45 + rd.phase;
        const nx = rd.baseX + Math.cos(ang) * 3.2;
        const nz = rd.baseZ + Math.sin(ang) * 3.2;
        rd.rig.root.position.set(nx, this.sampleWalkableHeight(nx, nz), nz);
        rd.rig.root.rotation.y = -ang;
        rd.rig.tail.rotation.z = Math.sin(elapsed * 11 + rd.phase) * 0.4;
        rd.rig.legs.forEach((leg, li) => {
          leg.rotation.x = Math.sin(elapsed * 8 + li * 1.5) * 0.38;
        });
      }
    }
    if (this.world.animatedProps.roamingVillagers) {
      const tpNow = getTimePhase(this.gameMinutes);
      const rainNow = this.weather === 'light_rain' || this.weather === 'heavy_rain';
      const nightRest = tpNow.nightBlend > 0.72;
      for (const rv of this.world.animatedProps.roamingVillagers) {
        if (nightRest) {
          rv.rig.root.visible = false;
          continue;
        }
        if (rainNow) {
          // Hurry home indoors when it rains!
          const toHomeX = rv.homeX - rv.rig.root.position.x;
          const toHomeZ = rv.homeZ - rv.rig.root.position.z;
          const dHome = Math.hypot(toHomeX, toHomeZ);
          if (dHome < 2.2) {
            rv.rig.root.visible = false;
          } else {
            rv.rig.root.visible = true;
            const step = Math.min(dHome, dt * 6.4);
            const nx = rv.rig.root.position.x + (toHomeX / dHome) * step;
            const nz = rv.rig.root.position.z + (toHomeZ / dHome) * step;
            rv.rig.root.position.set(nx, this.sampleWalkableHeight(nx, nz), nz);
            rv.rig.root.rotation.y = Math.atan2(toHomeX, toHomeZ);
            animateChubbyRig(rv.rig, elapsed * 10, 6.0, elapsed + rv.phase);
          }
          continue;
        }
        rv.rig.root.visible = true;
        const cycle = elapsed * rv.speed + rv.phase;
        const ping = 0.5 - 0.5 * Math.cos(cycle);
        const dirSign = Math.sin(cycle) >= 0 ? 1 : -1;
        const vx = THREE.MathUtils.lerp(rv.x0, rv.x1, ping);
        const vz = THREE.MathUtils.lerp(rv.z0, rv.z1, ping);
        const dx = (rv.x1 - rv.x0) * dirSign;
        const dz = (rv.z1 - rv.z0) * dirSign;
        rv.rig.root.position.set(vx, this.sampleWalkableHeight(vx, vz), vz);
        rv.rig.root.rotation.y = Math.atan2(dx, dz);
        animateChubbyRig(rv.rig, cycle * 4.8, 3.2, elapsed + rv.phase);
      }
    }
    if (this.world.animatedProps.houseDoors) {
      const doors = this.world.animatedProps.houseDoors;
      const targetL = doors.isOpen ? -Math.PI * 0.44 : 0;
      const targetR = doors.isOpen ? Math.PI * 0.44 : 0;
      doors.left.rotation.y = THREE.MathUtils.lerp(doors.left.rotation.y, targetL, Math.min(1, dt * 8));
      doors.right.rotation.y = THREE.MathUtils.lerp(doors.right.rotation.y, targetR, Math.min(1, dt * 8));
    }
    if (this.world.animatedProps.lostCameraMesh?.visible) {
      this.world.animatedProps.lostCameraMesh.rotation.y += dt * 1.5;
    }
    if (this.world.animatedProps.caveHerbMesh?.visible) {
      this.world.animatedProps.caveHerbMesh.rotation.y += dt * 1.2;
    }

    if (this.weather === 'heavy_rain' && this.mode === 'playing') {
      this.lightningTimer -= dt;
      if (this.lightningTimer <= 0) {
        this.lightningFlash = 1.0;
        this.lightningTimer = 7 + Math.random() * 9;
        lannaAudio.playThunder();
      }
      if (this.lightningFlash > 0) {
        this.lightningFlash = Math.max(0, this.lightningFlash - dt * 5.2);
      }
    } else if (this.lightningFlash > 0) {
      this.lightningFlash = 0;
    }

    // Rain & Ground Splash animation
    if (this.rainPoints.visible) {
      const rAttr = this.rainPoints.geometry.attributes.position as THREE.BufferAttribute;
      const rSpeed = this.weather === 'heavy_rain' ? 28 : 16;
      for (let i = 0; i < rAttr.count; i++) {
        let ry = rAttr.getY(i) - dt * rSpeed;
        if (ry < 0) ry = 24;
        rAttr.setY(i, ry);
      }
      rAttr.needsUpdate = true;
      this.rainPoints.position.set(this.playerPos.x, 0, this.playerPos.z);

      const sAttr = this.splashPoints.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < sAttr.count; i++) {
        let sy = sAttr.getY(i) + dt * 2.6;
        if (sy > 0.65) {
          sy = 0.04;
          sAttr.setX(i, (Math.random() - 0.5) * 28);
          sAttr.setZ(i, (Math.random() - 0.5) * 28);
        }
        sAttr.setY(i, sy);
      }
      sAttr.needsUpdate = true;
      this.splashPoints.position.set(this.playerPos.x, this.playerPos.y, this.playerPos.z);
    }

    if (this.mode === 'title') {
      // Wide-angle live 3D camera panning across Andaman coastline with dynamic "ฝนแปดแดดสี่" sunlit-to-rainy sky!
      const panX = Math.sin(elapsed * 0.22) * 3.8;
      const panY = 5.4 + Math.sin(elapsed * 0.3) * 0.55;
      this.camera.position.set(2.0 + panX, panY, 20.5);
      this.camera.lookAt(1.6, 3.0, -8);

      // Smooth 18s cycle between blazing Andaman sun and passing tropical rain shower
      const cycle = (Math.sin(elapsed * 0.34) + 1) * 0.5; // 0 = sunny, 1 = rainy
      const rainBlend = THREE.MathUtils.smoothstep(cycle, 0.62, 0.92);
      const sunnySky = new THREE.Color(0x38bdf8);
      const rainySky = new THREE.Color(0x334155);
      const blendedSky = sunnySky.lerp(rainySky, rainBlend);
      this.scene.background = blendedSky;
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.color.copy(blendedSky);
        this.scene.fog.density = 0.0085 + rainBlend * 0.012;
      }
      this.sunLight.intensity = 1.15 - rainBlend * 0.65;
      this.rainPoints.visible = rainBlend > 0.35;
      if (this.rainPoints.visible) {
        const rAttr = this.rainPoints.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < rAttr.count; i++) {
          let ry = rAttr.getY(i) - dt * 18;
          if (ry < -2) ry = 24;
          rAttr.setY(i, ry);
        }
        rAttr.needsUpdate = true;
        this.rainPoints.position.set(4, 0, 2);
      }

      animateChubbyRig(this.playerRig, 0, 0, elapsed);
      this.dogRig.tail.rotation.z = Math.sin(elapsed * 9) * 0.35;
      return;
    }

    // (creator mode handled at top of updateSimulation before !this.world check)

    // Rain-only-outdoors occlusion every frame so rain stops the instant player walks inside!
    const rainActiveNow = this.weather === 'light_rain' || this.weather === 'heavy_rain';
    const playerIndoors = this.isPointIndoors(this.playerPos.x, this.playerPos.z);
    if (this.mode === 'playing' && !this.trainRideActive) {
      this.rainPoints.visible = rainActiveNow && !playerIndoors;
      this.splashPoints.visible = rainActiveNow && !playerIndoors;
    }

    // Active unobstructed panoramic Train Approach Animation toward destination station
    if (this.trainRideActive && this.trainCabinGroup && this.trainSceneryGroup) {
      this.trainRideElapsed += dt;
      const tNorm = Math.min(1, this.trainRideElapsed / this.trainRideDuration);
      const ease = 1 - Math.pow(1 - tNorm, 2);
      this.camera.position.set(Math.sin(elapsed * 1.6) * 0.16, 140.5 + Math.sin(elapsed * 9) * 0.025, 1.2 - ease * 0.9);
      this.camera.lookAt(0, 139.6, -42);
      this.trainSceneryGroup.position.z = -26 + ease * 20;
      if (this.trainRideElapsed >= this.trainRideDuration) {
        this.endTrainCabinRide(true);
      }
      return;
    }

    // === PLAYING MODE ===
    // Smooth PC keyboard camera yaw rotation (Q / X keys alongside pointer drag!)
    if (this.keys.has('KeyQ')) this.camYaw += dt * 1.95;
    if (this.keys.has('KeyX')) this.camYaw -= dt * 1.95;

    let moveX = 0;
    let moveZ = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveZ -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveZ += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveX -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveX += 1;

    if (Math.abs(this.joystickVec.x) > 0.05 || Math.abs(this.joystickVec.y) > 0.05) {
      moveX += this.joystickVec.x;
      moveZ += this.joystickVec.y;
    }

    const inWater = !this.mountedVehicle && this.world.isWaterAt(this.playerPos.x, this.playerPos.z);
    if (inWater !== this.isSwimming) {
      this.isSwimming = inWater;
      this.callbacks.onSwimChange(inWater);
    }

    // Update animated concentric water ripples around player while swimming
    this.swimRippleGroup.visible = inWater && !this.mountedVehicle;
    if (this.swimRippleGroup.visible) {
      this.swimRippleGroup.position.set(this.playerPos.x, Math.max(0.06, this.playerPos.y + 0.08), this.playerPos.z);
      const wave1 = (elapsed * 1.45) % 1;
      const wave2 = (elapsed * 1.45 + 0.5) % 1;
      this.swimRippleOuter.scale.setScalar(0.65 + wave1 * 1.65);
      (this.swimRippleOuter.material as THREE.MeshBasicMaterial).opacity = (1 - wave1) * 0.72;
      this.swimRippleInner.scale.setScalar(0.65 + wave2 * 1.65);
      (this.swimRippleInner.material as THREE.MeshBasicMaterial).opacity = (1 - wave2) * 0.85;
    }

    const isCrouching = this.isCrouchingToggle || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    const vDef = this.activeVehicleId ? VEHICLES.find((v) => v.id === this.activeVehicleId) : null;
    const speed = this.mountedVehicle
      ? (vDef?.maxSpeed ?? 12.5)
      : this.ridingBicycle
      ? 10.6
      : inWater
      ? 4.7
      : isCrouching
      ? 4.2
      : 7.6;
    let actualSpeed = 0;

    if (this.mountedVehicle) {
      const fwd = this.keys.has('KeyW') || this.keys.has('ArrowUp') || this.driveControls.forward || this.joystickVec.y < -0.25;
      const rev = this.keys.has('KeyS') || this.keys.has('ArrowDown') || this.driveControls.back || this.joystickVec.y > 0.25;
      const steerL = this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.driveControls.left || this.joystickVec.x < -0.25;
      const steerR = this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.driveControls.right || this.joystickVec.x > 0.25;

      const throttle = fwd ? 1 : rev ? -0.58 : 0;
      const steer = (steerL ? 1 : 0) - (steerR ? 1 : 0);

      if (this.engineStarted) {
        if (steer !== 0) {
          const turnRate = throttle !== 0 ? 2.15 * (throttle >= 0 ? 1 : -1) : 1.35;
          this.playerRotY += steer * turnRate * dt;
        }
        if (throttle !== 0) {
          const desiredX = this.playerPos.x + Math.sin(this.playerRotY) * speed * throttle * dt;
          const desiredZ = this.playerPos.z + Math.cos(this.playerRotY) * speed * throttle * dt;
          const [rx, rz] = this.resolveCollisions(desiredX, desiredZ, 0.95);
          const blockedDist = Math.hypot(rx - desiredX, rz - desiredZ);
          this.playerPos.x = rx;
          this.playerPos.z = rz;
          actualSpeed = Math.abs(speed * throttle);

          // Real spoken Southern Thai voice reactions for speeding & crashing (cooldown-guarded)
          if (blockedDist > 0.08 && throttle > 0 && actualSpeed >= 10) {
            southernVoice.speakCue('crash');
          } else if (throttle > 0 && actualSpeed >= 13.8) {
            southernVoice.speakCue('speeding');
          }
        }
        lannaAudio.setEngineRunning(true, throttle !== 0, this.activeVehicleId);
      } else {
        lannaAudio.setEngineRunning(false, false, this.activeVehicleId);
      }
    } else if (Math.hypot(moveX, moveZ) > 0.05) {
      this.isDancing = false;
      const len = Math.hypot(moveX, moveZ);
      const nx = moveX / len;
      const nz = moveZ / len;
      const sinY = Math.sin(this.camYaw);
      const cosY = Math.cos(this.camYaw);
      const wx = nx * cosY + nz * sinY;
      const wz = -nx * sinY + nz * cosY;

      const desiredX = this.playerPos.x + wx * speed * dt;
      const desiredZ = this.playerPos.z + wz * speed * dt;
      const [rx, rz] = this.resolveCollisions(desiredX, desiredZ, 0.52);
      const bumpedDist = Math.hypot(rx - desiredX, rz - desiredZ);
      if (bumpedDist > 0.08 && actualSpeed === 0 && speed >= 7.0 && this.stumbleAnim <= 0) {
        this.stumbleAnim = 0.42;
      }
      this.playerPos.x = rx;
      this.playerPos.z = rz;
      const targetAngle = Math.atan2(wx, wz);
      const diff = ((targetAngle - this.playerRotY + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      this.playerRotY += diff * Math.min(1, dt * 12);
      actualSpeed = speed;
    }

    // Animate jump arc, flower-pick bend & stumble recovery
    if (this.jumpHeight > 0 || this.jumpVelY !== 0) {
      this.jumpHeight += this.jumpVelY * dt;
      this.jumpVelY -= 19.5 * dt;
      if (this.jumpHeight <= 0) {
        this.jumpHeight = 0;
        this.jumpVelY = 0;
      }
    }
    if (this.pickFlowerAnim > 0) this.pickFlowerAnim = Math.max(0, this.pickFlowerAnim - dt);
    if (this.stumbleAnim > 0) this.stumbleAnim = Math.max(0, this.stumbleAnim - dt);

    // Animate Folding Umbrella Train Market (ตลาดร่มหุบ) passing train & non-trapping pushback
    if (this.world.animatedProps.marketTrain) {
      const mt = this.world.animatedProps.marketTrain;
      const insideMarket = Math.abs(mt.z) < 16;
      const targetSpd = insideMarket ? 2.6 : 6.0;
      mt.speed = THREE.MathUtils.lerp(mt.speed, targetSpd, Math.min(1, dt * 3));
      mt.z += mt.speed * dt;
      if (mt.z > 32) mt.z = -32;
      mt.group.position.z = mt.z;
      const blink = Math.sin(elapsed * 9) > 0;
      mt.warningLights.forEach((wl) => {
        wl.visible = insideMarket || Math.abs(mt.z) < 22 ? blink : true;
      });
      // Gentle non-trapping side pushback if player stands directly on the passing train track
      if (Math.abs(this.playerPos.x) < 1.55 && Math.abs(this.playerPos.z - (mt.z - 2.4)) < 6.4 && !this.fairRide) {
        this.playerPos.x = this.playerPos.x >= 0 ? 2.6 : -2.6;
        this.stumbleAnim = 0.45;
      }
    }

    // Pulse speaking wave ring above local avatar when actively talking
    if (this.localSpeakingRing.visible) {
      const pulse = 1 + Math.sin(elapsed * 14) * 0.16;
      this.localSpeakingRing.scale.set(pulse, 1, pulse);
    }

    // Auto-follow camera smoothly behind walk/drive direction after short idle from manual drag
    if (
      this.mode === 'playing' &&
      !this.pointerDown &&
      !this.fairRide &&
      actualSpeed > 1.2 &&
      performance.now() - this.lastCamManualMs > 1600
    ) {
      const desiredYaw = this.playerRotY + Math.PI;
      const yawDiff = ((desiredYaw - this.camYaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      this.camYaw += yawDiff * Math.min(1, dt * (this.mountedVehicle ? 2.8 : 1.15));
    }

    const floorY = this.sampleWalkableHeight(this.playerPos.x, this.playerPos.z);
    this.lastFloorY = floorY;
    this.playerPos.y = THREE.MathUtils.damp(this.playerPos.y, floorY, 14, dt);
    this.walkDist += actualSpeed * dt;

    if (this.isSitting) {
      if (Math.hypot(moveX, moveZ) > 0.15) {
        this.isSitting = false;
        this.callbacks.onSitChange?.(false);
      } else {
        this.playerPos.copy(this.seatPos);
        this.playerRotY = this.seatRotY;
        this.playerRig.root.position.set(this.seatPos.x, this.seatPos.y, this.seatPos.z);
        this.playerRig.root.rotation.y = this.seatRotY;
        this.playerRig.root.rotation.z = 0;
        animateSeatedRig(this.playerRig, elapsed);
        this.swimSplashPoints.visible = false;
      }
    }

    if (!this.isSitting) {
      if (this.mountedVehicle && this.vehicleRig) {
        this.vehicleRig.root.visible = true;
        this.vehicleRig.root.position.copy(this.playerPos);
        this.vehicleRig.root.rotation.y = this.playerRotY;
        this.vehicleRig.wheels.forEach((w) => {
          w.rotation.x += actualSpeed * dt * 2.4;
        });
        this.playerRig.root.position.set(
          this.playerPos.x,
          this.playerPos.y + this.vehicleRig.seatOffsetY - 0.52,
          this.playerPos.z,
        );
        this.playerRig.root.rotation.y = this.playerRotY;
        animateSeatedRig(this.playerRig, elapsed);
        if (this.bicycleMesh) this.bicycleMesh.visible = false;
        this.swimSplashPoints.visible = false;
      } else if (this.ridingBicycle && this.bicycleMesh) {
        if (this.vehicleRig) this.vehicleRig.root.visible = false;
        this.bicycleMesh.visible = true;
        this.bicycleMesh.position.copy(this.playerPos);
        this.bicycleMesh.rotation.y = this.playerRotY;
        const fW = this.bicycleMesh.getObjectByName('frontWheel');
        const rW = this.bicycleMesh.getObjectByName('rearWheel');
        const crank = this.bicycleMesh.getObjectByName('pedalCrank');
        if (fW) fW.rotation.x += actualSpeed * dt * 2.6;
        if (rW) rW.rotation.x += actualSpeed * dt * 2.6;
        if (crank) crank.rotation.x += actualSpeed * dt * 1.4;
        this.playerRig.root.position.set(this.playerPos.x, this.playerPos.y + 0.56, this.playerPos.z);
        this.playerRig.root.rotation.y = this.playerRotY;
        animateSeatedRig(this.playerRig, elapsed);
        if (actualSpeed > 0.2) {
          this.playerRig.root.rotation.z = Math.sin(elapsed * 8) * 0.05;
        } else {
          this.playerRig.root.rotation.z = 0;
        }
        this.swimSplashPoints.visible = false;
      } else {
        if (this.vehicleRig) this.vehicleRig.root.visible = false;
        if (this.bicycleMesh) this.bicycleMesh.visible = false;
        this.playerRig.root.position.set(this.playerPos.x, this.playerPos.y + this.jumpHeight, this.playerPos.z);
        this.playerRig.root.rotation.y = this.playerRotY;
        this.playerRig.root.rotation.z = 0;
        if (inWater) {
          animateSwimmingRig(this.playerRig, actualSpeed, elapsed);
          this.swimSplashPoints.visible = true;
          this.swimSplashPoints.position.set(this.playerPos.x, this.playerPos.y + 0.15, this.playerPos.z);
          const spAttr = this.swimSplashPoints.geometry.attributes.position as THREE.BufferAttribute;
          for (let i = 0; i < spAttr.count; i++) {
            let sy = spAttr.getY(i) + dt * 1.4;
            if (sy > 0.65) {
              sy = 0.05;
              spAttr.setX(i, (Math.random() - 0.5) * 1.4);
              spAttr.setZ(i, (Math.random() - 0.5) * 1.4);
            }
            spAttr.setY(i, sy);
          }
          spAttr.needsUpdate = true;
        } else {
          this.swimSplashPoints.visible = false;
          if (this.pickFlowerAnim > 0) {
            animatePickFlowerRig(this.playerRig, 1 - this.pickFlowerAnim / 0.55);
          } else if (this.stumbleAnim > 0) {
            animateStumbleRig(this.playerRig, 1 - this.stumbleAnim / 0.45);
          } else if (this.jumpHeight > 0.08) {
            animateJumpRig(this.playerRig, this.jumpVelY);
          } else if (this.isDancing) {
            animateDanceRig(this.playerRig, elapsed);
          } else if (isCrouching) {
            animateCrouchRig(this.playerRig, this.walkDist, actualSpeed);
          } else {
            animateChubbyRig(this.playerRig, this.walkDist, actualSpeed, elapsed);
          }
        }
      }
    }

    // Pet Dog follows smoothly behind/beside player + Living behaviors (sniff, bark at ghost, weather ear/shiver)
    const desiredDogX = this.playerPos.x - Math.sin(this.playerRotY) * 1.4 + Math.cos(this.playerRotY) * 1.1;
    const desiredDogZ = this.playerPos.z - Math.cos(this.playerRotY) * 1.4 - Math.sin(this.playerRotY) * 1.1;
    const ddx = desiredDogX - this.dogPos.x;
    const ddz = desiredDogZ - this.dogPos.z;
    const dDist = Math.hypot(ddx, ddz);
    if (dDist > 0.35) {
      this.dogPos.x += ddx * Math.min(1, dt * 3.8);
      this.dogPos.z += ddz * Math.min(1, dt * 3.8);
      this.dogRotY = Math.atan2(ddx, ddz);
    }
    const dogFloorY = this.sampleWalkableHeight(this.dogPos.x, this.dogPos.z);
    this.dogPos.y = THREE.MathUtils.damp(this.dogPos.y, dogFloorY, 12, dt);

    // Check weather & ghost reactions
    const isRaining = this.weather === 'light_rain' || this.weather === 'heavy_rain';
    const barkHop = this.dogNearGhost ? Math.abs(Math.sin(elapsed * 11)) * 0.14 : 0;
    const rainShiver = isRaining ? Math.sin(elapsed * 26) * 0.04 : 0;
    this.dogRig.root.position.set(this.dogPos.x + rainShiver, this.dogPos.y + barkHop, this.dogPos.z);
    this.dogRig.root.rotation.y = this.dogRotY;
    this.dogRig.tail.rotation.z = this.dogNearGhost
      ? Math.sin(elapsed * 18) * 0.5
      : Math.sin(elapsed * (isRaining ? 5 : 10)) * 0.4;
    this.dogRig.leftEar.rotation.z = isRaining ? 0.85 : this.dogNearGhost ? 0.1 : 0.35;
    this.dogRig.rightEar.rotation.z = isRaining ? -0.85 : this.dogNearGhost ? -0.1 : -0.35;
    // Sniffing down near interactables when idle
    this.dogRig.headGroup.rotation.x = this.dogNearInteract && dDist <= 0.45 ? 0.32 + Math.sin(elapsed * 12) * 0.12 : 0;
    this.dogRig.legs.forEach((leg, idx) => {
      leg.rotation.x = dDist > 0.4 ? Math.sin(elapsed * 12 + idx * 1.5) * 0.45 : 0;
    });

    // Update 3D Quest Waypoint Guide Arrow & Target Beacon
    if (this.questGuideTarget && this.mode === 'playing') {
      const tx = this.questGuideTarget.x;
      const tz = this.questGuideTarget.z;
      const dx = tx - this.playerPos.x;
      const dz = tz - this.playerPos.z;
      const dist = Math.hypot(dx, dz);
      const targetY = this.world.groundHeightAt(tx, tz);

      this.questBeaconGroup.visible = true;
      this.questBeaconGroup.position.set(tx, targetY, tz);
      this.questBeaconGroup.rotation.y = elapsed * 1.6;

      if (dist > 2.8) {
        const ang = Math.atan2(dx, dz);
        this.questArrowGroup.visible = true;
        this.questArrowGroup.position.set(
          this.playerPos.x + Math.sin(ang) * 1.25,
          this.playerPos.y + 2.75 + Math.sin(elapsed * 4) * 0.08,
          this.playerPos.z + Math.cos(ang) * 1.25,
        );
        this.questArrowGroup.rotation.y = ang;
      } else {
        this.questArrowGroup.visible = false;
      }
    } else {
      this.questArrowGroup.visible = false;
      this.questBeaconGroup.visible = false;
    }

    // NPC idle breathing + gentle anti-overlap spacing (prevents stacking at market/plazas)
    const npcList = this.world.npcRigs;
    for (let idx = 0; idx < npcList.length; idx++) {
      const n = npcList[idx];
      let sepX = 0;
      let sepZ = 0;
      for (let j = 0; j < npcList.length; j++) {
        if (idx === j) continue;
        const other = npcList[j];
        const odx = n.rig.root.position.x - other.rig.root.position.x;
        const odz = n.rig.root.position.z - other.rig.root.position.z;
        const od = Math.hypot(odx, odz);
        if (od > 0.001 && od < 1.15) {
          const push = (1.15 - od) * 0.5;
          sepX += (odx / od) * push;
          sepZ += (odz / od) * push;
        }
      }
      if (sepX !== 0 || sepZ !== 0) {
        n.rig.root.position.x += sepX * Math.min(1, dt * 4);
        n.rig.root.position.z += sepZ * Math.min(1, dt * 4);
      }
      animateChubbyRig(n.rig, 0, 0, elapsed + idx * 0.9);
      const dx = this.playerPos.x - n.rig.root.position.x;
      const dz = this.playerPos.z - n.rig.root.position.z;
      if (Math.hypot(dx, dz) < 7) {
        n.rig.root.rotation.y = Math.atan2(dx, dz);
      }
    }

    // Remote Multiplayer Peers + Peer Pet Dogs smoothing
    for (const entry of this.peerRigs.values()) {
      const dist = entry.rig.root.position.distanceTo(entry.targetPos);
      entry.rig.root.position.lerp(entry.targetPos, Math.min(1, dt * 10));
      entry.rig.root.rotation.y = entry.targetRotY;
      if (entry.action === 'dance') {
        animateDanceRig(entry.rig, elapsed);
      } else if (entry.action === 'crouch') {
        animateCrouchRig(entry.rig, elapsed * 3, dist > 0.04 ? 3 : 0);
      } else if (entry.action === 'sit' || entry.action === 'drive') {
        animateSeatedRig(entry.rig, elapsed);
      } else if (entry.action === 'jump') {
        animateJumpRig(entry.rig, 2);
      } else {
        animateChubbyRig(entry.rig, elapsed * 3, dist > 0.04 ? 5 : 0, elapsed);
      }
      if (entry.speakingRing.visible) {
        const sp = 1 + Math.sin(elapsed * 14) * 0.16;
        entry.speakingRing.scale.set(sp, 1, sp);
      }

      const desiredPeerDogX = entry.rig.root.position.x + Math.cos(entry.targetRotY) * 1.2;
      const desiredPeerDogZ = entry.rig.root.position.z - Math.sin(entry.targetRotY) * 1.2 - 1.1;
      entry.dogPos.x = THREE.MathUtils.lerp(entry.dogPos.x, desiredPeerDogX, Math.min(1, dt * 4));
      entry.dogPos.z = THREE.MathUtils.lerp(entry.dogPos.z, desiredPeerDogZ, Math.min(1, dt * 4));
      entry.dogPos.y = entry.rig.root.position.y;
      entry.dog.root.position.copy(entry.dogPos);
      entry.dog.root.rotation.y = entry.targetRotY;
      entry.dog.tail.rotation.z = Math.sin(elapsed * 10) * 0.38;
    }

    // Living cozy animations: Moo Ping charcoal smoke puffs, bobbing floating houses, swimming waterfall fish
    if (this.world.animatedProps.smokePuffs && this.world.animatedProps.smokePuffs.length > 0) {
      this.world.animatedProps.smokePuffs.forEach((puff) => {
        const ph = ((elapsed * 0.9 + (puff.userData.phase ?? 0)) % 1.8) / 1.8;
        puff.position.y = 1.48 + ph * 1.9;
        puff.position.x = (puff.userData.baseX ?? 0) + Math.sin(elapsed * 2.5 + (puff.userData.phase ?? 0)) * 0.16;
        puff.scale.setScalar(0.8 + ph * 1.15);
        const m = puff.material as THREE.MeshBasicMaterial;
        m.opacity = (1 - ph) * 0.45;
      });
    }
    if (this.world.animatedProps.floatingHouses && this.world.animatedProps.floatingHouses.length > 0) {
      this.world.animatedProps.floatingHouses.forEach((fh) => {
        fh.mesh.position.y = fh.baseY + Math.sin(elapsed * 1.1 + fh.phase) * 0.08;
        fh.mesh.rotation.z = Math.sin(elapsed * 0.8 + fh.phase) * 0.015;
      });
    }
    if (this.world.animatedProps.swimmingFish && this.world.animatedProps.swimmingFish.length > 0) {
      this.world.animatedProps.swimmingFish.forEach((f) => {
        const ang = elapsed * f.speed + f.phase;
        const fx = f.cx + Math.cos(ang) * f.radius;
        const fz = f.cz + Math.sin(ang) * f.radius;
        f.mesh.position.set(fx, f.baseY + Math.sin(elapsed * 2.2 + f.phase) * 0.04, fz);
        f.mesh.rotation.y = -ang;
      });
    }

    // Forest Ghost retired completely for cozy exploration
    this.dogNearGhost = false;
    void this.ghostSyncTimer;
    void computeGhostAlert;

    // Camera Follow with smooth exponential damping + ground clamp
    const horizDist = this.camDist * Math.cos(this.camPitch);
    const vertDist = this.camDist * Math.sin(this.camPitch);
    _lookGoal.set(this.playerPos.x, this.playerPos.y + 1.4, this.playerPos.z);
    _camGoal.set(
      this.playerPos.x + Math.sin(this.camYaw) * horizDist,
      this.playerPos.y + 1.5 + vertDist,
      this.playerPos.z + Math.cos(this.camYaw) * horizDist,
    );
    const groundBelowCam = this.world.groundHeightAt(_camGoal.x, _camGoal.z);
    if (_camGoal.y < groundBelowCam + 0.85) _camGoal.y = groundBelowCam + 0.85;

    this.camLookTarget.lerp(_lookGoal, 1 - Math.exp(-12 * dt));
    this.camCurrentPos.lerp(_camGoal, 1 - Math.exp(-10 * dt));
    this.camera.position.copy(this.camCurrentPos);
    this.camera.lookAt(this.camLookTarget);
    this.camera.updateMatrixWorld();

    // Throttled HUD proximity & nameplate projections (<= 10Hz)
    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.12) {
      this.hudSyncTimer = 0;
      let nearest = selectBestInteractableTarget(
        this.playerPos.x,
        this.playerPos.y,
        this.playerPos.z,
        this.playerRotY,
        this.world.interactables,
      );
      // Sticky hysteresis: once near a target, keep the yellow highlight & [E] prompt locked until player walks clear!
      if (!nearest && this.stickyNearbyTarget) {
        const st = this.stickyNearbyTarget;
        const dist = Math.hypot(st.x - this.playerPos.x, st.z - this.playerPos.z);
        const dy = Math.abs(this.playerPos.y - st.y);
        const stickyRange = Math.min(st.radius, 3.6) * 1.45;
        if (dist <= stickyRange && dy <= 2.4 && this.world.interactables.includes(st)) {
          nearest = st;
        }
      }
      this.stickyNearbyTarget = nearest;
      if (nearest) {
        this.interactHighlightGroup.visible = true;
        this.interactHighlightGroup.position.set(nearest.x, nearest.y, nearest.z);
        this.interactHighlightGroup.rotation.y = elapsed * 1.8;
        const s = 1 + Math.sin(elapsed * 5) * 0.06;
        this.interactHighlightGroup.scale.set(s, 1, s);
      } else {
        this.interactHighlightGroup.visible = false;
      }
      this.dogNearInteract = nearest !== null;
      this.callbacks.onNearbyTargetChange(nearest);
      this.callbacks.onLabelsUpdate(this.computeProjectedLabels());
    }

    // Scenic Ferris Wheel / Carousel Ride with real seat-anchor transform binding for player & companion
    if (this.fairRide) {
      this.fairRide.elapsed += dt;
      const t = this.fairRide.elapsed;
      if (this.fairRide.kind === 'ferris') {
        const angle = t * 0.55;
        const sx = 14 + Math.cos(angle) * 5.2;
        const sy = 9.0 + Math.sin(angle) * 5.2;
        const sz = -24.2;
        this.playerRig.root.position.set(sx, sy - 0.35, sz);
        this.playerRig.root.rotation.y = Math.PI;
        animateSeatedRig(this.playerRig, elapsed);
        this.camera.position.set(14 + Math.cos(angle) * 7.8, sy + 1.4, -19.8);
        this.camera.lookAt(sx, sy + 0.5, sz);
      } else {
        const angle = t * 0.85;
        const sx = -14 + Math.cos(angle) * 2.8;
        const sz = -24 + Math.sin(angle) * 2.8;
        const bob = Math.sin(elapsed * 3.5) * 0.25;
        this.playerRig.root.position.set(sx, 0.9 + bob, sz);
        this.playerRig.root.rotation.y = -angle;
        animateSeatedRig(this.playerRig, elapsed);
        this.camera.position.set(-14 + Math.cos(angle) * 5.2, 3.0, -24 + Math.sin(angle) * 5.2);
        this.camera.lookAt(sx, 1.5, sz);
      }
      if (this.fairRide.elapsed >= this.fairRide.duration) {
        this.fairRide = null;
        this.playerRig.root.position.copy(this.playerPos);
      }
    }

    // Uncle Chai walking outside when knocked at night
    if (this.uncleChaiActor?.active) {
      const ua = this.uncleChaiActor;
      const dz = ua.targetZ - ua.rig.root.position.z;
      if (Math.abs(dz) > 0.12) {
        const step = Math.sign(dz) * Math.min(Math.abs(dz), dt * 2.6);
        ua.rig.root.position.z += step;
        ua.rig.root.position.y = this.sampleWalkableHeight(ua.rig.root.position.x, ua.rig.root.position.z);
        ua.rig.root.rotation.y = 0;
        animateChubbyRig(ua.rig, elapsed * 8, 2.6, elapsed);
      } else {
        const toPlayerX = this.playerPos.x - ua.rig.root.position.x;
        const toPlayerZ = this.playerPos.z - ua.rig.root.position.z;
        ua.rig.root.rotation.y = Math.atan2(toPlayerX, toPlayerZ);
        animateChubbyRig(ua.rig, 0, 0, elapsed);
        ua.rig.rightArm.rotation.x = -2.2 + Math.sin(elapsed * 7) * 0.35;
      }
    }

    // Throttled Distance Culling (~6Hz) for props & lamps so iPad/mobile holds 60 FPS
    this.cullTimer += dt;
    if (this.cullTimer >= 0.16) {
      this.cullTimer = 0;
      const maxPropDistSq = (this.graphicsQuality === 'low' ? 42 : 68) ** 2;
      const px = this.playerPos.x;
      const pz = this.playerPos.z;
      for (const item of this.cullableObjects) {
        const dx = item.x - px;
        const dz = item.z - pz;
        const show = item.baseVisible && (dx * dx + dz * dz <= maxPropDistSq);
        if (item.obj.visible !== show) item.obj.visible = show;
      }
      if (this.world.animatedProps.houseLights) {
        const maxLightDistSq = (this.graphicsQuality === 'low' ? 36 : 58) ** 2;
        const tp = getTimePhase(this.gameMinutes);
        const lightStrength = Math.max(0.24, Math.max(tp.sunsetBlend * 1.65, tp.nightBlend * 2.85));
        for (const pl of this.world.animatedProps.houseLights) {
          const dx = pl.position.x - px;
          const dz = pl.position.z - pz;
          const nearby = dx * dx + dz * dz <= maxLightDistSq;
          pl.visible = nearby;
          pl.intensity = nearby ? lightStrength : 0;
        }
      }
    }

    // Multiplayer position broadcast (~10Hz)
    this.mpSyncTimer += dt;
    if (this.mpSyncTimer >= 0.1) {
      this.mpSyncTimer = 0;
      this.callbacks.onPlayerMoveSync(this.playerPos.x, this.playerPos.y, this.playerPos.z, this.playerRotY);
    }
  }

  private computeProjectedLabels(): ProjectedLabel[] {
    if (!this.world) return [];
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const labels: ProjectedLabel[] = [];

    const projectPoint = (
      id: string,
      text: string,
      x: number,
      y: number,
      z: number,
      kind: ProjectedLabel['kind'],
      maxDist = 18,
      subText?: string,
      chatMsg?: string,
    ) => {
      const dist = Math.hypot(x - this.playerPos.x, z - this.playerPos.z);
      if (dist > maxDist) return;
      _vec3.set(x, y, z).project(this.camera);
      if (_vec3.z < -1 || _vec3.z > 1) return;
      const sx = ((_vec3.x + 1) / 2) * w;
      const sy = ((-_vec3.y + 1) / 2) * h;
      // Keep clear of top HUD bar, bottom dock, and narrow mobile horizontal edges
      const padX = w < 640 ? 90 : 75;
      const topSafe = w < 640 ? 155 : 95;
      const bottomSafe = w < 640 ? 185 : 130;
      if (sx < padX || sx > w - padX || sy < topSafe || sy > h - bottomSafe) return;
      // Avoid overlapping previously placed labels
      for (const prev of labels) {
        if (Math.abs(prev.x - sx) < 110 && Math.abs(prev.y - sy) < 34) return;
      }
      const shortText = text.split('(')[0].trim();
      labels.push({ id, text: shortText, subText, x: sx, y: sy, kind, chatMsg });
    };

    // Clean player-only nameplate (no dog label clutter, no advance floating shop banners!)
    projectPoint(
      'self_player',
      this.playerName,
      this.playerPos.x,
      this.playerPos.y + (this.mountedVehicle ? 2.55 : 2.3),
      this.playerPos.z,
      'player',
      25,
    );

    // Only close NPCs (< 6.5m) show a nameplate; physical 3D signs handle shops/stalls/houses
    for (const item of this.world.interactables) {
      if (item.kind === 'npc') {
        projectPoint(item.id, item.labelTh, item.x, item.y + 2.4, item.z, 'npc', 6.5);
      }
    }

    if (this.world.animatedProps.ghost) {
      const gp = this.world.animatedProps.ghost.position;
      projectPoint('ghost', 'ผีป่าเฝ้าโซน!', gp.x, gp.y + 2.8, gp.z, 'ghost', 14);
    }

    for (const [id, entry] of this.peerRigs.entries()) {
      const p = entry.rig.root.position;
      projectPoint(`peer_${id}`, entry.name, p.x, p.y + 2.35, p.z, 'peer', 22, undefined, entry.chatMsg);
    }

    return labels.slice(0, 6);
  }

  public dispose() {
    this.destroyed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.cleanupListeners();
    this.clearWorld();

    this.endTrainCabinRide(false);
    const shared = new Set<THREE.Texture>(Object.values(this.textures));
    disposeObject3D(this.celestialGroup, shared);
    disposeObject3D(this.skyPlane, shared);
    disposeObject3D(this.playerRig.root, shared);
    disposeObject3D(this.dogRig.root, shared);
    if (this.vehicleRig) disposeObject3D(this.vehicleRig.root, shared);
    disposeObject3D(this.questArrowGroup, shared);
    disposeObject3D(this.questBeaconGroup, shared);
    disposeObject3D(this.interactHighlightGroup, shared);
    disposeObject3D(this.rainPoints, shared);
    disposeObject3D(this.splashPoints, shared);
    disposeObject3D(this.swimSplashPoints, shared);
    for (const entry of this.peerRigs.values()) {
      disposeObject3D(entry.rig.root, shared);
      disposeObject3D(entry.dog.root, shared);
    }
    this.peerRigs.clear();

    for (const tex of shared) {
      tex.dispose();
    }
    if (this.scene.environment) {
      this.scene.environment.dispose();
      this.scene.environment = null;
    }

    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
