import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { TerrainManager } from './TerrainManager.js';
import { AssetLoader } from './AssetLoader.js';
import { Character } from '../entities/Character.js';
import { House } from '../entities/House.js';
import { Animal } from '../entities/Animal.js';
import { Environment } from '../entities/Environment.js';
import { Structures } from '../entities/Structures.js';
import { Player } from '../entities/Player.js';

export class InfiniteLandscape {
    constructor() {
        // Camera control variables for mouse drag
        this.cameraAngle = 0;
        this.cameraPitch = 0.3;
        this.isDragging = false;
        this.previousMousePosition = { x: 0, y: 0 };
        
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.players = [];
        this.controlledPlayer = null;
        this.interactiveObjects = [];
        this.collisionObjects = [];

        this.playerPosition = new THREE.Vector3(0, 0, 0);
        this.moveState = { forward: false, backward: false, left: false, right: false };
        this.entities = [];
        this.animals = [];
        
        // Camera control variables
        this.cameraMode = 'free';
        this.cameraView = 'thirdPerson';
        this.cameraDistance = 15;
        this.cameraHeight = 8;
        this.cameraSmoothing = 0.15;
        
        // Mouse control
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        
        // Selection indicator
        this.selectionRing = null;
        
        // Emote system
        this.activeEmotes = [];
        
        this.init();
    }

    async init() {
        this.setupRenderer();
        this.setupCamera();
        this.setupLighting();
        this.setupControls();
        this.setupEventListeners();
        this.createSelectionIndicator();
        
        this.terrainManager = new TerrainManager(this.scene);
        this.assetLoader = new AssetLoader();
        
        await this.createEnvironment();
        
        this.updateInfoPanel();
        this.hideLoadingScreen();
        this.animate();
    }

    setupRenderer() {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setClearColor(0x6AB0DE);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        document.body.appendChild(this.renderer.domElement);
        this.renderer.domElement.style.cursor = 'default';
    }

    setupCamera() {
        this.camera.position.set(0, 50, 80);
        this.camera.lookAt(0, 0, 0);
    }

    setupLighting() {
        const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
        this.scene.add(ambientLight);

        this.directionalLight = new THREE.DirectionalLight(0xFFFFFF, 1);
        this.directionalLight.position.set(100, 80, -100);
        this.directionalLight.castShadow = true;
        this.directionalLight.shadow.mapSize.width = 2048;
        this.directionalLight.shadow.mapSize.height = 2048;
        this.directionalLight.shadow.camera.near = 0.5;
        this.directionalLight.shadow.camera.far = 500;
        this.directionalLight.shadow.camera.left = -100;
        this.directionalLight.shadow.camera.right = 100;
        this.directionalLight.shadow.camera.top = 100;
        this.directionalLight.shadow.camera.bottom = -100;
        this.scene.add(this.directionalLight);

        const hemisphereLight = new THREE.HemisphereLight(0x87CEEB, 0x3a7d34, 0.6);
        this.scene.add(hemisphereLight);
    }

    setupControls() {
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.screenSpacePanning = false;
        this.controls.minDistance = 5;
        this.controls.maxDistance = 200;
        this.controls.maxPolarAngle = Math.PI / 2;
        this.controls.enabled = true;
    }

    setupEventListeners() {
        window.addEventListener('resize', () => this.onWindowResize());
        
        document.addEventListener('keydown', (event) => {
            switch (event.code) {
                case 'ArrowUp': 
                    this.moveState.forward = true; 
                    event.preventDefault(); 
                    break;
                case 'ArrowDown': 
                    this.moveState.backward = true; 
                    event.preventDefault(); 
                    break;
                case 'ArrowLeft': 
                    this.moveState.left = true; 
                    event.preventDefault(); 
                    break;
                case 'ArrowRight': 
                    this.moveState.right = true; 
                    event.preventDefault(); 
                    break;
                case 'Space': 
                    event.preventDefault();
                    this.jump(); 
                    break;
                case 'KeyF':
                    this.toggleCameraMode(); 
                    break;
                case 'KeyV':
                    if (this.cameraMode === 'follow') {
                        this.toggleCameraView();
                    }
                    break;
                case 'Escape':
                    if (this.cameraMode === 'follow') {
                        this.switchToFreeCamera();
                    }
                    break;
                // Emote keys
                case 'Digit1': this.showEmote('😊'); break;
                case 'Digit2': this.showEmote('👋'); break;
                case 'Digit3': this.showEmote('❤️'); break;
                case 'Digit4': this.showEmote('😮'); break;
                case 'Digit5': this.showEmote('💬'); break;
                case 'Digit6': this.showEmote('⚡'); break;
            }
        });

        document.addEventListener('keyup', (event) => {
            switch (event.code) {
                case 'ArrowUp': 
                    this.moveState.forward = false; 
                    break;
                case 'ArrowDown': 
                    this.moveState.backward = false; 
                    break;
                case 'ArrowLeft': 
                    this.moveState.left = false; 
                    break;
                case 'ArrowRight': 
                    this.moveState.right = false; 
                    break;
            }
        });
        
        // Listen for emote button clicks from HTML
        document.addEventListener('emote-selected', (event) => {
            this.showEmote(event.detail);
        });
        
        // Mouse drag for camera rotation
        this.renderer.domElement.addEventListener('mousedown', (event) => {
            if (this.cameraMode === 'follow') {
                this.isDragging = true;
                this.previousMousePosition = { x: event.clientX, y: event.clientY };
            } else {
                this.handlePlayerSelection(event);
            }
        });

        this.renderer.domElement.addEventListener('mousemove', (event) => {
            if (this.isDragging && this.cameraMode === 'follow') {
                const deltaX = event.clientX - this.previousMousePosition.x;
                const deltaY = event.clientY - this.previousMousePosition.y;
                
                this.cameraAngle -= deltaX * 0.005;
                this.cameraPitch = Math.max(-0.5, Math.min(1.2, this.cameraPitch + deltaY * 0.003));
                
                this.previousMousePosition = { x: event.clientX, y: event.clientY };
            }
        });

        this.renderer.domElement.addEventListener('mouseup', () => {
            this.isDragging = false;
        });
    }

    createSelectionIndicator() {
        const geometry = new THREE.RingGeometry(1, 1.2, 32);
        const material = new THREE.MeshBasicMaterial({ 
            color: 0xFFFF00, 
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.8
        });
        this.selectionRing = new THREE.Mesh(geometry, material);
        this.selectionRing.rotation.x = -Math.PI / 2;
        this.selectionRing.visible = false;
        this.scene.add(this.selectionRing);
    }

    handlePlayerSelection(event) {
        if (this.cameraMode === 'follow') return;

        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

        this.raycaster.setFromCamera(this.mouse, this.camera);

        const playerMeshes = this.players.map(p => p.mesh);
        const intersects = this.raycaster.intersectObjects(playerMeshes, true);

        if (intersects.length > 0) {
            const clickedMesh = intersects[0].object;
            let selectedPlayer = null;

            for (let player of this.players) {
                if (player.mesh === clickedMesh || player.mesh.children.includes(clickedMesh)) {
                    selectedPlayer = player;
                    break;
                }
                let parent = clickedMesh.parent;
                while (parent) {
                    if (parent === player.mesh) {
                        selectedPlayer = player;
                        break;
                    }
                    parent = parent.parent;
                }
                if (selectedPlayer) break;
            }

            if (selectedPlayer) {
                this.selectPlayer(selectedPlayer);
            }
        }
    }

    selectPlayer(player) {
        if (this.controlledPlayer) {
            this.controlledPlayer.setControlled(false);
        }

        this.controlledPlayer = player;
        this.controlledPlayer.setControlled(true);
        
        // Initialize camera angle to behind player
        this.cameraAngle = player.mesh.rotation.y;
        this.cameraPitch = 0.3;
        
        this.cameraMode = 'follow';
        this.controls.enabled = false;

        this.selectionRing.visible = true;
        this.updateSelectionRing();
        
        // Show camera hint
        const cameraHint = document.getElementById('camera-hint');
        if (cameraHint) {
            cameraHint.classList.add('active');
            setTimeout(() => cameraHint.classList.remove('active'), 3000);
        }

        console.log(`🎮 Selected player at position (${Math.round(player.mesh.position.x)}, ${Math.round(player.mesh.position.z)})`);
        this.updateInfoPanel();
    }

    updateSelectionRing() {
        if (this.controlledPlayer && this.selectionRing.visible) {
            this.selectionRing.position.copy(this.controlledPlayer.mesh.position);
            this.selectionRing.position.y = 0.1;
            
            const scale = 1 + Math.sin(Date.now() * 0.003) * 0.1;
            this.selectionRing.scale.set(scale, scale, 1);
        }
    }

    toggleCameraMode() {
        if (this.cameraMode === 'free') {
            if (this.controlledPlayer) {
                this.cameraMode = 'follow';
                this.controls.enabled = false;
                console.log('📷 Camera: Follow mode');
            } else {
                console.log('⚠️ Select a player first (click on one)');
            }
        } else {
            this.switchToFreeCamera();
        }
        this.updateInfoPanel();
    }

    switchToFreeCamera() {
        this.cameraMode = 'free';
        this.controls.enabled = true;
        
        if (this.controlledPlayer) {
            this.controlledPlayer.setControlled(false);
            this.controlledPlayer = null;
        }
        
        this.selectionRing.visible = false;
        console.log('📷 Camera: Free mode');
        this.updateInfoPanel();
    }

    toggleCameraView() {
        if (this.cameraMode !== 'follow') return;
        
        this.cameraView = this.cameraView === 'thirdPerson' ? 'firstPerson' : 'thirdPerson';
        
        // Adjust camera distances for each view
        if (this.cameraView === 'firstPerson') {
            this.cameraDistance = 1;
            this.cameraHeight = 2;
        } else {
            this.cameraDistance = 15;
            this.cameraHeight = 8;
        }
        
        console.log(`📷 Camera: ${this.cameraView === 'thirdPerson' ? '3rd' : '1st'} person view`);
        this.updateInfoPanel();
    }

    jump() {
        if (this.controlledPlayer && this.cameraMode === 'follow') {
            const originalY = this.controlledPlayer.mesh.position.y;
            this.controlledPlayer.mesh.position.y = originalY + 2;
            
            setTimeout(() => {
                if (this.controlledPlayer) {
                    this.controlledPlayer.mesh.position.y = originalY;
                }
            }, 500);
        }
    }

    showEmote(emote) {
        if (!this.controlledPlayer || this.cameraMode !== 'follow') {
            console.log('⚠️ Select a player first to show emotes!');
            return;
        }

        this.createEmoteBubble(this.controlledPlayer, emote);
        
        // Notify nearby players
        this.notifyNearbyPlayers(this.controlledPlayer, emote);
    }

    createEmoteBubble(player, emote) {
        // Create a canvas texture for the emote
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');
        
        // Draw bubble background
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.beginPath();
        ctx.arc(64, 64, 60, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw border
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 3;
        ctx.stroke();
        
        // Draw emote
        ctx.font = 'bold 80px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(emote, 64, 64);
        
        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.SpriteMaterial({ 
            map: texture,
            transparent: true
        });
        const sprite = new THREE.Sprite(material);
        sprite.scale.set(2, 2, 1);
        
        // Position above player
        sprite.position.copy(player.mesh.position);
        sprite.position.y += 4;
        
        this.scene.add(sprite);
        
        // Store emote data
        const emoteData = {
            sprite: sprite,
            player: player,
            startTime: Date.now(),
            duration: 3000
        };
        
        this.activeEmotes.push(emoteData);
        
        console.log(`${emote} emote shown!`);
    }

    notifyNearbyPlayers(sourcePlayer, emote) {
        const notificationRadius = 20;
        
        this.players.forEach(player => {
            if (player === sourcePlayer) return;
            
            const distance = player.mesh.position.distanceTo(sourcePlayer.mesh.position);
            
            if (distance < notificationRadius) {
                // Create a smaller notification bubble for nearby players
                setTimeout(() => {
                    this.createResponseEmote(player, emote);
                }, 500 + Math.random() * 1000);
            }
        });
    }

    createResponseEmote(player, originalEmote) {
        // Random response emotes
        const responses = {
            '😊': ['😊', '👋', '❤️'],
            '👋': ['👋', '😊'],
            '❤️': ['❤️', '😊'],
            '😮': ['😮', '😊'],
            '💬': ['💬', '👋'],
            '⚡': ['⚡', '😮']
        };
        
        const possibleResponses = responses[originalEmote] || ['😊'];
        const response = possibleResponses[Math.floor(Math.random() * possibleResponses.length)];
        
        this.createEmoteBubble(player, response);
    }

    updateEmotes(deltaTime) {
        // Update and remove expired emotes
        for (let i = this.activeEmotes.length - 1; i >= 0; i--) {
            const emote = this.activeEmotes[i];
            const elapsed = Date.now() - emote.startTime;
            
            // Follow player position
            emote.sprite.position.copy(emote.player.mesh.position);
            emote.sprite.position.y += 4;
            
            // Animate (bob up and down)
            emote.sprite.position.y += Math.sin(elapsed * 0.005) * 0.2;
            
            // Fade out in last second
            if (elapsed > emote.duration - 1000) {
                emote.sprite.material.opacity = (emote.duration - elapsed) / 1000;
            }
            
            // Remove expired emotes
            if (elapsed > emote.duration) {
                this.scene.remove(emote.sprite);
                this.activeEmotes.splice(i, 1);
            }
        }
    }

    async createEnvironment() {
        this.environment = new Environment(this.scene);
        this.createAnimals();
        this.createVillage();
        this.createPlayers();
        this.setupInteractions();
    }

    createVillage() {
        this.createResidentialArea(-40, -30, 25, 20, 15);
        this.createResidentialArea(30, 40, 12, 15, 8);
        this.createRichNeighborhood(-60, 50, 8);
        this.createCattleFarmArea(80, -60);
        this.createVillageCenter(0, 0);
        this.createScatteredFarms();
    }

    createResidentialArea(centerX, centerZ, width, height, houseCount) {
        const houseTypes = ['small', 'medium', 'small', 'small', 'medium'];
        
        for (let i = 0; i < houseCount; i++) {
            const type = houseTypes[Math.floor(Math.random() * houseTypes.length)];
            const house = new House(type);
            
            const x = centerX + (Math.random() - 0.5) * width;
            const z = centerZ + (Math.random() - 0.5) * height;
            
            house.mesh.position.set(x, 0, z);
            house.mesh.rotation.y = Math.random() * Math.PI;
            this.scene.add(house.mesh);
            this.entities.push(house);
            
            // Add collision box
            this.addCollisionBox(house.mesh, type);
        }
    }

    createRichNeighborhood(centerX, centerZ, houseCount) {
        for (let i = 0; i < houseCount; i++) {
            const house = new House('rich');
            
            const angle = (i / houseCount) * Math.PI * 2;
            const radius = 15 + Math.random() * 10;
            const x = centerX + Math.cos(angle) * radius;
            const z = centerZ + Math.sin(angle) * radius;
            
            house.mesh.position.set(x, 0, z);
            house.mesh.rotation.y = angle + Math.PI;
            this.scene.add(house.mesh);
            this.entities.push(house);
            
            this.addCollisionBox(house.mesh, 'rich');
        }
    }

    createCattleFarmArea(centerX, centerZ) {
        const cattleFarm = Structures.createCattleFarm(centerX, centerZ, 25, 20);
        this.scene.add(cattleFarm);
        this.entities.push({ mesh: cattleFarm });
        
        // Add collision for cattle farm
        this.addStructureCollision(centerX, centerZ, 25, 20);
        
        if (this.animals && this.animals.length > 0) {
            this.animals.forEach((animal, index) => {
                const rows = 5;
                const cols = 5;
                const spacing = 3;
                
                const row = Math.floor(index / cols);
                const col = index % cols;
                
                const x = centerX + (col - 2) * spacing;
                const z = centerZ + (row - 2) * spacing;
                
                animal.mesh.position.set(x, 0, z);
                animal.setupBehavior();
                
                if (animal.type !== 'sheep' && animal.type !== 'rabbit') {
                    animal.type = 'sheep';
                }
            });
        }
    }

    createVillageCenter(centerX, centerZ) {
        const church = Structures.createChurch(0, 50);
        this.scene.add(church);
        this.interactiveObjects.push(church);
        this.addStructureCollision(0, 50, 12, 8);

        for (let i = -3; i <= 3; i++) {
            const tower = Structures.createElectricTower(centerX + i * 30, centerZ - 40);
            this.scene.add(tower);
            this.entities.push({ mesh: tower });
            this.addStructureCollision(centerX + i * 30, centerZ - 40, 4, 4);
        }
        
        const well1 = Structures.createWell(centerX - 20, centerZ + 15);
        const well2 = Structures.createWell(centerX + 25, centerZ - 10);
        this.scene.add(well1);
        this.scene.add(well2);
        this.entities.push({ mesh: well1 }, { mesh: well2 });
        this.addStructureCollision(centerX - 20, centerZ + 15, 4, 4);
        this.addStructureCollision(centerX + 25, centerZ - 10, 4, 4);
        
        const windmill = Structures.createWindmill(centerX + 40, centerZ + 30);
        this.scene.add(windmill);
        this.entities.push({ 
            mesh: windmill, 
            update: (delta) => {
                if (windmill.userData.blades) {
                    windmill.userData.blades.rotation.y += delta * 0.5;
                }
            }
        });
        this.addStructureCollision(centerX + 40, centerZ + 30, 3, 3);
        
        for (let i = -1; i <= 1; i++) {
            const stall = Structures.createMarketStall(centerX + i * 8, centerZ + 25);
            this.scene.add(stall);
            this.entities.push({ mesh: stall });
            this.addStructureCollision(centerX + i * 8, centerZ + 25, 4, 3);
        }
    }

    createScatteredFarms() {
        const farmPositions = [
            [-80, -80], [90, -90], [-70, 70], [100, 60], [-90, 100]
        ];
        
        farmPositions.forEach(pos => {
            const farm = new House('farm');
            farm.mesh.position.set(pos[0], 0, pos[1]);
            farm.mesh.rotation.y = Math.random() * Math.PI;
            this.scene.add(farm.mesh);
            this.entities.push(farm);
            this.addCollisionBox(farm.mesh, 'farm');
        });
    }

    addCollisionBox(mesh, type) {
        const sizes = {
            'small': { width: 6, depth: 5 },
            'medium': { width: 8, depth: 7 },
            'large': { width: 12, depth: 8 },
            'rich': { width: 15, depth: 10 },
            'farm': { width: 18, depth: 8 }
        };
        
        const size = sizes[type] || { width: 6, depth: 5 };
        
        this.collisionObjects.push({
            position: mesh.position.clone(),
            width: size.width,
            depth: size.depth,
            rotation: mesh.rotation.y
        });
    }

    addStructureCollision(x, z, width, depth) {
        this.collisionObjects.push({
            position: new THREE.Vector3(x, 0, z),
            width: width,
            depth: depth,
            rotation: 0
        });
    }

    checkCollision(newPosition, radius = 2) {
        for (let obj of this.collisionObjects) {
            const halfWidth = obj.width / 2 + radius;
            const halfDepth = obj.depth / 2 + radius;
            
            const dx = Math.abs(newPosition.x - obj.position.x);
            const dz = Math.abs(newPosition.z - obj.position.z);
            
            if (dx < halfWidth && dz < halfDepth) {
                return true;
            }
        }
        return false;
    }

    createPlayers() {
        const playerPositions = [
            [0, 0], [-15, -12], [12, -15], [-28, 18], 
            [22, 25], [5, -25], [-35, -8], [18, 8]
        ];

        playerPositions.forEach((pos, index) => {
            const player = new Player();
            player.mesh.position.set(pos[0], 0, pos[1]);
            player.mesh.rotation.y = Math.random() * Math.PI * 2;
            this.scene.add(player.mesh);
            this.players.push(player);
        });

        console.log(`🎮 Created ${this.players.length} players. Click to select!`);
    }

    createAnimals() {
        this.animals = [];
        
        for (let i = 0; i < 25; i++) {
            const type = Math.random() > 0.3 ? 'sheep' : 'rabbit';
            const animal = new Animal(type);
            animal.mesh.position.set(0, 0, 0);
            this.scene.add(animal.mesh);
            this.animals.push(animal);
            this.entities.push(animal);
        }
    }

    updateMovement(deltaTime) {
        if (this.cameraMode === 'follow' && this.controlledPlayer) {
            const oldPosition = this.controlledPlayer.mesh.position.clone();
            
            if (this.controlledPlayer.update) {
                this.controlledPlayer.update(deltaTime, this.moveState);
            }
            
            if (this.checkCollision(this.controlledPlayer.mesh.position)) {
                this.controlledPlayer.mesh.position.copy(oldPosition);
            }
            
            const playerPos = this.controlledPlayer.mesh.position;
            
            const horizontalDistance = this.cameraDistance * Math.cos(this.cameraPitch);
            const verticalDistance = this.cameraDistance * Math.sin(this.cameraPitch);
            
            const targetCameraPos = new THREE.Vector3(
                playerPos.x - Math.sin(this.cameraAngle) * horizontalDistance,
                playerPos.y + verticalDistance + this.cameraHeight,
                playerPos.z - Math.cos(this.cameraAngle) * horizontalDistance
            );
            
            const targetLookAt = new THREE.Vector3(
                playerPos.x,
                playerPos.y + 2,
                playerPos.z
            );
            
            this.camera.position.lerp(targetCameraPos, this.cameraSmoothing);
            
            const currentTarget = new THREE.Vector3();
            this.camera.getWorldDirection(currentTarget);
            currentTarget.multiplyScalar(10).add(this.camera.position);
            currentTarget.lerp(targetLookAt, this.cameraSmoothing * 1.5);
            this.camera.lookAt(currentTarget);
            
            this.playerPosition.copy(playerPos);
            
        } else {
            this.controls.enabled = true;
            
            const moveSpeed = 30 * deltaTime;
            const moveVector = new THREE.Vector3();

            if (this.moveState.forward) moveVector.z -= moveSpeed;
            if (this.moveState.backward) moveVector.z += moveSpeed;
            if (this.moveState.left) moveVector.x -= moveSpeed;
            if (this.moveState.right) moveVector.x += moveSpeed;

            moveVector.applyQuaternion(this.camera.quaternion);
            moveVector.y = 0;

            this.camera.position.add(moveVector);
            this.playerPosition.add(moveVector);
            this.controls.target.add(moveVector);
        }

        this.terrainManager.updateTerrain(this.playerPosition);
        
        if (this.controlledPlayer) {
            this.updateSelectionRing();
        }
    }

    updateInfoPanel() {
        const info = document.getElementById('info');
        const status = document.getElementById('status');
        const emotePanel = document.getElementById('emote-panel');
        
        if (info) {
            let text = 'Three.js Infinite Landscape\n\n';
            
            if (this.cameraMode === 'free') {
                text += '🎥 FREE CAMERA MODE\n';
                text += '• Mouse: Rotate view\n';
                text += '• Scroll: Zoom\n';
                text += '• Arrow Keys: Move camera\n';
                text += '• Click player: Select\n';
                text += '• ' + this.players.length + ' players available';
            } else {
                text += '🎮 PLAYER CONTROL MODE\n';
                text += '• Arrow Keys: Move player\n';
                text += '• Mouse Drag: Rotate camera\n';
                text += '• Space: Jump\n';
                text += '• F: Free camera\n';
                text += '• V: Toggle view\n';
                text += '• ESC: Exit control\n';
                text += '• 1-6: Show emotes\n';
                text += '• View: ' + (this.cameraView === 'thirdPerson' ? '3rd' : '1st') + ' person\n\n';
                text += 'Emotes: 1-Happy 2-Wave 3-Love 4-Surprise 5-Talk 6-Excited';
            }
            
            info.textContent = text;
        }
        
        if (status) {
            if (this.cameraMode === 'free') {
                status.textContent = '🎥 FREE CAMERA';
                status.className = 'status free-cam';
            } else {
                const viewType = this.cameraView === 'thirdPerson' ? '3RD' : '1ST';
                status.textContent = '🎮 PLAYER CONTROL - ' + viewType + ' PERSON';
                status.className = 'status follow-cam';
            }
        }
        
        if (emotePanel) {
            if (this.cameraMode === 'follow') {
                emotePanel.classList.add('active');
            } else {
                emotePanel.classList.remove('active');
            }
        }
    }

    hideLoadingScreen() {
        const loadingElement = document.getElementById('loading');
        if (loadingElement) {
            loadingElement.style.display = 'none';
        }
    }

    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        const deltaTime = Math.min(0.1, this.clock ? this.clock.getDelta() : 0.016);
        if (!this.clock) this.clock = new THREE.Clock();
        
        this.updateMovement(deltaTime);
        this.controls.update();
        
        if (this.environment && this.environment.update) {
            this.environment.update(deltaTime);
        }
        
        this.entities.forEach(entity => {
            if (entity.update) entity.update(deltaTime);
        });
        
        this.updateEmotes(deltaTime);

        this.renderer.render(this.scene, this.camera);
    }

    setupInteractions() {
        document.addEventListener('keydown', (event) => this.handleKeyPress(event));
    }

    handleKeyPress(event) {
        // Additional key interactions
    }

    ringBell(bell) {
        const originalY = bell.position.y;
        let ringCount = 0;
        
        const ring = () => {
            bell.position.y = originalY + Math.sin(Date.now() * 0.1) * 0.3;
            ringCount++;
            
            if (ringCount < 20) {
                requestAnimationFrame(ring);
            } else {
                bell.position.y = originalY;
            }
        };
        
        ring();
        console.log('🔔 Bell ringing!');
    }
}