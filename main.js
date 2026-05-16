// main.js
let scene, camera, renderer;
let clock = new THREE.Clock();
let player;
let platformSystem;
let collectibleSystem;
let obstacleSystem;
let score = 0;
let gameActive = true;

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

    // Create platform system
    platformSystem = PlatformSystem(scene);
    platformSystem.init();
    // Make platformSystem globally accessible for other systems
    window.platformSystem = platformSystem;

    // Create collectible system
    collectibleSystem = CollectibleSystem();

    // Create obstacle system
    obstacleSystem = ObstacleSystem();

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
    if (collectibleSystem.checkCollection(updatedPlayerPos)) {
        // Increase score
        score++;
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

init();
animate();