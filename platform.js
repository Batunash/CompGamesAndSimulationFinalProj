// platform.js
const PlatformSystem = function(sceneRef) {
    const platforms = [];
    // Platform property ranges (min, max)
    const platformWidthRange = { min: 2, max: 4 };
    const platformDepthRange = { min: 2, max: 4 };
    const platformHeightRange = { min: 0.5, max: 1.0 };
    const gapSizeRange = { min: 2, max: 5 }; // Gap between platforms
    const generationDistanceAhead = 20; // Generate platforms when player is this close
    const removalDistanceBehind = -10;  // Remove platforms when player is this far behind

    // Platform types available (must match loaded assets in main.js)
    const platformTypes = ['platform', 'platform-snow', 'platform-wood', 'platform-fortified'];

    // References to obstacle and collectible systems
    let obstacleSystem = null;
    let collectibleSystem = null;

    function setSystems(obsSystem, collectSystem) {
        obstacleSystem = obsSystem;
        collectibleSystem = collectSystem;
    }

    function generatePlatform(x, z) {
        // Randomize platform properties within ranges
        const width = THREE.MathUtils.randFloat(
            platformWidthRange.min,
            platformWidthRange.max
        );
        const depth = THREE.MathUtils.randFloat(
            platformDepthRange.min,
            platformDepthRange.max
        );
        const height = THREE.MathUtils.randFloat(
            platformHeightRange.min,
            platformHeightRange.max
        );

        // Select a random platform type
        const platformType = platformTypes[Math.floor(Math.random() * platformTypes.length)];

        // Create platform group to hold the 3D model
        const platformGroup = new THREE.Group();

        // Load and add the 3D platform model from cache
        if (window.modelsCache && window.modelsCache[platformType]) {
            // Clone the cached model to avoid modifying the original
            const platformModel = window.modelsCache[platformType].clone();

            // Scale the model according to the platform dimensions
            platformModel.scale.set(width, height, depth);

            // Enable shadows
            platformModel.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });

            platformGroup.add(platformModel);
        } else {
            // Fallback to original primitive geometry if model not found
            console.warn(`Platform model '${platformType}' not found, using fallback geometry`);

            const geometry = new THREE.BoxGeometry(width, height, depth);

            // Random color variation for visual interest
            const platformColors = [0x9ccc65, 0x81c784, 0xa5d6a7, 0xffcc80, 0xffab91];
            const platformColor = platformColors[Math.floor(Math.random() * platformColors.length)];

            const material = new THREE.MeshStandardMaterial({
                color: platformColor,
                roughness: 0.8,
                metalness: 0.1
            });

            const mesh = new THREE.Mesh(geometry, material);
            platformGroup.add(mesh);
        }

        // Position the platform
        platformGroup.position.set(x, height / 2, z);
        sceneRef.add(platformGroup);

        // Calculate and return bounds for collision detection
        // We need to compute the bounding box of the actual mesh
        const box3 = new THREE.Box3().setFromObject(platformGroup);

        const platform = {
            mesh: platformGroup,
            bounds: {
                min: box3.min.clone(),
                max: box3.max.clone()
            }
        };

        // Spawn obstacle and collectible on this platform
        if (obstacleSystem && obstacleSystem.onPlatformGenerated) {
            obstacleSystem.onPlatformGenerated(platform);
        }
        if (collectibleSystem && collectibleSystem.onPlatformGenerated) {
            collectibleSystem.onPlatformGenerated(platform);
        }

        return platform;
    }

    function init() {
        // Generate initial platforms
        let x = 0;
        for (let i = 0; i < 5; i++) {
            const platform = generatePlatform(x, 0);
            platforms.push(platform);
            // Update x for next platform: current platform's max x + a gap
            const gap = THREE.MathUtils.randFloat(gapSizeRange.min, gapSizeRange.max);
            x = platform.bounds.max.x + gap;
        }
    }

    function update(playerPositionX) {
        // Generate new platforms ahead if needed
        if (platforms.length > 0) {
            const furthestPlatform = platforms[platforms.length - 1];
            if (playerPositionX > furthestPlatform.bounds.max.x - generationDistanceAhead) {
                // Generate new platform with gap from last platform
                const lastPlatform = platforms[platforms.length - 1];
                const gap = THREE.MathUtils.randFloat(gapSizeRange.min, gapSizeRange.max);
                const newX = lastPlatform.bounds.max.x + gap;
                const platform = generatePlatform(newX, 0);
                platforms.push(platform);
            }
        }

        // Remove platforms far behind the player
        while (platforms.length > 0 &&
               platforms[0].bounds.max.x < playerPositionX + removalDistanceBehind) {
            const platform = platforms.shift();
            sceneRef.remove(platform.mesh);
        }
    }

    function getPlatforms() {
        return platforms;
    }

    function checkCollision(playerPos, playerRadius = 0.35) {
        for (const platform of platforms) {
            const {min, max} = platform.bounds;
            // Simple AABB sphere collision (approximate)
            if (
                playerPos.x > min.x - playerRadius &&
                playerPos.x < max.x + playerRadius &&
                playerPos.z > min.z - playerRadius &&
                playerPos.z < max.z + playerRadius &&
                playerPos.y > min.y - playerRadius &&
                playerPos.y < max.y + playerRadius
            ) {
                // Check if landing on top (simple)
                if (playerPos.y >= min.y - playerRadius && playerPos.y <= max.y + playerRadius) {
                    // Adjust to sit on top of platform
                    return { collided: true, platform, normal: new THREE.Vector3(0, 1, 0) };
                }
            }
        }
        return { collided: false };
    }

    return { init, update, getPlatforms, checkCollision, setSystems };
};