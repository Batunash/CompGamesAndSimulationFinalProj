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

    // Animal color themes (body, head)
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

    // Create player with a 3D character shape - group of boxes
    const group = new THREE.Group();

    // Main body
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

    // Head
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

    // Eyes
    const eyeGeometry = new THREE.BoxGeometry(0.08, 0.08, 0.05);
    const eyeMaterial = new THREE.MeshStandardMaterial({ color: 0x000000 });

    const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    leftEye.position.set(-0.1, 0.65, 0.18);
    group.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    rightEye.position.set(0.1, 0.65, 0.18);
    group.add(rightEye);

    const mesh = group;
    mesh.position.set(0, 2, 0);

    // Physics properties
    const position = new THREE.Vector3(0, 2, 0);
    const velocity = new THREE.Vector3(0, 0, 0);
    const acceleration = new THREE.Vector3(0, -15, 0); // Gravity
    let isOnGround = false;

    function update(deltaTime, inputMovement) {
        // Apply horizontal movement
        velocity.x = inputMovement.x;
        velocity.z = inputMovement.z;

        // Apply jump if on ground and jump pressed
        if (isOnGround && InputSystem.getJump()) {
            velocity.y = 6;
            isOnGround = false;
        }

        // Apply gravity
        velocity.y += acceleration.y * deltaTime;

        // Update position
        position.addScaledVector(velocity, deltaTime);

        // Update mesh position
        if (mesh) {
            mesh.position.copy(position);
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