// obstacle.js
const ObstacleSystem = function() {
    const obstacles = [];
    const obstacleWidth = 0.5;
    const obstacleHeight = 1;
    const obstacleDepth = 0.5;
    const spawnInterval = 4; // seconds
    let timeSinceLastSpawn = 0;
    const obstacleSpeed = 2; // units per second, moving along x-axis

    function getPlatformSystem() {
        return window.platformSystem;
    }

    function spawnObstacle() {
        const platformSystem = getPlatformSystem();
        if (!platformSystem) return;
        const platforms = platformSystem.getPlatforms();
        if (!platforms || platforms.length === 0) return;

        // Select a random platform
        const platformIndex = Math.floor(Math.random() * platforms.length);
        const platform = platforms[platformIndex];
        const bounds = platform.bounds;

        // Add variation to spawn X position - can start from left or right side
        const spawnFromLeft = Math.random() > 0.5;
        const x = spawnFromLeft
            ? bounds.min.x - obstacleWidth
            : bounds.max.x + obstacleWidth;
        const z = THREE.MathUtils.randFloat(bounds.min.z, bounds.max.z - obstacleDepth);
        const y = bounds.max.y + obstacleHeight / 2; // On top of platform

        // Distinct obstacle types with bright, visible colors
        const obstacleTypes = [
            { color: 0xc62828 },  // Red - spike/danger
            { color: 0x212121 },  // Black - bomb
            { color: 0x5d4037 }   // Brown - barrel
        ];
        const selectedObstacle = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];

        const geometry = new THREE.BoxGeometry(obstacleWidth, obstacleHeight, obstacleDepth);

        // Material with distinct color
        const material = new THREE.MeshStandardMaterial({
            color: selectedObstacle.color,
            emissive: selectedObstacle.color,
            emissiveIntensity: 0.4  // Higher glow for visibility
        });

        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        window.scene.add(mesh);

        // Move obstacles toward the center
        const velocityX = spawnFromLeft ? obstacleSpeed : -obstacleSpeed;
        obstacles.push({
            mesh,
            position: new THREE.Vector3(x, y, z),
            width: obstacleWidth,
            height: obstacleHeight,
            depth: obstacleDepth,
            velocity: new THREE.Vector3(velocityX, 0, 0)
        });
    }

    function update(deltaTime) {
        timeSinceLastSpawn += deltaTime;
        if (timeSinceLastSpawn >= spawnInterval) {
            spawnObstacle();
            timeSinceLastSpawn = 0;
        }

        // Move obstacles
        for (const obs of obstacles) {
            obs.position.addScaledVector(obs.velocity, deltaTime);
            obs.mesh.position.copy(obs.position);

            // Remove if off screen (past edges of any platform)
            const platformSystem = getPlatformSystem();
            if (platformSystem) {
                const platforms = platformSystem.getPlatforms();
                if (platforms.length > 0) {
                    // Find the overall bounds of all platforms
                    let minX = platforms[0].bounds.min.x - obstacleWidth;
                    let maxX = platforms[0].bounds.max.x + obstacleWidth;

                    for (let i = 1; i < platforms.length; i++) {
                        minX = Math.min(minX, platforms[i].bounds.min.x - obstacleWidth);
                        maxX = Math.max(maxX, platforms[i].bounds.max.x + obstacleWidth);
                    }

                    if (obs.position.x < minX || obs.position.x > maxX) {
                        window.scene.remove(obs.mesh);
                        const index = obstacles.indexOf(obs);
                        if (index > -1) obstacles.splice(index, 1);
                    }
                }
            }
        }
    }

    function checkCollision(playerPos, playerRadius = 0.35) {
        for (const obs of obstacles) {
            // Simple AABB vs sphere
            if (
                playerPos.x > obs.position.x - obs.width/2 - playerRadius &&
                playerPos.x < obs.position.x + obs.width/2 + playerRadius &&
                playerPos.z > obs.position.z - obs.depth/2 - playerRadius &&
                playerPos.z < obs.position.z + obs.depth/2 + playerRadius &&
                playerPos.y > obs.position.y - obs.height/2 - playerRadius &&
                playerPos.y < obs.position.y + obs.height/2 + playerRadius
            ) {
                return true;
            }
        }
        return false;
    }

    return { update, checkCollision };
};