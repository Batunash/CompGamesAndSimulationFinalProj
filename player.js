// player.js
const Player = function() {
    // List of available animals for variety
    const animals = [
        'beaver', 'bee', 'bunny', 'cat', 'caterpillar', 'chick', 'cow',
        'crab', 'deer', 'dog', 'elephant', 'fish', 'fox', 'giraffe',
        'hog', 'koala', 'lion', 'monkey', 'panda', 'parrot',
        'penguin', 'pig', 'polar', 'tiger'
    ];

    // Randomly select an animal name
    const selectedAnimal = animals[Math.floor(Math.random() * animals.length)];
    console.log('Player animal:', selectedAnimal);

    // Animal color themes (body, head) - kept for potential future use or compatibility
    const colorThemes = {
        'beaver': [0x8d6e63, 0x8d6e63],
        'bee': [0xffeb3b, 0x212121],
        'bunny': [0xf5f5f5, 0xf5f5f5],
        'cat': [0x9e9e9e, 0xf5f5f5],
        'caterpillar': [0x4caf50, 0x8bc34a],
        'chick': [0xffeb3b, 0xff9800],
        'cow': [0xf5f5f5, 0x212121],
        'crab': [0xe91e63, 0xc2185b],
        'deer': [0x795548, 0x8d6e63],
        'dog': [0x795548, 0xd7ccc8],
        'elephant': [0x90a4ae, 0xb0bec5],
        'fish': [0x00bcd4, 0x03a9f4],
        'fox': [0xff5722, 0xfff3e0],
        'giraffe': [0xffa726, 0xffcc80],
        'hog': [0xffcdd2, 0xef9a9a],
        'koala': [0x9e9e9e, 0x616161],
        'lion': [0xff9800, 0xffcc80],
        'monkey': [0x795548, 0xd7ccc8],
        'panda': [0xf5f5f5, 0x212121],
        'parrot': [0x4caf50, 0xf44336],
        'penguin': [0x212121, 0xffffff],
        'pig': [0xffcdd2, 0xf48fb1],
        'polar': [0xf5f5f5, 0xf5f5f5],
        'tiger': [0xff9800, 0x212121]
    };
    const theme = colorThemes[selectedAnimal] || [0x4caf50, 0xf5f5f5];
    const bodyColor = theme[0];
    const headColor = theme[1];

    // Create player group
    const group = new THREE.Group();

    // Load and add the 3D animal model from cache
    const animalModelKey = `animal-${selectedAnimal}`;
    if (window.modelsCache && window.modelsCache[animalModelKey]) {
        // Clone the cached model to avoid modifying the original
        const animalModel = window.modelsCache[animalModelKey].clone();

        // Scale the model to fit the game (adjust as needed)
        // Original player size was roughly 0.6x0.7x0.5 (width/height/depth)
        animalModel.scale.set(0.5, 0.5, 0.5);

        // Position the model appropriately (adjust based on model's origin)
        animalModel.position.y = 0; // Adjust if needed based on model

        // Enable shadows
        animalModel.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });

        group.add(animalModel);
    } else {
        // Fallback to original primitive geometry if model not found
        console.warn(`Animal model not found for ${selectedAnimal}, using fallback geometry`);

        // Main body (fallback)
        const bodyGeometry = new THREE.BoxGeometry(0.6, 0.7, 0.5);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: bodyColor,
            emissive: bodyColor,
            emissiveIntensity: 0.2
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 0;
        body.castShadow = true;
        group.add(body);

        // Head (fallback)
        const headGeometry = new THREE.BoxGeometry(0.4, 0.4, 0.4);
        const headMaterial = new THREE.MeshStandardMaterial({
            color: headColor,
            emissive: 0x333333,
            emissiveIntensity: 0.1
        });
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.y = 0.6;
        head.castShadow = true;
        group.add(head);

        // Eyes (fallback)
        const eyeGeometry = new THREE.BoxGeometry(0.08, 0.08, 0.05);
        const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });

        const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        leftEye.position.set(-0.1, 0.65, 0.18);
        group.add(leftEye);

        const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        rightEye.position.set(0.1, 0.65, 0.18);
        group.add(rightEye);
    }

    const mesh = group;
    mesh.position.set(0, 2, 0);

    // Animation state
    let walkTime = 0;

    // Physics properties
    const position = new THREE.Vector3(0, 2, 0);
    const velocity = new THREE.Vector3(0, 0, 0);
    const acceleration = new THREE.Vector3(0, -15, 0); // Gravity
    let isOnGround = false;

    function update(deltaTime, inputMovement) {
        // Apply horizontal movement
        velocity.x = inputMovement.x;
        velocity.z = inputMovement.z;

        // Rotate player to face the direction of movement
        if (inputMovement.x !== 0 || inputMovement.z !== 0) {
            // Calculate angle based on movement direction
            const angle = Math.atan2(inputMovement.x, inputMovement.z);
            mesh.rotation.y = angle;

            // Walking animation - bob up and down
            walkTime += deltaTime * 8;
            const bobAmount = Math.sin(walkTime) * 0.12;
        } else {
            // Return to idle position
            walkTime = 0;
        }

        // Apply jump if on ground and jump pressed
        if (isOnGround && InputSystem.getJump()) {
            velocity.y = 6;
            isOnGround = false;
        }

        // Apply gravity
        velocity.y += acceleration.y * deltaTime;

        // Update position
        position.addScaledVector(velocity, deltaTime);

        // Update mesh position with optional bobbing
        if (mesh) {
            let finalY = position.y;
            if ((inputMovement.x !== 0 || inputMovement.z !== 0) && isOnGround) {
                // Apply walking bob only when on ground
                finalY += Math.sin(walkTime) * 0.12;
            }
            mesh.position.set(position.x, finalY, position.z);
        }
    }

    function setOnGround(value) {
        isOnGround = value;
    }

    function getMesh() {
        return mesh;
    }

    function getPosition() {
        return position.clone();
    }

    function setPosition(pos) {
        position.copy(pos);
        if (mesh) {
            mesh.position.copy(pos);
        }
    }

    function getAnimal() {
        return selectedAnimal;
    }

    return { update, getMesh, getPosition, setPosition, setOnGround, getAnimal };
};