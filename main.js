// main.js
let scene, camera, renderer;
let clock = new THREE.Clock();
let player;
let platformSystem;
let collectibleSystem;
let obstacleSystem;
let score = 0;
let gameActive = true;

// Asset Management
window.modelsCache = {};
const loader = new THREE.GLTFLoader();

// Audio Manager
const audio = {
    bgm: null,
    jump: null,
    collect: null,
    hit: null,
    fall: null,
    initialized: false
};

function initAudio() {
    if (audio.initialized) return;

    try {
        audio.jump = new Audio('Assets/Jump 2.wav');
        audio.collect = new Audio('Assets/Pickup_coin 2.wav');
        audio.hit = new Audio('Assets/Hit_hurt 1.wav');
        audio.fall = new Audio('Assets/395443__plasterbrain__cartoon-fall.flac');
        audio.bgm = new Audio('Assets/Golden_Path_Ascent.mp3');

        audio.bgm.loop = true;
        audio.bgm.volume = 0.3;

        audio.initialized = true;
    } catch (e) {
        console.log('Audio initialization failed (load game with http server):', e);
    }
}

function playJump() { if (audio.jump) { audio.jump.currentTime = 0; audio.jump.play().catch(() => {}); } }
function playCollect() { if (audio.collect) { audio.collect.currentTime = 0; audio.collect.play().catch(() => {}); } }
function playHit() { if (audio.hit) { audio.hit.currentTime = 0; audio.hit.play().catch(() => {}); } }
function playFall() { if (audio.fall) { audio.fall.currentTime = 0; audio.fall.play().catch(() => {}); } }
function startMusic() { if (audio.bgm) { audio.bgm.play().catch(() => {}); } }
function stopMusic() { if (audio.bgm) { audio.bgm.pause(); audio.bgm.currentTime = 0; } }

function preloadAssets() {
    return new Promise((resolve, reject) => {
        const assetsToLoad = [
            // Base Platform types (for variety)
            { name: 'platform', url: 'Assets/kenney_platformer-kit/Models/GLB format/block-grass.glb' },
            { name: 'platform-snow', url: 'Assets/kenney_platformer-kit/Models/GLB format/block-snow.glb' },
            { name: 'platform-wood', url: 'Assets/kenney_platformer-kit/Models/GLB format/platform.glb' },
            { name: 'platform-fortified', url: 'Assets/kenney_platformer-kit/Models/GLB format/platform-fortified.glb' },
            // Collectible types (various coins and jewels)
            { name: 'collectible', url: 'Assets/kenney_platformer-kit/Models/GLB format/coin-gold.glb' },
            { name: 'collectible-silver', url: 'Assets/kenney_platformer-kit/Models/GLB format/coin-silver.glb' },
            { name: 'collectible-bronze', url: 'Assets/kenney_platformer-kit/Models/GLB format/coin-bronze.glb' },
            { name: 'jewel', url: 'Assets/kenney_platformer-kit/Models/GLB format/jewel.glb' },
            // Obstacle types
            { name: 'obstacle', url: 'Assets/kenney_platformer-kit/Models/GLB format/trap-spikes.glb' },
            { name: 'obstacle-large', url: 'Assets/kenney_platformer-kit/Models/GLB format/trap-spikes-large.glb' },
            { name: 'obstacle-saw', url: 'Assets/kenney_platformer-kit/Models/GLB format/saw.glb' },
            { name: 'obstacle-bomb', url: 'Assets/kenney_platformer-kit/Models/GLB format/bomb.glb' },
            { name: 'obstacle-needle', url: 'Assets/kenney_platformer-kit/Models/GLB format/spike-block.glb' },
            // Plants/Nature (also dangerous!)
            { name: 'plant-spike', url: 'Assets/kenney_platformer-kit/Models/GLB format/flowers-tall.glb' },
            // Player Models - All 24 animals from kenney_cube-pets
            { name: 'animal-beaver', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-beaver.glb' },
            { name: 'animal-bee', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-bee.glb' },
            { name: 'animal-bunny', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-bunny.glb' },
            { name: 'animal-cat', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-cat.glb' },
            { name: 'animal-caterpillar', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-caterpillar.glb' },
            { name: 'animal-chick', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-chick.glb' },
            { name: 'animal-cow', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-cow.glb' },
            { name: 'animal-crab', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-crab.glb' },
            { name: 'animal-deer', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-deer.glb' },
            { name: 'animal-dog', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-dog.glb' },
            { name: 'animal-elephant', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-elephant.glb' },
            { name: 'animal-fish', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-fish.glb' },
            { name: 'animal-fox', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-fox.glb' },
            { name: 'animal-giraffe', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-giraffe.glb' },
            { name: 'animal-hog', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-hog.glb' },
            { name: 'animal-koala', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-koala.glb' },
            { name: 'animal-lion', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-lion.glb' },
            { name: 'animal-monkey', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-monkey.glb' },
            { name: 'animal-panda', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-panda.glb' },
            { name: 'animal-parrot', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-parrot.glb' },
            { name: 'animal-penguin', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-penguin.glb' },
            { name: 'animal-pig', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-pig.glb' },
            { name: 'animal-polar', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-polar.glb' },
            { name: 'animal-tiger', url: 'Assets/kenney_cube-pets_1.0/Models/GLB format/animal-tiger.glb' }
        ];

        let loadedCount = 0;
        const totalAssets = assetsToLoad.length;

        assetsToLoad.forEach(asset => {
            loader.load(
                asset.url,
                (gltf) => {
                    window.modelsCache[asset.name] = gltf.scene;
                    loadedCount++;
                    if (loadedCount === totalAssets) {
                        resolve();
                    }
                },
                (xhr) => {
                    // Loading progress
                    console.log(`${asset.name}: ${((xhr.loaded / xhr.total) * 100).toFixed(2)}% loaded`);
                },
                (error) => {
                    console.error(`Error loading ${asset.name}:`, error);
                    reject(error);
                }
            );
        });
    });
}

function init() {
    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb); // Sky blue background
    window.scene = scene; // Make globally accessible

    // Camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 5, 10);
    camera.lookAt(0, 0, 0);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 7);
    scene.add(directionalLight);

    // Simple Sun
    const sunGeometry = new THREE.CircleGeometry(8, 32);
    const sunMaterial = new THREE.MeshBasicMaterial({ color: 0xffeb3b });
    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    sun.position.set(25, 12, -15);
    scene.add(sun);

    // Simple Clouds
    window.cloudsGroup = new THREE.Group();
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    const cloudPositions = [
        { x: -10, y: 6, z: -8 },
        { x: 8, y: 7, z: -10 },
        { x: -18, y: 5, z: -6 },
        { x: 12, y: 8, z: -12 },
        { x: 0, y: 6, z: -9 }
    ];

    cloudPositions.forEach(pos => {
        const cloud = new THREE.Mesh(new THREE.CircleGeometry(4, 16), cloudMat);
        cloud.position.set(pos.x, pos.y, pos.z);
        window.cloudsGroup.add(cloud);
    });
    scene.add(window.cloudsGroup);

    // Handle window resize
    window.addEventListener('resize', onWindowResize, false);

    // Initialize audio
    initAudio();
    // Browsers require user interaction to play audio, this starts it on first click
    window.addEventListener('click', startMusic, { once: true });
    window.addEventListener('keydown', startMusic, { once: true });

    // Initialize input system
    window.InputSystem.init();

    // Create player
    player = Player();
    scene.add(player.getMesh());

    // Create obstacle system
    obstacleSystem = ObstacleSystem();

    // Create collectible system
    collectibleSystem = CollectibleSystem();

    // Create platform system (after obstacle and collectible systems)
    platformSystem = PlatformSystem(scene);
    platformSystem.setSystems(obstacleSystem, collectibleSystem);
    platformSystem.init();
    // Make platformSystem globally accessible for other systems
    window.platformSystem = platformSystem;

    // Setup restart button
    document.getElementById('restart-button').addEventListener('click', () => {
        location.reload(); // Simple restart for now
    });
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    update(delta);
    render();
}

function update(delta) {
    if (!gameActive) return;

    const movement = InputSystem.getMovement();

    // Animate clouds
    if (window.cloudsGroup) {
        window.cloudsGroup.children.forEach((cloud, i) => {
            cloud.position.x += 0.005 + (i * 0.001);
            if (cloud.position.x > 40) cloud.position.x = -40;
        });
    }

    // Existing update code continues below
    const jumpPressed = InputSystem.getJump();
    // Debug: Log input to verify it's working
    if (movement.x !== 0 || movement.z !== 0 || jumpPressed) {
        console.log('Input:', movement, jumpPressed);
    }
    player.update(delta, movement);

    // Get initial player position
    const initialPlayerPos = player.getPosition();

    // Check platform collision
    const collisionResult = platformSystem.checkCollision(initialPlayerPos);
    if (collisionResult.collided) {
        // Snap player to platform surface
        const newY = collisionResult.platform.bounds.max.y + 0.35; // player radius
        player.setPosition(new THREE.Vector3(initialPlayerPos.x, newY, initialPlayerPos.z));
        player.setOnGround(true); // Player is on ground after landing
    } else {
        // If not colliding with any platform, player is not on ground
        player.setOnGround(false);
    }

    // Get updated player position after collision handling
    const updatedPlayerPos = player.getPosition();

    // Update platform system (generate/remove platforms based on player position)
    platformSystem.update(updatedPlayerPos.x);

    // Check for collectible collection
    const pointsCollected = collectibleSystem.checkCollection(updatedPlayerPos);
    if (pointsCollected > 0) {
        // Increase score by the points value
        score += pointsCollected;
        document.getElementById('score').textContent = score;
        playCollect();
    }

    // Check for obstacle collision (game over)
    if (obstacleSystem.checkCollision(updatedPlayerPos)) {
        playHit();
        gameOver();
    }

    // Check for falling death (if player falls too far below platforms)
    if (updatedPlayerPos.y < -10) {
        playFall();
        gameOver();
    }

    // Update camera to follow player in side view (like original but tracking X)
    camera.position.set(
        updatedPlayerPos.x,   // Same X as player
        5,                    // Fixed height (same as original)
        10                    // Fixed distance (same as original)
    );
    camera.lookAt(
        updatedPlayerPos.x,   // Look at same X as player
        0,                    // Look at ground level (same as original)
        0                     // Look at Z=0 where platforms are
    );

    // Update systems
    collectibleSystem.update(delta);
    obstacleSystem.update(delta);
}

function gameOver() {
    gameActive = false;
    document.getElementById('game-over').style.display = 'block';
    document.getElementById('final-score').textContent = score;
}

function render() {
    renderer.render(scene, camera);
}

// Start the game after assets are loaded
preloadAssets().then(() => {
    console.log('All assets loaded, starting game...');
    init();
    animate();
}).catch(error => {
    console.error('Failed to load assets:', error);
    // Fallback to original initialization if assets fail to load
    init();
    animate();
});