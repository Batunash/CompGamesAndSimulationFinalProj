// obstacle.js
const ObstacleSystem = function() {
    const obstacles = [];
    const obstacleSpawnChance = 0.5; // 50% chance to spawn obstacle on new platform

    // Obstacle types available
    const obstacleTypes = ['obstacle', 'obstacle-large', 'obstacle-saw', 'obstacle-bomb', 'obstacle-needle', 'plant-spike'];

    function getPlatformSystem() {
        return window.platformSystem;
    }

    function spawnObstacleOnPlatform(platform) {
        const bounds = platform.bounds;

        // Spawn directly on the platform (static position)
        const padding = 0.8;
        const x = THREE.MathUtils.randFloat(bounds.min.x + padding, bounds.max.x - padding);
        const z = THREE.MathUtils.randFloat(bounds.min.z + padding, bounds.max.z - padding);
        // Position obstacle ON TOP of platform surface
        const y = bounds.max.y;

        // Select a random obstacle type
        const obstacleType = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];

        // Create obstacle group to hold the 3D model
        const obstacleGroup = new THREE.Group();

        // Load and add the 3D obstacle model from cache
        if (window.modelsCache && window.modelsCache[obstacleType]) {
            // Clone the cached model to avoid modifying the original
            const obstacleModel = window.modelsCache[obstacleType].clone();

            // Scale the model
            obstacleModel.scale.set(1.0, 1.0, 1.0);

            // Enable shadows
            obstacleModel.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });

            obstacleGroup.add(obstacleModel);
        } else {
            // Fallback to original primitive geometry if model not found
            console.warn(`Obstacle model '${obstacleType}' not found, using fallback geometry`);

            // Different colors for different obstacle types
            let color = 0xc62828; // Default red
            if (obstacleType.includes('saw')) color = 0x757575; // Gray for saw
            if (obstacleType.includes('bomb')) color = 0x212121; // Black for bomb
            if (obstacleType.includes('needle')) color = 0xb71c1c; // Dark red for spike
            if (obstacleType.includes('plant')) color = 0x1b5e20; // Dark green for plant

            const geometry = new THREE.BoxGeometry(0.8, 1, 0.8);

            const material = new THREE.MeshStandardMaterial({
                color: color,
                emissive: color,
                emissiveIntensity: 0.4
            });

            const mesh = new THREE.Mesh(geometry, material);
            obstacleGroup.add(mesh);
        }

        // Position the obstacle
        obstacleGroup.position.set(x, y, z);
        window.scene.add(obstacleGroup);

        // Static obstacle (no velocity)
        obstacles.push({
            mesh: obstacleGroup,
            position: new THREE.Vector3(x, y, z),
            width: 0.8,
            height: 1,
            depth: 0.8,
            platformX: bounds.max.x
        });
    }

    // Public method to call when a new platform is generated
    function onPlatformGenerated(platform) {
        // Don't spawn obstacles on the first platform (player spawn area at x=0)
        // Allow on platforms after x > 6
        if (platform.bounds.max.x <= 6) {
            return;
        }

        // Random chance to spawn an obstacle on this platform
        if (Math.random() < obstacleSpawnChance) {
            spawnObstacleOnPlatform(platform);
        }
    }

    function update(deltaTime) {
        // Static obstacles - no movement needed
        // Only check for removal if platforms are removed (orphaned obstacles)
        const platformSystem = getPlatformSystem();
        if (platformSystem) {
            const platforms = platformSystem.getPlatforms();
            const platformPositions = platforms.map(p => p.bounds.max.x);

            // Remove obstacles on removed platforms
            for (let i = obstacles.length - 1; i >= 0; i--) {
                const obs = obstacles[i];
                // Check if this obstacle's platform still exists
                const isVisible = platformPositions.some(px =>
                    Math.abs(obs.position.x - px) < 20 // Within 20 units of any platform
                );

                if (!isVisible && platformPositions.length > 0) {
                    window.scene.remove(obs.mesh);
                    obstacles.splice(i, 1);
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

    return { update, checkCollision, onPlatformGenerated };
};