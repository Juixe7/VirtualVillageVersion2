import * as THREE from 'three';

export class Player {
    constructor() {
        this.mesh = new THREE.Group();
        this.isControlled = false;
        this.moveSpeed = 10;
        this.rotationSpeed = 4;
        this.velocity = new THREE.Vector3();
        this.targetRotation = 0;
        this.smoothRotation = true;
        
        this.createPlayerModel();
        this.setupAnimations();
    }

    createPlayerModel() {
        // Body
        const bodyGeometry = new THREE.CapsuleGeometry(0.4, 1.2, 4, 8);
        const bodyMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xFF0000,
            flatShading: true
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 1.1;
        body.castShadow = true;
        this.mesh.add(body);
        this.body = body;

        // Head
        const headGeometry = new THREE.SphereGeometry(0.35, 16, 16);
        const headMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xFFD700,
            flatShading: true
        });
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.y = 2.2;
        head.castShadow = true;
        this.mesh.add(head);
        this.head = head;

        // Arms
        const armGeometry = new THREE.CapsuleGeometry(0.12, 0.8, 4, 8);
        const armMaterial = new THREE.MeshLambertMaterial({ color: 0xFF0000 });
        
        const leftArm = new THREE.Mesh(armGeometry, armMaterial);
        leftArm.position.set(-0.5, 1.4, 0);
        leftArm.rotation.z = Math.PI / 6;
        leftArm.castShadow = true;
        this.mesh.add(leftArm);
        this.leftArm = leftArm;
        
        const rightArm = new THREE.Mesh(armGeometry, armMaterial);
        rightArm.position.set(0.5, 1.4, 0);
        rightArm.rotation.z = -Math.PI / 6;
        rightArm.castShadow = true;
        this.mesh.add(rightArm);
        this.rightArm = rightArm;

        // Legs
        const legGeometry = new THREE.CapsuleGeometry(0.15, 0.9, 4, 8);
        const legMaterial = new THREE.MeshLambertMaterial({ color: 0xCC0000 });
        
        const leftLeg = new THREE.Mesh(legGeometry, legMaterial);
        leftLeg.position.set(-0.2, 0.45, 0);
        leftLeg.castShadow = true;
        this.mesh.add(leftLeg);
        this.leftLeg = leftLeg;
        
        const rightLeg = new THREE.Mesh(legGeometry, legMaterial);
        rightLeg.position.set(0.2, 0.45, 0);
        rightLeg.castShadow = true;
        this.mesh.add(rightLeg);
        this.rightLeg = rightLeg;

        // Eyes
        const eyeGeometry = new THREE.SphereGeometry(0.05, 8, 8);
        const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
        
        const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        leftEye.position.set(-0.15, 0.1, 0.3);
        head.add(leftEye);
        
        const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        rightEye.position.set(0.15, 0.1, 0.3);
        head.add(rightEye);

        // Simple smile
        const mouthGeometry = new THREE.TorusGeometry(0.1, 0.02, 8, 8, Math.PI);
        const mouthMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
        const mouth = new THREE.Mesh(mouthGeometry, mouthMaterial);
        mouth.position.set(0, -0.05, 0.3);
        mouth.rotation.x = Math.PI / 6;
        head.add(mouth);

        this.mesh.castShadow = true;
        this.mesh.userData.isPlayer = true;
    }

    setControlled(controlled) {
        this.isControlled = controlled;
        
        // Visual feedback
        if (this.body) {
            this.body.material.color.set(controlled ? 0xFF0000 : 0xFF6666);
            this.body.material.emissive = new THREE.Color(controlled ? 0x330000 : 0x000000);
        }
        
        if (this.leftArm) this.leftArm.material.color.set(controlled ? 0xFF0000 : 0xFF6666);
        if (this.rightArm) this.rightArm.material.color.set(controlled ? 0xFF0000 : 0xFF6666);
        if (this.leftLeg) this.leftLeg.material.color.set(controlled ? 0xCC0000 : 0xFF8888);
        if (this.rightLeg) this.rightLeg.material.color.set(controlled ? 0xCC0000 : 0xFF8888);
    }

    update(deltaTime, moveState) {
        if (!this.isControlled || !moveState) return;

        // Calculate movement direction based on WASD input
        const moveVector = new THREE.Vector3();
        
        if (moveState.forward) moveVector.z -= 1;
        if (moveState.backward) moveVector.z += 1;
        if (moveState.left) moveVector.x -= 1;
        if (moveState.right) moveVector.x += 1;

        // Check if player is moving
        const isMoving = moveVector.length() > 0;

        if (isMoving) {
            // Normalize to prevent faster diagonal movement
            moveVector.normalize();
            
            // Calculate target rotation based on movement direction
            this.targetRotation = Math.atan2(moveVector.x, moveVector.z);
            
            // Smoothly rotate towards target
            let rotationDiff = this.targetRotation - this.mesh.rotation.y;
            
            // Normalize rotation difference to shortest path
            while (rotationDiff > Math.PI) rotationDiff -= Math.PI * 2;
            while (rotationDiff < -Math.PI) rotationDiff += Math.PI * 2;
            
            // Apply smooth rotation
            if (this.smoothRotation) {
                this.mesh.rotation.y += rotationDiff * this.rotationSpeed * deltaTime;
            } else {
                this.mesh.rotation.y = this.targetRotation;
            }
            
            // Move forward in the direction player is facing
            const forward = new THREE.Vector3(
                Math.sin(this.mesh.rotation.y),
                0,
                Math.cos(this.mesh.rotation.y)
            );
            
            // Apply movement
            const movement = forward.multiplyScalar(this.moveSpeed * deltaTime);
            this.mesh.position.add(movement);
            
            // Walking animation
            this.animateWalking(deltaTime);
        } else {
            // Reset animation when not moving
            this.resetAnimation();
        }
    }

    animateWalking(deltaTime) {
        this.animationTime += deltaTime * 10;
        
        // Bob up and down
        const bounce = Math.abs(Math.sin(this.animationTime)) * 0.15;
        this.body.position.y = 1.1 + bounce;
        this.head.position.y = 2.2 + bounce;
        
        // Swing arms opposite to legs
        const armSwing = Math.sin(this.animationTime) * 0.4;
        this.leftArm.rotation.x = armSwing;
        this.rightArm.rotation.x = -armSwing;
        
        // Swing legs
        const legSwing = Math.sin(this.animationTime) * 0.5;
        this.leftLeg.rotation.x = legSwing;
        this.rightLeg.rotation.x = -legSwing;
        
        // Add slight body tilt while walking
        this.body.rotation.x = Math.sin(this.animationTime * 0.5) * 0.05;
    }

    resetAnimation() {
        // Smoothly return to idle pose
        this.body.position.y += (1.1 - this.body.position.y) * 0.15;
        this.head.position.y += (2.2 - this.head.position.y) * 0.15;
        
        this.leftArm.rotation.x *= 0.85;
        this.rightArm.rotation.x *= 0.85;
        this.leftLeg.rotation.x *= 0.85;
        this.rightLeg.rotation.x *= 0.85;
        this.body.rotation.x *= 0.85;
    }

    setupAnimations() {
        this.animationTime = 0;
        this.animationState = 'idle';
    }
}